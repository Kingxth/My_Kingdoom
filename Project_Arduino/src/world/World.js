
import * as THREE from 'three';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.elementos = [];

        this.materiales = {
            terreno: new THREE.MeshStandardMaterial({
                color: 0x687b45,
                roughness: 1
            }),

            carretera: new THREE.MeshStandardMaterial({
                color: 0x454440,
                roughness: 1
            }),

            lineas: new THREE.MeshStandardMaterial({
                color: 0xd8c99a
            }),

            arbol: new THREE.MeshStandardMaterial({
                color: 0x526b38
            }),

            arbolOscuro: new THREE.MeshStandardMaterial({
                color: 0x394f30
            }),

            tronco: new THREE.MeshStandardMaterial({
                color: 0x70543a
            }),

            montana: new THREE.MeshStandardMaterial({
                color: 0x77765e
            })
        };
    }

    crearTerreno() {
        const terreno = new THREE.Mesh(
            new THREE.PlaneGeometry(300, 300),
            this.materiales.terreno
        );

        terreno.rotation.x = -Math.PI / 2;
        terreno.position.y = -0.1;
        terreno.receiveShadow = true;

        this.scene.add(terreno);
        this.elementos.push(terreno);
    }

    crearCarretera() {
        const carretera = new THREE.Mesh(
            new THREE.PlaneGeometry(12, 300),
            this.materiales.carretera
        );

        carretera.rotation.x = -Math.PI / 2;
        carretera.position.y = 0;
        carretera.receiveShadow = true;

        this.scene.add(carretera);
        this.elementos.push(carretera);

        // Líneas del centro
        for (let z = -145; z < 150; z += 10) {
            const linea = new THREE.Mesh(
                new THREE.PlaneGeometry(0.18, 4),
                this.materiales.lineas
            );

            linea.rotation.x = -Math.PI / 2;
            linea.position.set(0, 0.02, z);

            this.scene.add(linea);
            this.elementos.push(linea);
        }

        // Bordes de la carretera
        for (const x of [-6.15, 6.15]) {
            const borde = new THREE.Mesh(
                new THREE.PlaneGeometry(0.18, 300),
                this.materiales.lineas
            );

            borde.rotation.x = -Math.PI / 2;
            borde.position.set(x, 0.02, 0);

            this.scene.add(borde);
            this.elementos.push(borde);
        }
    }

    crearArbol(x, z, escala = 1) {
        const arbol = new THREE.Group();

        const tronco = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.22, 1.7, 7),
            this.materiales.tronco
        );

        tronco.position.y = 0.85;
        arbol.add(tronco);

        const material = Math.random() > 0.5
            ? this.materiales.arbol
            : this.materiales.arbolOscuro;

        const copa = new THREE.Mesh(
            new THREE.ConeGeometry(1, 2.8, 7),
            material
        );

        copa.position.y = 2.4;
        arbol.add(copa);

        const copaSuperior = new THREE.Mesh(
            new THREE.ConeGeometry(0.7, 1.9, 7),
            material
        );

        copaSuperior.position.y = 3.5;
        arbol.add(copaSuperior);

        arbol.position.set(x, 0, z);
        arbol.scale.setScalar(escala);

        arbol.rotation.y = Math.random() * Math.PI;

        arbol.traverse(objeto => {
            if (objeto.isMesh) {
                objeto.castShadow = true;
            }
        });

        this.scene.add(arbol);
        this.elementos.push(arbol);
    }

    crearVegetacion() {
        for (let z = -140; z <= 140; z += 10) {
            this.crearArbol(
                -10 - Math.random() * 15,
                z,
                0.7 + Math.random() * 0.7
            );

            this.crearArbol(
                10 + Math.random() * 15,
                z,
                0.7 + Math.random() * 0.7
            );
        }
    }

    crearMontana(x, z, escala) {
        const montana = new THREE.Mesh(
            new THREE.ConeGeometry(13, 24, 7),
            this.materiales.montana
        );

        montana.position.set(x, 10, z);
        montana.scale.setScalar(escala);
        montana.rotation.y = Math.random() * Math.PI;

        montana.castShadow = true;
        montana.receiveShadow = true;

        this.scene.add(montana);
        this.elementos.push(montana);
    }

    crearMontanas() {
        this.crearMontana(-65, -90, 1);
        this.crearMontana(65, -110, 1.3);
        this.crearMontana(-80, 20, 1.2);
        this.crearMontana(80, 50, 1);
    }

    crear() {
        this.crearTerreno();
        this.crearCarretera();
        this.crearVegetacion();
        this.crearMontanas();
    }
}
