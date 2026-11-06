
import * as THREE from 'three';

export class Projectile {
    constructor(scene, position, direction, damage = 25) {
        this.scene = scene;
        this.damage = damage;
        this.velocidad = 100;
        this.tiempoVida = 2;
        this.activo = true;

        const geometria = new THREE.SphereGeometry(0.13, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffc34a
        });

        this.mesh = new THREE.Mesh(geometria, material);
        this.mesh.position.copy(position);

        this.direccion = direction.clone().normalize();

        scene.add(this.mesh);
    }

    actualizar(delta) {
        if (!this.activo) return;

        this.mesh.position.addScaledVector(
            this.direccion,
            this.velocidad * delta
        );

        this.tiempoVida -= delta;

        if (this.tiempoVida <= 0) {
            this.destruir();
        }
    }

    destruir() {
        if (!this.activo) return;

        this.activo = false;

        this.scene.remove(this.mesh);

        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}
