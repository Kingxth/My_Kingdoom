
import * as THREE from 'three';
import { Projectile } from './Projectile.js';

export class Weapon {
    constructor(scene) {
        this.scene = scene;
        this.proyectiles = [];

        this.cooldown = 0.22;
        this.tiempoDisparo = 0;
    }

    disparar(vehiculo) {
        if (!vehiculo) return;

        const posicion = new THREE.Vector3(0, 1.1, -2.6);
        posicion.applyQuaternion(vehiculo.quaternion);
        posicion.add(vehiculo.position);

        const direccion = new THREE.Vector3(0, 0, -1);
        direccion.applyQuaternion(vehiculo.quaternion);

        const proyectil = new Projectile(
            this.scene,
            posicion,
            direccion,
            25
        );

        this.proyectiles.push(proyectil);
    }

    actualizar(delta, vehiculo, disparando) {
        this.tiempoDisparo -= delta;

        if (disparando && this.tiempoDisparo <= 0) {
            this.disparar(vehiculo);
            this.tiempoDisparo = this.cooldown;
        }

        for (const proyectil of this.proyectiles) {
            proyectil.actualizar(delta);
        }

        this.proyectiles = this.proyectiles.filter(
            p => p.activo
        );
    }

    eliminarProyectil(proyectil) {
        proyectil.destruir();

        this.proyectiles = this.proyectiles.filter(
            p => p !== proyectil
        );
    }
}
