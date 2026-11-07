const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");

// Estado del juego
let score = 0;
let keys = {};
let playerBullets = [];
let enemyBullets = [];
let enemies = [];
let gameOver = false;

const player = {
    x: 400,
    y: 500,
    width: 40,
    height: 20,
    speed: 4,
    angle: 0,
    maxHp: 100,
    hp: 100
};

const obstacles = [
    { x: 200, y: 150, w: 120, h: 40 },
    { x: 500, y: 150, w: 120, h: 40 },
    { x: 350, y: 300, w: 100, h: 100 },
    { x: 200, y: 450, w: 120, h: 40 },
    { x: 500, y: 450, w: 120, h: 40 }
];

let mouse = { x: 0, y: 0 };

window.addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);
canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

canvas.addEventListener("mousedown", () => {
    if (gameOver) return;
    const dx = mouse.x - player.x;
    const dy = mouse.y - player.y;
    const angle = Math.atan2(dy, dx);

    playerBullets.push({
        x: player.x,
        y: player.y,
        vx: Math.cos(angle) * 7,
        vy: Math.sin(angle) * 7,
        radius: 4
    });
});

function spawnEnemy() {
    if (enemies.length < 4 && !gameOver) {
        let validPosition = false;
        let spawnX, spawnY;
        let attempts = 0; 

        while (!validPosition && attempts < 50) {
            spawnX = Math.random() * (canvas.width - 60) + 30;
            spawnY = Math.random() * 200 + 50; 
            if (!checkObstacleCollision(spawnX, spawnY, 25)) {
                validPosition = true;
            }
            attempts++;
        }

        if (validPosition) {
            enemies.push({
                x: spawnX,
                y: spawnY,
                size: 20,
                speed: 1.5,
                maxHp: 30,
                hp: 30,
                lastShot: Date.now() + Math.random() * 1000
            });
        }
    }
}

setInterval(spawnEnemy, 2500);

function checkObstacleCollision(x, y, size) {
    for (let obs of obstacles) {
        if (x + size > obs.x && x - size < obs.x + obs.w &&
            y + size > obs.y && y - size < obs.y + obs.h) {
            return true;
        }
    }
    return false;
}

function update() {
    if (gameOver) return;

    let nextX = player.x;
    let nextY = player.y;

    if (keys["w"] || keys["arrowup"]) nextY -= player.speed;
    if (keys["s"] || keys["arrowdown"]) nextY += player.speed;
    if (keys["a"] || keys["arrowleft"]) nextX -= player.speed;
    if (keys["d"] || keys["arrowright"]) nextX += player.speed;

    nextX = Math.max(20, Math.min(canvas.width - 20, nextX));
    nextY = Math.max(20, Math.min(canvas.height - 20, nextY));

    if (!checkObstacleCollision(nextX, player.y, 15)) player.x = nextX;
    if (!checkObstacleCollision(player.x, nextY, 15)) player.y = nextY;

    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

    enemies.forEach((enemy, eIndex) => {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const dist = Math.hypot(dx, dy);
        
        let moveX = enemy.x + (dx / dist) * enemy.speed;
        let moveY = enemy.y + (dy / dist) * enemy.speed;

        if (!checkObstacleCollision(moveX, enemy.y, enemy.size)) enemy.x = moveX;
        if (!checkObstacleCollision(enemy.x, moveY, enemy.size)) enemy.y = moveY;

        if (Date.now() - enemy.lastShot > 1500) {
            const angleToPlayer = Math.atan2(player.y - enemy.y, player.x - enemy.x);
            enemyBullets.push({
                x: enemy.x,
                y: enemy.y,
                vx: Math.cos(angleToPlayer) * 5,
                vy: Math.sin(angleToPlayer) * 5,
                radius: 4
            });
            enemy.lastShot = Date.now();
        }
    });

    playerBullets.forEach((bullet, bIndex) => {
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        if (checkObstacleCollision(bullet.x, bullet.y, bullet.radius) || 
            bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            playerBullets.splice(bIndex, 1);
            return;
        }

        enemies.forEach((enemy, eIndex) => {
            const dist = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);
            if (dist < bullet.radius + enemy.size) {
                playerBullets.splice(bIndex, 1);
                enemy.hp -= 10; // Daño al enemigo
                if (enemy.hp <= 0) {
                    enemies.splice(eIndex, 1);
                    score += 10;
                    scoreElement.innerText = score;
                }
            }
        });
    });

    enemyBullets.forEach((bullet, bIndex) => {
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        if (checkObstacleCollision(bullet.x, bullet.y, bullet.radius) || 
            bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            enemyBullets.splice(bIndex, 1);
            return;
        }

        const dist = Math.hypot(bullet.x - player.x, bullet.y - player.y);
        if (dist < bullet.radius + 15) {
            enemyBullets.splice(bIndex, 1);
            player.hp -= 10; // Daño al jugador
            if (player.hp <= 0) {
                gameOver = true;
            }
        }
    });

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#333333";
    ctx.strokeStyle = "#00ff66";
    ctx.lineWidth = 2;
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    });

    enemies.forEach(enemy => {
        ctx.fillStyle = "#ff3333";
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2);
        ctx.fill();

        const barW = 30;
        const barH = 4;
        ctx.fillStyle = "#555";
        ctx.fillRect(enemy.x - barW/2, enemy.y - enemy.size - 10, barW, barH);
        ctx.fillStyle = "#ff3333";
        ctx.fillRect(enemy.x - barW/2, enemy.y - enemy.size - 10, barW * (enemy.hp / enemy.maxHp), barH);
    });

    ctx.fillStyle = "#00ff66";
    playerBullets.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = "#ff3333";
    enemyBullets.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill(); });

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.fillStyle = "#00ff66";
    ctx.fillRect(-player.width / 2, -player.height / 2, player.width, player.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.width / 2 - 5, -3, 10, 6);
    ctx.restore();

    ctx.fillStyle = "#333";
    ctx.fillRect(200, canvas.height - 30, 400, 15);
    ctx.fillStyle = "#00ff66";
    ctx.fillRect(200, canvas.height - 30, 400 * (player.hp / player.maxHp), 15);

    if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ff3333";
        ctx.font = "40px Courier New";
        ctx.fillText("CONEXIÓN PERDIDA (GAME OVER)", 100, 300);
    }
}

update();