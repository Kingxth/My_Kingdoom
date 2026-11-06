
export class Keyboard {
    constructor() {
        this.teclas = {};

        this.controles = {
            acelerador: 0,
            freno: 0,
            reversa: 0,
            volante: 0,
            derrape: 0
        };

        this.marchaSolicitada = null;
        this.cambioCamara = false;
        this.cambioCamaraTrasera = false;
        this.disparando = false;

        window.addEventListener('keydown', (e) => {
            const tecla = e.key.toLowerCase();

            if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(tecla)) {
                e.preventDefault();
            }

            if (!this.teclas[tecla]) {
                if ('123456'.includes(tecla) && tecla.length === 1) {
                    this.marchaSolicitada = Number(tecla);
                }

                if (tecla === 'c') this.cambioCamara = true;
                if (tecla === 'v') this.cambioCamaraTrasera = true;
            }

            this.teclas[tecla] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.teclas[e.key.toLowerCase()] = false;
        });

        window.addEventListener('blur', () => {
            this.teclas = {};
            this.disparando = false;
        });
    }

    actualizar() {
        const t = this.teclas;

        this.controles.acelerador = t.w || t.arrowup ? 1 : 0;
        this.controles.reversa = t.s || t.arrowdown ? 1 : 0;
        this.controles.freno = 0;

        this.controles.volante =
            t.a || t.arrowleft ? 1 :
            t.d || t.arrowright ? -1 : 0;

        this.controles.derrape = t.shift ? 1 : 0;

        this.disparando = !!t[' '];

        return this.controles;
    }

    obtenerMarcha() {
        const marcha = this.marchaSolicitada;
        this.marchaSolicitada = null;
        return marcha;
    }

    obtenerCambioCamara() {
        const cambio = this.cambioCamara;
        this.cambioCamara = false;
        return cambio;
    }

    obtenerCambioCamaraTrasera() {
        const cambio = this.cambioCamaraTrasera;
        this.cambioCamaraTrasera = false;
        return cambio;
    }

    obtenerDisparo() {
        return this.disparando;
    }
}
