
import * as THREE from 'three';

export class Car {
    constructor(scene) {
        this.scene = scene;
        this.modelo = new THREE.Group();
        this.ruedas = [];

        this.materiales = {
            carroceria: new THREE.MeshStandardMaterial({
                color: 0xd62828,
                roughness: 0.65
            }),
            oscuro: new THREE.MeshStandardMaterial({
                color: 0x20242a,
                roughness: 0.8
            }),
            vidrio: new THREE.MeshStandardMaterial({
                color: 0x527b91,
                roughness: 0.3,
                metalness: 0.2,
                transparent: true,
                opacity: 0.3
            }),
            llanta: new THREE.MeshStandardMaterial({
                color: 0x171717,
                roughness: 0.95
            }),
            metal: new THREE.MeshStandardMaterial({
                color: 0x999999,
                metalness: 0.7,
                roughness: 0.35
            }),
            faros: new THREE.MeshStandardMaterial({
                color: 0xffffcc,
                emissive: 0xffffaa,
                emissiveIntensity: 1.5
            }),
            traseros: new THREE.MeshStandardMaterial({
                color: 0xff2222,
                emissive: 0xff0000,
                emissiveIntensity: 1
            })
        };
    }

    crearPieza(ancho, alto, largo, x, y, z, material) {
        const geometria = new THREE.BoxGeometry(
            ancho,
            alto,
            largo
        );

        const pieza = new THREE.Mesh(
            geometria,
            material
        );

        pieza.position.set(x, y, z);
        pieza.castShadow = true;
        pieza.receiveShadow = true;

        this.modelo.add(pieza);

        return pieza;
    }

    crearRueda(x, z) {
        const rueda = new THREE.Group();

        const llanta = new THREE.Mesh(
            new THREE.CylinderGeometry(0.43, 0.43, 0.3, 10),
            this.materiales.llanta
        );

        llanta.rotation.z = Math.PI / 2;
        llanta.castShadow = true;
        rueda.add(llanta);

        const rin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.23, 0.23, 0.32, 8),
            this.materiales.metal
        );

        rin.rotation.z = Math.PI / 2;
        rueda.add(rin);

        rueda.position.set(x, 0.43, z);

        this.modelo.add(rueda);
        this.ruedas.push(rueda);
    }

    crearCarroceria() {
        this.crearPieza(
            1.9, 0.65, 4.2,
            0, 0.75, 0,
            this.materiales.carroceria
        );

        this.crearPieza(
            1.75, 0.25, 0.5,
            0, 1.12, -1.75,
            this.materiales.carroceria
        );

        this.crearPieza(
            1.8, 0.25, 0.5,
            0, 1.12, 1.75,
            this.materiales.carroceria
        );

        this.crearPieza(
            1.8, 0.35, 1.1,
            0, 0.95, -1.55,
            this.materiales.oscuro
        );

        this.crearPieza(
            1.8, 0.35, 1.1,
            0, 0.95, 1.55,
            this.materiales.oscuro
        );
    }

    crearCabina() {
        this.crearPieza(
            1.65, 0.85, 1.9,
            0, 1.55, 0.05,
            this.materiales.carroceria
        );

        this.crearPieza(
            1.48, 0.58, 0.08,
            0, 1.65, -0.94,
            this.materiales.vidrio
        );

        this.crearPieza(
            1.48, 0.58, 0.08,
            0, 1.65, 1.04,
            this.materiales.vidrio
        );

        this.crearPieza(
            0.08, 0.58, 1.75,
            -0.83, 1.65, 0.05,
            this.materiales.vidrio
        );

        this.crearPieza(
            0.08, 0.58, 1.75,
            0.83, 1.65, 0.05,
            this.materiales.vidrio
        );

        this.crearPieza(
            1.85, 0.12, 2.1,
            0, 2.02, 0.05,
            this.materiales.carroceria
        );
    }

    crearDetalles() {
        for (const x of [-0.65, 0.65]) {
            this.crearPieza(
                0.4, 0.22, 0.08,
                x, 0.9, -2.12,
                this.materiales.faros
            );

            this.crearPieza(
                0.4, 0.22, 0.08,
                x, 0.9, 2.12,
                this.materiales.traseros
            );
        }

        this.crearPieza(
            2, 0.2, 0.18,
            0, 0.55, -2.15,
            this.materiales.oscuro
        );

        this.crearPieza(
            2, 0.2, 0.18,
            0, 0.55, 2.15,
            this.materiales.oscuro
        );

        this.crearPieza(
            0.65, 0.12, 0.08,
            0, 0.95, -2.22,
            this.materiales.metal
        );
    }

    crear() {
        this.crearCarroceria();
        this.crearCabina();
        this.crearDetalles();

        this.crearRueda(-1.05, -1.35);
        this.crearRueda(1.05, -1.35);
        this.crearRueda(-1.05, 1.35);
        this.crearRueda(1.05, 1.35);

        this.scene.add(this.modelo);

        return this.modelo;
    }
}
