import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0a);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 35, 25);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0x00ff66, 1.0);
dirLight.position.set(10, 25, 10);
scene.add(dirLight);

const floorGeo = new THREE.PlaneGeometry(60, 60);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2; 
scene.add(floor);

const MAP_BOUNDS = 28;
const obstacles = [];
const obsGeometry = new THREE.BoxGeometry(6, 4, 6);
const obsMaterial = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.5 });

const obstaclePositions = [
    {x: -15, z: -15}, {x: 15, z: -15},
    {x: 0, z: 0}, 
    {x: -15, z: 15}, {x: 15, z: 15}
];

obstaclePositions.forEach(pos => {
    const box = new THREE.Mesh(obsGeometry, obsMaterial);
    box.position.set(pos.x, 2, pos.z); 
    scene.add(box);
    obstacles.push(box);
});

const carGeo = new THREE.BoxGeometry(2, 1, 4);
const carMat = new THREE.MeshStandardMaterial({ color: 0x00ff66, emissive: 0x002200 });
const playerMesh = new THREE.Mesh(carGeo, carMat);
playerMesh.position.set(0, 0.5, 15);
scene.add(playerMesh);

const player = {
    speed: 0.3,
    hp: 100,
    width: 2,
    depth: 4
};

let score = 0;
let keys = {};
let playerBullets = [];
let enemyBullets = [];
let enemies = [];
let gameOver = false;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

window.addEventListener("mousemove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener("mousedown", () => {
    if (gameOver) return;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(floor);
    
    if (intersects.length > 0) {
        const targetPoint = intersects[0].point;
        const dx = targetPoint.x - playerMesh.position.x;
        const dz = targetPoint.z - playerMesh.position.z;
        const angle = Math.atan2(dx, dz);

        const bulletGeo = new THREE.SphereGeometry(0.2, 8, 8);
        const bulletMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const bulletMesh = new THREE.Mesh(bulletGeo, bulletMat);
        bulletMesh.position.set(playerMesh.position.x, 0.5, playerMesh.position.z);
        scene.add(bulletMesh);

        playerBullets.push({
            mesh: bulletMesh,
            vx: Math.sin(angle) * 0.6,
            vz: Math.cos(angle) * 0.6
        });
    }
});

function checkCollision(nextX, nextZ, size) {
    if (Math.abs(nextX) > MAP_BOUNDS || Math.abs(nextZ) > MAP_BOUNDS) return true;
    for (let obs of obstacles) {
        if (nextX + size > obs.position.x - 3 && nextX - size < obs.position.x + 3 &&
            nextZ + size > obs.position.z - 3 && nextZ - size < obs.position.z + 3) {
            return true;
        }
    }
    return false;
}

function spawnEnemy() {
    if (enemies.length < 5 && !gameOver) {
        let x = (Math.random() - 0.5) * 50;
        let z = (Math.random() - 0.5) * 30 - 10;

        if (!checkCollision(x, z, 1.5)) {
            const enemyGeo = new THREE.SphereGeometry(1, 16, 16);
            const enemyMat = new THREE.MeshStandardMaterial({ color: 0xff3333 });
            const enemyMesh = new THREE.Mesh(enemyGeo, enemyMat);
            enemyMesh.position.set(x, 1, z);
            scene.add(enemyMesh);

            enemies.push({ 
                mesh: enemyMesh, 
                speed: 0.15 + Math.random() * 0.2,
                lastShot: Date.now() + Math.random() * 500
            });
        }
    }
}
setInterval(spawnEnemy, 2000);

function animate() {
    if (gameOver) return;
    requestAnimationFrame(animate);

    let nextX = playerMesh.position.x;
    let nextZ = playerMesh.position.z;

    if (keys["w"] || keys["arrowup"]) nextZ -= player.speed;
    if (keys["s"] || keys["arrowdown"]) nextZ += player.speed;
    if (keys["a"] || keys["arrowleft"]) nextX -= player.speed;
    if (keys["d"] || keys["arrowright"]) nextX += player.speed;

    if (!checkCollision(nextX, playerMesh.position.z, 1)) playerMesh.position.x = nextX;
    if (!checkCollision(playerMesh.position.x, nextZ, 1)) playerMesh.position.z = nextZ;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(floor);
    if (intersects.length > 0) {
        const target = intersects[0].point;
        playerMesh.lookAt(new THREE.Vector3(target.x, playerMesh.position.y, target.z));
    }

    playerBullets.forEach((bullet, bIndex) => {
        bullet.mesh.position.x += bullet.vx;
        bullet.mesh.position.z += bullet.vz;

        if (Math.abs(bullet.mesh.position.x) > MAP_BOUNDS || Math.abs(bullet.mesh.position.z) > MAP_BOUNDS ||
            checkCollision(bullet.mesh.position.x, bullet.mesh.position.z, 0.2)) {
            scene.remove(bullet.mesh);
            playerBullets.splice(bIndex, 1);
            return;
        }

        enemies.forEach((enemy, eIndex) => {
            const dist = bullet.mesh.position.distanceTo(enemy.mesh.position);
            if (dist < 1.2) {
                scene.remove(enemy.mesh);
                scene.remove(bullet.mesh);
                enemies.splice(eIndex, 1);
                playerBullets.splice(bIndex, 1);
                score += 10;
                document.getElementById("score").innerText = score;
            }
        });
    });

    enemies.forEach((enemy, eIndex) => {
        const dir = new THREE.Vector3().subVectors(playerMesh.position, enemy.mesh.position);
        const distToPlayer = dir.length();
        dir.normalize();
        let nextEx = enemy.mesh.position.x + dir.x * enemy.speed;
        let nextEz = enemy.mesh.position.z + dir.z * enemy.speed;
        if (!checkCollision(nextEx, enemy.mesh.position.z, 1)) enemy.mesh.position.x = nextEx;
        if (!checkCollision(enemy.mesh.position.x, nextEz, 1)) enemy.mesh.position.z = nextEz;
        if (distToPlayer < 1.5) {
            player.hp -= 20; 
            document.getElementById("hp").innerText = player.hp;

            scene.remove(enemy.mesh);
            enemies.splice(eIndex, 1);

            if (player.hp <= 0) {
                gameOver = true;
                alert("GAME OVER  - JAJAJAA");
                location.reload();
            }
            return;
        }

        if (Date.now() - enemy.lastShot > 500) {
            const angle = Math.atan2(dir.x, dir.z);

            // Bala Enemiga 
            const eBulletGeo = new THREE.SphereGeometry(0.25, 8, 8);
            const eBulletMat = new THREE.MeshBasicMaterial({ color: 0xff6600 });
            const eBulletMesh = new THREE.Mesh(eBulletGeo, eBulletMat);
            eBulletMesh.position.set(enemy.mesh.position.x, 0.5, enemy.mesh.position.z);
            scene.add(eBulletMesh);

            enemyBullets.push({
                mesh: eBulletMesh,
                vx: Math.sin(angle) * 0.10, 
                vz: Math.cos(angle) * 0.4
            });
            enemy.lastShot = Date.now();
        }
    });

    enemyBullets.forEach((eBullet, ebIndex) => {
        eBullet.mesh.position.x += eBullet.vx;
        eBullet.mesh.position.z += eBullet.vz;

        if (Math.abs(eBullet.mesh.position.x) > MAP_BOUNDS || Math.abs(eBullet.mesh.position.z) > MAP_BOUNDS ||
            checkCollision(eBullet.mesh.position.x, eBullet.mesh.position.z, 0.2)) {
            scene.remove(eBullet.mesh);
            enemyBullets.splice(ebIndex, 1);
            return;
        }
        const distToPlayer = eBullet.mesh.position.distanceTo(playerMesh.position);
        if (distToPlayer < 1.5) {
            scene.remove(eBullet.mesh);
            enemyBullets.splice(ebIndex, 1);
            
            player.hp -= 10; // Recibe daño
            document.getElementById("hp").innerText = player.hp;

            if (player.hp <= 0) {
                gameOver = true;
                alert("GAME OVER  - JAJAJAA");
                location.reload();
            }
        }
    });

    camera.position.x = playerMesh.position.x;
    camera.position.z = playerMesh.position.z + 25;

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();