
import * as THREE from 'three';

export class Physics {
    constructor() {
        this.velocidad = 0;
        this.marchaActual = 1;

        this.velocidadesMaximas = [15, 30, 50, 75, 100, 140];
        this.velocidadReversa = 25;

        this.aceleracion = 12;
        this.aceleracionReversa = 7;
        this.frenado = 20;
        this.resistencia = 3;

        this.velocidadGiro = 1.8;
        this.volante = 0;

        this.derrapando = false;
        this.deslizamiento = 0;
    }

    cambiarMarcha(marcha) {
        if (marcha >= 1 && marcha <= 6) {
            this.marchaActual = marcha;
        }
    }

    actualizar(vehiculo, controles, delta) {
        const acelerador = controles.acelerador || 0;
        const reversa = controles.reversa || 0;
        const freno = controles.freno || 0;
        const volante = controles.volante || 0;
        const derrape = controles.derrape || false;

        const velocidadMaxima =
            this.velocidadesMaximas[this.marchaActual - 1] / 3.6;

        // acelerar
        if (acelerador > 0 && reversa === 0) {
            if (this.velocidad < 0) {
                this.velocidad = Math.min(
                    0,
                    this.velocidad + this.frenado * delta
                );
            } else {
                this.velocidad += this.aceleracion * acelerador * delta;
            }
        }

        // Ir hacia atras
        if (reversa > 0 && acelerador === 0) {
            if (this.velocidad > 0) {
                this.velocidad = Math.max(
                    0,
                    this.velocidad - this.frenado * delta
                );
            } else {
                this.velocidad -= this.aceleracionReversa * reversa * delta;
            }
        }

        // Frenar
        if (freno > 0) {
            if (this.velocidad > 0) {
                this.velocidad = Math.max(
                    0,
                    this.velocidad - this.frenado * freno * delta
                );
            } else {
                this.velocidad = Math.min(
                    0,
                    this.velocidad + this.frenado * freno * delta
                );
            }
        }

        // El carro pierde velocidad cuando no acelera
        if (acelerador === 0 && reversa === 0 && freno === 0) {
            if (this.velocidad > 0) {
                this.velocidad = Math.max(
                    0,
                    this.velocidad - this.resistencia * delta
                );
            } else if (this.velocidad < 0) {
                this.velocidad = Math.min(
                    0,
                    this.velocidad + this.resistencia * delta
                );
            }
        }

        this.velocidad = THREE.MathUtils.clamp(
            this.velocidad,
            -this.velocidadReversa / 3.6,
            velocidadMaxima
        );

        const velocidadActual = Math.abs(this.velocidad);

        const velocidadRelativa = THREE.MathUtils.clamp(
            velocidadActual / 8,
            0,
            1
        );

        // Girar
        this.volante = THREE.MathUtils.lerp(
            this.volante,
            volante,
            Math.min(delta * 8, 1)
        );

        // Derrapar
        this.derrapando = derrape && velocidadActual > 3;

        const fuerzaDerrape = this.derrapando ? 2.2 : 1;

        const giro =
            this.volante *
            this.velocidadGiro *
            velocidadRelativa *
            fuerzaDerrape;

        if (velocidadActual > 0.1) {
            const direccion = this.velocidad >= 0 ? 1 : -1;
            vehiculo.rotation.y += giro * direccion * delta;
        }

        // Mover el vehi
        const movimiento = this.velocidad * delta;

        vehiculo.position.x -=
            Math.sin(vehiculo.rotation.y) * movimiento;

        vehiculo.position.z -=
            Math.cos(vehiculo.rotation.y) * movimiento;

        // mov al derrapar
        const deslizamientoObjetivo = this.derrapando
            ? this.volante * velocidadActual * 0.45
            : 0;

        this.deslizamiento = THREE.MathUtils.lerp(
            this.deslizamiento,
            deslizamientoObjetivo,
            Math.min(delta * (this.derrapando ? 2.5 : 4), 1)
        );

        vehiculo.position.x +=
            Math.cos(vehiculo.rotation.y) * this.deslizamiento * delta;

        vehiculo.position.z -=
            Math.sin(vehiculo.rotation.y) * this.deslizamiento * delta;

        // Girar ruedas
        // Esta re mal 
        if (vehiculo.ruedas) {
            vehiculo.ruedas.forEach((rueda, indice) => {
                rueda.rotation.x += movimiento * 2;

                if (indice < 2) {
                    rueda.rotation.y = -this.volante * 0.45;
                }
            });
        }

        return {
            velocidad: Math.round(velocidadActual * 3.6),
            velocidadReal: this.velocidad,
            marcha: this.marchaActual,
            volante: this.volante,
            derrapando: this.derrapando,
            reversa: this.velocidad < -0.1
        };
    }
}
