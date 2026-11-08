
import * as THREE from 'three';

import { Car } from './vehicles/Car.js';
import { World } from './world/World.js';
import { Keyboard } from './controls/Keyboard.js';
import { Physics } from './systems/Physics.js';
import { Camera } from './systems/Camera.js';
import { HUD } from './ui/HUD.js';
import { Menu } from './ui/Menu.js';
import { Weapon } from './game/Weapon.js';
import { GameManager } from './game/GameManager.js';
import { EnemyManager } from './enemies/EnemyManager.js';
import { arduino } from './controls/arduinoInstance.js';

// Escena & camara
const scene = new THREE.Scene();

scene.background = new THREE.Color(0xb7c9b1);
scene.fog = new THREE.Fog(0xb7c9b1, 80, 220);


const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 5, 9);

// Pantalla
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.querySelector('#app').appendChild(renderer.domElement);

// Luces
scene.add(new THREE.AmbientLight(0xffffff, 1));

const luz = new THREE.DirectionalLight(0xffe8c7, 2);
luz.position.set(30, 50, 20);
luz.castShadow = true;

scene.add(luz);

// Mundo
const mundo = new World(scene);
mundo.crear();

// Carro
const vehiculo = new Car(scene);
const carro = vehiculo.crear();

carro.ruedas = vehiculo.ruedas;

// Controles
const fisica = new Physics();
const camara = new Camera(camera);
const teclado = new Keyboard();

const hud = new HUD(document.querySelector('#app'));
const menu = new Menu();

// Marcha anterior del Arduino
let ultimaMarchaArduino = null;

// FIGHT
const arma = new Weapon(scene);
const enemigos = new EnemyManager(scene);
const partida = new GameManager();

const reloj = new THREE.Clock();

let gameOverMostrado = false;

function animar() {
    requestAnimationFrame(animar);

    const delta = Math.min(reloj.getDelta(), 0.05);

    // Todo queda quieto
    if (menu.estaPausado()) {
        renderer.render(scene, camera);
        return;
    }

    // Leer controles
    const teclas = teclado.actualizar();
    const botones = hud.obtenerControles();

    // Controles Arduino
    const controlesArduino = arduino.state.connected
        ? arduino.obtenerControles(delta)
        : {
            acelerador: 0,
            freno: 0,
            reversa: 0,
            volante: 0,
            derrape: 0
        };

    // Combinar todas las fuentes de entrada
    const controles = {
        acelerador: Math.max(
            teclas.acelerador || 0,
            botones.acelerador || 0,
            controlesArduino.acelerador
        ),

        freno: Math.max(
            teclas.freno || 0,
            botones.freno || 0,
            controlesArduino.freno
        ),

        reversa: teclas.reversa || controlesArduino.reversa,

        volante: THREE.MathUtils.clamp(
            (teclas.volante || 0) +
            (botones.volante || 0) +
            controlesArduino.volante,
            -1,
            1
        ),

        derrape:
            teclas.derrape ||
            controlesArduino.derrape
    };

    // Cambiar marcha desde teclado
    const marcha = teclado.obtenerMarcha();

    if (marcha !== null) {
        fisica.cambiarMarcha(marcha);
    }

    // Cambiar marcha desde Arduino
    if (arduino.state.connected) {
        const marchaArduino = arduino.obtenerMarcha();

        if (marchaArduino !== ultimaMarchaArduino) {
            fisica.cambiarMarcha(marchaArduino);
            ultimaMarchaArduino = marchaArduino;
        }
    } else {
        ultimaMarchaArduino = null;
    }

    // Cambiar POV
    if (teclado.obtenerCambioCamara()) {
        camara.cambiarVista();
    }

    if (
        typeof teclado.obtenerCambioCamaraTrasera === 'function' &&
        teclado.obtenerCambioCamaraTrasera()
    ) {
        camara.cambiarVistaTrasera();
    }

    let estado = {
        velocidad: 0,
        marcha: fisica.marchaActual,
        reversa: false,
        derrapando: false
    };

    let disparando = false;

    // Sincronización del juego
    if (!partida.gameOver) {

        estado = fisica.actualizar(carro, controles, delta);

        // Disparo
        disparando = teclado.obtenerDisparo();

        arma.actualizar(delta, carro, disparando);

        // Enemigos
        const resultado = enemigos.actualizar(
            delta,
            carro,
            arma.proyectiles
        );

        // Daño
        if (resultado.dañoJugador > 0) {
            partida.recibirDaño(resultado.dañoJugador);
        }

        // Score
        if (typeof resultado.eliminados === 'number') {
            partida.puntuacion = Math.max(
                partida.puntuacion,
                resultado.eliminados * 100
            );
        }

        // Game over
        if (partida.gameOver && !gameOverMostrado) {
            gameOverMostrado = true;
            menu.mostrarGameOver(partida.puntuacion);
        }
    }

    // Actualizar cámara
    camara.actualizar(carro, delta);

    // Actualizar HUD
    hud.actualizar({
        velocidad: estado.velocidad ?? 0,
        marcha: estado.reversa ? 'R' : estado.marcha,
        vida: partida.vida,
        derrapando: estado.derrapando,
        disparando: disparando
    });

    renderer.render(scene, camera);
}

// Ajustar pantalla
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Empezar
animar();
