
import './hud.css';

export class HUD {
    constructor(contenedor) {
        this.controles = {
            acelerador: 0,
            freno: 0,
            volante: 0
        };

        this.crear(contenedor);
        this.conectarEventos();
    }

    async crear(contenedor) {
        try {
            const respuesta = await fetch('/src/ui/hud.html');
            const html = await respuesta.text();

            const plantilla = document.createElement('div');
            plantilla.id = 'game-hud';
            plantilla.innerHTML = html;

            contenedor.appendChild(plantilla);

            this.elemento = plantilla;

            this.velocidadElemento = plantilla.querySelector('#velocidad');
            this.marchaElemento = plantilla.querySelector('#marcha');
            this.vidaElemento = plantilla.querySelector('#vida-progreso');
            this.vidaTexto = plantilla.querySelector('#vida-texto');
            this.armaElemento = plantilla.querySelector('#arma-estado');

            this.volante = plantilla.querySelector('#volante-virtual');
            this.volanteAro = plantilla.querySelector('.volante-aro');

            this.pedalAcelerador = plantilla.querySelector('#pedal-acelerador');
            this.pedalFreno = plantilla.querySelector('#pedal-freno');

            this.driftElemento = plantilla.querySelector('#drift-indicator');
            this.reversaElemento = plantilla.querySelector('#indicador-reversa');

            this.conectarEventos();
        } catch (error) {
            console.error('No se pudo cargar el HUD:', error);
        }
    }

    conectarEventos() {
        if (!this.elemento) return;

        this.conectarPedal(this.pedalAcelerador, 'acelerador');
        this.conectarPedal(this.pedalFreno, 'freno');

        this.volante.addEventListener('pointerdown', (e) => {
            this.volante.setPointerCapture(e.pointerId);
            this.actualizarVolante(e);
        });

        this.volante.addEventListener('pointermove', (e) => {
            if (e.buttons === 0 && e.pointerType === 'mouse') return;
            this.actualizarVolante(e);
        });

        const soltar = () => {
            this.controles.volante = 0;
            this.volanteAro.style.transform = 'rotate(0deg)';
        };

        this.volante.addEventListener('pointerup', soltar);
        this.volante.addEventListener('pointercancel', soltar);

        window.addEventListener('blur', () => {
            this.controles.acelerador = 0;
            this.controles.freno = 0;
            this.controles.volante = 0;

            this.actualizarBotones();
            this.volanteAro.style.transform = 'rotate(0deg)';
        });
    }

    conectarPedal(elemento, tipo) {
        const activar = (e) => {
            e.preventDefault();

            elemento.setPointerCapture(e.pointerId);

            this.controles[tipo] = 1;
            elemento.classList.add('activo');
        };

        const desactivar = () => {
            this.controles[tipo] = 0;
            elemento.classList.remove('activo');
        };

        elemento.addEventListener('pointerdown', activar);
        elemento.addEventListener('pointerup', desactivar);
        elemento.addEventListener('pointercancel', desactivar);
        elemento.addEventListener('lostpointercapture', desactivar);
    }

    actualizarVolante(evento) {
        const rect = this.volante.getBoundingClientRect();

        const centroX = rect.left + rect.width / 2;
        const centroY = rect.top + rect.height / 2;

        const x = evento.clientX - centroX;
        const y = evento.clientY - centroY;

        const grados = Math.atan2(y, x) * 180 / Math.PI;

        this.controles.volante = Math.max(
            -1,
            Math.min(1, grados / 100)
        );

        this.volanteAro.style.transform =
            `rotate(${this.controles.volante * 135}deg)`;
    }

    actualizarBotones() {
        this.pedalAcelerador.classList.toggle(
            'activo',
            this.controles.acelerador > 0
        );

        this.pedalFreno.classList.toggle(
            'activo',
            this.controles.freno > 0
        );
    }

    obtenerControles() {
        return this.controles;
    }

    actualizar(datos) {
        if (!this.elemento) return;

        this.velocidadElemento.textContent = datos.velocidad ?? 0;
        this.marchaElemento.textContent = datos.marcha ?? 1;

        const vida = Math.max(
            0,
            Math.min(100, datos.vida ?? 100)
        );

        this.vidaElemento.style.width = `${vida}%`;

        this.vidaTexto.textContent = `${vida} HP`;

        this.vidaElemento.style.background =
            vida > 50 ? '#85866a' :
            vida > 25 ? '#c99a52' :
            '#b75d43';

        this.driftElemento.classList.toggle(
            'activo',
            !!datos.derrapando
        );

        this.reversaElemento.classList.toggle(
            'activo',
            datos.marcha === 'R'
        );

        this.armaElemento.textContent =
            datos.disparando ? 'DISPARANDO' : 'LISTO';
    }
}
