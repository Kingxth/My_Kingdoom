
import * as THREE from 'three';

export class Camera {
    constructor(camera) {
        this.camera = camera;

        this.primeraPersona = false;
        this.vistaTrasera = false;

        this.objetivo = new THREE.Vector3();
        this.posicionObjetivo = new THREE.Vector3();
        this.direccion = new THREE.Vector3();
    }

    cambiarVista() {
        this.vistaTrasera = false;
        this.primeraPersona = !this.primeraPersona;
    }

    cambiarVistaTrasera() {
        this.vistaTrasera = !this.vistaTrasera;
        this.primeraPersona = false;
    }

    actualizar(vehiculo, delta) {
        const rotacion = vehiculo.quaternion;

        if (this.vistaTrasera) { 
            
            this.posicionObjetivo.set(0, 2.8, -5);
            this.direccion.set(0, 1.2, 18);
            this.posicionObjetivo.applyQuaternion(rotacion);
            this.direccion.applyQuaternion(rotacion);
            this.posicionObjetivo.add(vehiculo.position);
            this.objetivo.copy(vehiculo.position);
            this.objetivo.add(this.direccion);

        } else if (this.primeraPersona) { 

            this.posicionObjetivo.set(0, 1.45, -0.7); // altura 
            this.direccion.set(0, 0.15, -20);

            this.posicionObjetivo.applyQuaternion(rotacion);
            this.direccion.applyQuaternion(rotacion);

            this.posicionObjetivo.add(vehiculo.position);

            this.objetivo.copy(this.posicionObjetivo);
            this.objetivo.add(this.direccion);

        } else {
            this.posicionObjetivo.set(0, 4.5, 8);
            this.posicionObjetivo.applyQuaternion(rotacion);
            this.posicionObjetivo.add(vehiculo.position);
            this.objetivo.copy(vehiculo.position);
            this.objetivo.y += 1;
        }

        let suavidad = 5;
        if (this.primeraPersona) suavidad = 12;
        if (this.vistaTrasera) suavidad = 7;

        this.camera.position.lerp(
            this.posicionObjetivo,
            Math.min(delta * suavidad, 1)
        );

        this.camera.lookAt(this.objetivo);
    }
}
