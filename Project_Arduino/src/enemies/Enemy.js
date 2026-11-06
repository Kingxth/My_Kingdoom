
import * as THREE from 'three';

export class Enemy {
    constructor(scene, tipo, x, z) {
        this.scene = scene;
        this.tipo = tipo;
        this.vida = 100;
        this.vidaMaxima = 100;
        this.velocidad = tipo === 'carro' ? 9 : 13;
        this.daño = tipo === 'carro' ? 10 : 7;
        this.cooldownDaño = 0;
        this.destruido = false;
        this.modelo = new THREE.Group();
        this.crearModelo();
        this.crearBarraVida();
        this.modelo.position.set(x, 0, z);
        this.scene.add(this.modelo);
    }

    crearPieza(ancho, alto, largo, x, y, z, color) {
        const geometria = new THREE.BoxGeometry(ancho, alto, largo);
        const material = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.8
        });

        const pieza = new THREE.Mesh(geometria, material);
        pieza.position.set(x, y, z);
        pieza.castShadow = true;
        pieza.receiveShadow = true;
        this.modelo.add(pieza);

        return pieza;
    }

    crearRueda(x, z) {
        const rueda = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.4, 0.25, 10),
            new THREE.MeshStandardMaterial({ color: 0x252525 })
        );

        rueda.rotation.z = Math.PI / 2;
        rueda.position.set(x, 0.4, z);

        this.modelo.add(rueda);
    }

    crearModelo() {
        const color = this.tipo === 'carro' ? 0x354f70 : 0xb58b32;

        if (this.tipo === 'carro') {
            this.crearPieza(1.8, 0.65, 4, 0, 0.8, 0, color);
            this.crearPieza(1.45, 0.8, 1.8, 0, 1.45, 0, 0x35413f);

            this.crearRueda(-0.95, -1.25);
            this.crearRueda(0.95, -1.25);
            this.crearRueda(-0.95, 1.25);
            this.crearRueda(0.95, 1.25);
        } else {
            this.crearPieza(0.65, 0.5, 2.5, 0, 0.9, 0, color);
            this.crearPieza(0.6, 0.65, 0.8, 0, 1.25, -0.2, 0x292929);

            const rueda = new THREE.Mesh(
                new THREE.TorusGeometry(0.38, 0.09, 8, 12),
                new THREE.MeshStandardMaterial({ color: 0x252525 })
            );

            rueda.rotation.y = Math.PI / 2;
            rueda.position.set(0, 0.4, -1.1);

            this.modelo.add(rueda);

            const otraRueda = rueda.clone();
            otraRueda.position.z = 1.1;

            this.modelo.add(otraRueda);
        }

        for (const x of [-0.55, 0.55]) {
            this.crearPieza(0.3, 0.18, 0.08, x, 0.9, -2.05, 0xe8dfb0);
        }
    }

    crearBarraVida() {
        const canvas = document.createElement('canvas');

        canvas.width = 256;
        canvas.height = 48;

        this.canvasVida = canvas;
        this.contextoVida = canvas.getContext('2d');

        this.texturaVida = new THREE.CanvasTexture(canvas);

        this.barraVida = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: this.texturaVida,
                transparent: true,
                depthTest: false
            })
        );

        this.barraVida.position.set(0, 3.2, 0);
        this.barraVida.scale.set(3, 0.56, 1);

        this.modelo.add(this.barraVida);

        this.actualizarBarraVida();
    }

    actualizarBarraVida() {
        const ctx = this.contextoVida;
        const porcentaje = Math.max(0, this.vida / this.vidaMaxima);

        ctx.clearRect(0, 0, 256, 48);
        ctx.fillStyle = '#222222';
        ctx.fillRect(0, 8, 256, 30);

        ctx.fillStyle = porcentaje > 0.5 ? '#669b64' :
            porcentaje > 0.25 ? '#c49b48' : '#b84d42';

        ctx.fillRect(4, 12, 248 * porcentaje, 22);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.vida} HP`, 128, 29);

        this.texturaVida.needsUpdate = true;
    }

    recibirDaño(cantidad) {
        if (this.destruido) return;

        this.vida = Math.max(0, this.vida - cantidad);
        this.actualizarBarraVida();

        if (this.vida <= 0) {
            this.destruir();
        }
    }

    actualizar(delta, jugador) {
        if (this.destruido) return 0;

        this.cooldownDaño -= delta;

        const direccion = new THREE.Vector3()
            .subVectors(jugador.position, this.modelo.position);
        direccion.y = 0;

        const distancia = direccion.length();

        if (distancia > 0.001) {
            direccion.normalize();
            this.modelo.rotation.y = Math.atan2(
                -direccion.x,
                -direccion.z
            );

            if (distancia > 3.5) {
                this.modelo.position.addScaledVector(
                    direccion,
                    this.velocidad * delta
                );
            }
        }

        if (distancia < 4 && this.cooldownDaño <= 0) {
            this.cooldownDaño = 1.2;
            return this.daño;
        }

        return 0;
    }

    destruir() {
        if (this.destruido) return;

        this.destruido = true;
        this.scene.remove(this.modelo);
        this.modelo.traverse(objeto => {
            if (objeto.isMesh) {
                objeto.geometry.dispose();

                if (Array.isArray(objeto.material)) {
                    objeto.material.forEach(m => m.dispose());
                } else {
                    objeto.material.dispose();
                }
            }
        });

        this.barraVida.material.dispose();
        this.texturaVida.dispose();
    }
}
