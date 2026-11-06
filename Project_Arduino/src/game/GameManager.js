
export class GameManager {
    constructor() {
        this.vida = 100;
        this.vidaMaxima = 100;
        this.puntuacion = 0;
        this.gameOver = false;
    }

    recibirDaño(cantidad) {
        if (this.gameOver) return;
        this.vida -= cantidad;

        if (this.vida < 0) {
            this.vida = 0;
        }
        
        if (this.vida === 0) {
            this.gameOver = true;
        }
    }

    agregarPuntos(cantidad) {
        this.puntuacion += cantidad;
    }

    reiniciar() {
        this.vida = 100;
        this.puntuacion = 0;
        this.gameOver = false;
    }
}
