
export class Menu {
    constructor() {
        this.pausado = false;
        this.gameOver = false;

        this.crear();
        this.estilos();
        this.eventos();

        this.ocultar();
    }

    crear() {
        this.elemento = document.createElement('div');
        this.elemento.id = 'game-menu';

        this.elemento.innerHTML = `
            <div class="menu-panel">

                <section id="menu-pausa" class="menu-seccion">

                    <span class="menu-etiqueta">Pausa</span>

                    <h1> Simulator </h1>

                    <p class="menu-texto">
                        TAKE A DEEP BREATH .
                    </p>

                    <div class="menu-linea"></div>

                    <button id="menu-continuar" class="menu-boton destacado">
                        CONTINUAR
                    </button>

                    <button id="menu-reiniciar" class="menu-boton">
                        REINICIAR
                    </button>

                    <p class="menu-ayuda">
                        Presiona ESC para volver
                    </p>

                </section>

                <section id="menu-gameover" class="menu-seccion">

                    <span class="menu-etiqueta"> Game finished </span>

                    <h1 class="titulo-final">GAME OVER</h1>

                    <p class="menu-texto">
                        Tu vehículo ya no puede continuar.
                    </p>

                    <div class="menu-linea"></div>

                    <div class="menu-puntos">
                        <span>Score </span>
                        <strong id="menu-puntuacion">0</strong>
                    </div>

                    <button id="menu-reintentar" class="menu-boton destacado">
                        INTENTAR DE NUEVO
                    </button>

                </section>

            </div>
        `;

        document.body.appendChild(this.elemento);

        this.pantallaPausa = this.elemento.querySelector('#menu-pausa');
        this.pantallaGameOver = this.elemento.querySelector('#menu-gameover');

        this.puntuacion = this.elemento.querySelector('#menu-puntuacion');

        this.botonContinuar = this.elemento.querySelector('#menu-continuar');
        this.botonReiniciar = this.elemento.querySelector('#menu-reiniciar');
        this.botonReintentar = this.elemento.querySelector('#menu-reintentar');
    }

    estilos() {
        const css = document.createElement('style');

        css.textContent = `
            #game-menu {
                position: fixed;
                inset: 0;
                z-index: 300;

                display: none;
                align-items: center;
                justify-content: center;

                background: rgba(24, 27, 23, 0.82);
                backdrop-filter: blur(6px);

                color: #e8dfca;
                font-family: Arial, sans-serif;
                user-select: none;
            }

            #game-menu.visible {
                display: flex;
            }

            .menu-panel {
                width: min(88%, 390px);
                padding: 35px;

                background: #30362e;
                border: 1px solid #555b48;
                border-radius: 7px;

                box-shadow: 0 18px 55px rgba(0,0,0,0.45);
                animation: aparecer 0.2s ease;
            }

            @keyframes aparecer {
                from {
                    opacity: 0;
                    transform: translateY(10px);
                }

                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .menu-seccion {
                display: none;
                text-align: center;
            }

            .menu-seccion.activa {
                display: block;
            }

            .menu-etiqueta {
                display: inline-block;
                padding: 7px 10px;

                background: #41483a;
                color: #c1bd91;

                font-size: 10px;
                letter-spacing: 2px;
            }

            .menu-panel h1 {
                margin: 25px 0 8px;

                font-size: 38px;
                letter-spacing: 3px;
                color: #eee5d2;
            }

            .menu-panel .titulo-final {
                color: #d47b50;
            }

            .menu-texto {
                color: #b4b6a6;
                font-size: 13px;
            }

            .menu-linea {
                height: 1px;
                margin: 27px 0;

                background: #505747;
            }

            .menu-boton {
                width: 100%;
                padding: 15px;
                margin-top: 11px;

                border: 1px solid #626750;
                border-radius: 4px;

                background: #3b4338;
                color: #e8dfca;

                font-size: 11px;
                font-weight: bold;
                letter-spacing: 1.5px;

                cursor: pointer;
                transition: 0.2s;
            }

            .menu-boton:hover {
                background: #505944;
                border-color: #a49b70;
            }

            .menu-boton.destacado {
                background: #c36e45;
                border-color: #c36e45;
                color: #fff3df;
            }

            .menu-boton.destacado:hover {
                background: #d17d53;
            }

            .menu-ayuda {
                margin: 25px 0 0;
                color: #929783;
                font-size: 10px;
                letter-spacing: 1px;
            }

            .menu-puntos {
                display: flex;
                flex-direction: column;
                gap: 10px;

                margin-bottom: 22px;
                padding: 20px;

                background: #272d26;
                border: 1px solid #454b3e;
            }

            .menu-puntos span {
                color: #a6aa91;
                font-size: 10px;
                letter-spacing: 2px;
            }

            .menu-puntos strong {
                color: #d6a16e;
                font-size: 34px;
            }

            @media(max-width: 480px) {
                .menu-panel {
                    padding: 25px 20px;
                }

                .menu-panel h1 {
                    font-size: 30px;
                }
            }
        `;

        document.head.appendChild(css);
    }

    eventos() {
        this.botonContinuar.addEventListener('click', () => {
            this.reanudar();
        });

        this.botonReiniciar.addEventListener('click', () => {
            this.reiniciar();
        });

        this.botonReintentar.addEventListener('click', () => {
            this.reiniciar();
        });

        window.addEventListener('keydown', (evento) => {
            if (evento.key !== 'Escape') return;

            evento.preventDefault();

            if (this.gameOver) return;

            if (this.pausado) {
                this.reanudar();
            } else {
                this.pausar();
            }
        });
    }

    mostrar() {
        this.elemento.classList.add('visible');
    }

    ocultar() {
        this.elemento.classList.remove('visible');
    }

    pausar() {
        if (this.pausado || this.gameOver) return;

        this.pausado = true;

        this.pantallaPausa.classList.add('activa');
        this.pantallaGameOver.classList.remove('activa');

        this.mostrar();
    }

    reanudar() {
        if (!this.pausado || this.gameOver) return;

        this.pausado = false;

        this.pantallaPausa.classList.remove('activa');

        this.ocultar();
    }

    mostrarGameOver(puntuacion = 0) {
        this.gameOver = true;
        this.pausado = false;

        this.puntuacion.textContent = puntuacion;

        this.pantallaPausa.classList.remove('activa');
        this.pantallaGameOver.classList.add('activa');

        this.mostrar();
    }

    reiniciar() {
        window.location.reload();
    }

    estaPausado() {
        return this.pausado || this.gameOver;
    }
}
