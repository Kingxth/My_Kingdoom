
import { Enemy } from './Enemy.js';

export class EnemyManager {
    constructor(scene) {
        this.scene = scene;
        this.enemigos = [];
        this.tiempoAparicion = 0;
        this.intervaloAparicion = 3;
        this.maxEnemigos = 6;
        this.eliminados = 0;
    }

    crearEnemigo(jugador) {
        if (this.enemigos.length >= this.maxEnemigos) return;
        const carriles = [-3.5, 0, 3.5];
        const x = carriles[
            Math.floor(Math.random() * carriles.length)
        ];

        const z = jugador.position.z - 65 - Math.random() * 20;
        const tipo = Math.random() > 0.5 ? 'carro' : 'moto';
        const enemigo = new Enemy(this.scene, tipo, x, z);
        this.enemigos.push(enemigo);
    }

    actualizar(delta, jugador, proyectiles) {
        let dañoJugador = 0;
        this.tiempoAparicion -= delta;

        if (this.tiempoAparicion <= 0) {
            this.crearEnemigo(jugador);
            this.tiempoAparicion = this.intervaloAparicion;
        }

        for (const enemigo of this.enemigos) {
            dañoJugador += enemigo.actualizar(delta, jugador);
            for (const proyectil of proyectiles) {
                if (!proyectil.activo || enemigo.destruido) continue;
                const distancia = enemigo.modelo.position.distanceTo(
                    proyectil.mesh.position
                );
                if (distancia < 2.2) {
                    enemigo.recibirDaño(proyectil.damage);
                    proyectil.destruir();

                    if (enemigo.destruido) {
                        this.eliminados++;
                    }
                }
            }
        }

        this.enemigos = this.enemigos.filter(enemigo => {
            if (enemigo.destruido) return false;
            if (enemigo.modelo.position.z > jugador.position.z + 25) {
                enemigo.destruir();
                return false;
            }

            return true;
        });

        return {
            dañoJugador,
            eliminados: this.eliminados,
            enemigosActivos: this.enemigos.length
        };
    }
}
