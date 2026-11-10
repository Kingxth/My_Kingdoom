const canvas = document.getElementById("space-matrix");
const chars = " .:-=+*=%#@890XYZWMWWMWMWMWMWMMMMMM";

let width = 320;
let height = 150;
let time = 0;
let angleX = 1.2;
let angleY = 0.6;
let zoom = 55;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

const estrellasFondo = [];
for (let i = 0; i < 350; i++) {
    estrellasFondo.push({
        x: Math.random() - 0.5,
        y: Math.random() - 0.5,
        z: Math.random() - 0.5,
        tipo: Math.random() > 0.8 ? "*" : "."
    });
}

function reajustarLienzo() {
    width = Math.floor(window.innerWidth / 4.2);
    height = Math.floor(window.innerHeight / 3.8);
}
window.addEventListener("resize", reajustarLienzo);
reajustarLienzo();

window.addEventListener("mousedown", () => isDragging = true);
window.addEventListener("mousemove", (e) => {
    if (isDragging) {
        angleY += (e.clientX - previousMousePosition.x) * 0.005;
        angleX += (e.clientY - previousMousePosition.y) * 0.005;
    }
    previousMousePosition = { x: e.clientX, y: e.clientY };
});
window.addEventListener("mouseup", () => isDragging = false);

window.addEventListener("wheel", (e) => {
    zoom -= e.deltaY * 0.04;
    if (zoom < 20) zoom = 20;
    if (zoom > 130) zoom = 130;
});

const astros = [
    { name: "SOL", dist: 0, vel: 0, tam: 7.5, char: "@", luzPropia: true },
    { name: "Mercurio", dist: 16, vel: 2.8, tam: 1.1, char: "m" },
    { name: "Venus", dist: 24, vel: 1.5, tam: 1.8, char: "v" },
    { name: "Tierra", dist: 35, vel: 1.0, tam: 2.1, char: "O" },
    { name: "Marte", dist: 46, vel: 0.7, tam: 1.5, char: "o" },
    { name: "Jupiter", dist: 74, vel: 0.25, tam: 4.8, char: "J" },
    { name: "Saturno", dist: 98, vel: 0.12, tam: 3.8, char: "S", anillos: true },
    { name: "Urano", dist: 118, vel: 0.06, tam: 2.6, char: "u" },
    { name: "Neptuno", dist: 138, vel: 0.03, tam: 2.5, char: "n" }
];

function ejecutarMotorASCII() {
    let output = "";
    const scaleX = width * 0.009 * zoom;
    const scaleY = height * 0.009 * zoom;

    const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
    const cosY = Math.cos(angleY), sinY = Math.sin(angleY);

    const zBuffer = new Float32Array(width * height).fill(-Infinity);
    const charBuffer = new Array(width * height).fill(" ");

    estrellasFondo.forEach(e => {
        let ex = e.x * 400;
        let ey = e.y * 400;
        let ez = e.z * 400;

        let y1 = ey * cosX - ez * sinX;
        let z1 = ey * sinX + ez * cosX;
        let x2 = ex * cosY + z1 * sinY;
        let z2 = -ex * sinY + z1 * cosY;

        const ooz = 1 / (300 - z2);
        const xp = Math.floor(width / 2 + x2 * scaleX * ooz);
        const yp = Math.floor(height / 2 + y1 * scaleY * ooz);

        if (xp >= 0 && xp < width && yp >= 0 && yp < height) {
            const idx = yp * width + xp;
            if (ooz > zBuffer[idx]) {
                zBuffer[idx] = ooz;
                charBuffer[idx] = e.tipo;
            }
        }
    });

    astros.forEach(p => {
        if (p.luzPropia) return;
        const pts = 450;
        for (let i = 0; i < pts; i++) {
            let a = (i / pts) * Math.PI * 2;
            let ox = p.dist * Math.sin(a) * 0.45;
            let oz = p.dist * Math.cos(a) * 0.45;

            let y1 = -oz * sinX;
            let z1 = oz * cosX;
            let x2 = ox * cosY + z1 * sinY;
            let z2 = -ox * sinY + z1 * cosY;

            const ooz = 1 / (80 - z2);
            const xp = Math.floor(width / 2 + x2 * scaleX * ooz);
            const yp = Math.floor(height / 2 + y1 * scaleY * ooz);

            if (xp >= 0 && xp < width && yp >= 0 && yp < height) {
                const idx = yp * width + xp;
                if (ooz > zBuffer[idx]) {
                    zBuffer[idx] = ooz;
                    charBuffer[idx] = "·";
                }
            }
        }
    });

    for (let i = 0; i < 600; i++) {
        let radiofijo = (Math.sin(i * 9) * 0.5 + 0.5) * 12 + 54;
        let angulo = i * 0.2 + time * 0.3;
        
        let ax = radiofijo * Math.sin(angulo) * 0.45;
        let az = radiofijo * Math.cos(angulo) * 0.45;
        let ay = Math.sin(i * 4) * 0.8;

        let y1 = ay * cosX - az * sinX;
        let z1 = ay * sinX + az * cosX;
        let x2 = ax * cosY + z1 * sinY;
        let z2 = -ax * sinY + z1 * cosY;

        const ooz = 1 / (80 - z2);
        const xp = Math.floor(width / 2 + x2 * scaleX * ooz);
        const yp = Math.floor(height / 2 + y1 * scaleY * ooz);

        if (xp >= 0 && xp < width && yp >= 0 && yp < height) {
            const idx = yp * width + xp;
            if (ooz > zBuffer[idx]) {
                zBuffer[idx] = ooz;
                charBuffer[idx] = i % 2 === 0 ? "o" : "+";
            }
        }
    }

    astros.forEach(p => {
        const anguloActual = time * p.vel;
        const cx = p.dist * Math.sin(anguloActual) * 0.45;
        const cz = p.dist * Math.cos(anguloActual) * 0.45;
        const cy = 0;

        const resolucionEsfera = p.luzPropia ? 36 : 20;

        for (let lat = 0; lat < resolucionEsfera; lat++) {
            const phi = (lat / resolucionEsfera) * Math.PI;
            for (let lon = 0; lon < resolucionEsfera * 2; lon++) {
                const theta = (lon / (resolucionEsfera * 2)) * Math.PI * 2;

                const sx = p.tam * Math.sin(phi) * Math.sin(theta);
                const sy = p.tam * Math.cos(phi);
                const sz = p.tam * Math.sin(phi) * Math.cos(theta);

                let px = cx + sx;
                let py = cy + sy;
                let pz = cz + sz;

                let y1 = py * cosX - pz * sinX;
                let z1 = py * sinX + pz * cosX;
                let x2 = px * cosY + z1 * sinY;
                let z2 = -px * sinY + z1 * cosY;

                const distanciaMundo = 80;
                const ooz = 1 / (distanciaMundo - z2);

                const xp = Math.floor(width / 2 + x2 * scaleX * ooz);
                const yp = Math.floor(height / 2 + y1 * scaleY * ooz);

                if (xp >= 0 && xp < width && yp >= 0 && yp < height) {
                    const idx = yp * width + xp;
                    if (ooz > zBuffer[idx]) {
                        zBuffer[idx] = ooz;

                        if (p.luzPropia) {
                            let factorSol = Math.floor(Math.sin(phi) * (chars.length - 1));
                            charBuffer[idx] = chars[factorSol];
                        } else {
                            const nx = sx / p.tam;
                            const ny = sy / p.tam;
                            const nz = sz / p.tam;

                            const magC = Math.sqrt(cx*cx + cz*cz);
                            const lx = -cx / magC;
                            const lz = -cz / magC;

                            const difusa = nx * lx + nz * lz;

                            const vx = 0, vy = 0, vz = 1;
                            const rx = 2 * difusa * nx - lx;
                            const rz = 2 * difusa * nz - lz;
                            const especular = Math.pow(Math.max(0, rx * vx + rz * vz), 8);

                            if (difusa > 0) {
                                const iluminacionTotal = difusa * 0.6 + especular * 0.4;
                                const cIdx = Math.floor(iluminacionTotal * (chars.length - 1));
                                charBuffer[idx] = chars[cIdx];
                            } else if (difusa > -0.3) {
                                charBuffer[idx] = ":";
                            } else {
                                charBuffer[idx] = ".";
                            }
                        }
                    }
                }
            }
        }

        if (p.anillos) {
            for (let a = 0; a < Math.PI * 2; a += 0.02) {
                for (let capaAnillo = 1.6; capaAnillo <= 2.2; capaAnillo += 0.2) {
                    let rx = cx + (p.tam * capaAnillo) * Math.sin(a);
                    let rz = cz + (p.tam * capaAnillo) * Math.cos(a);
                    let ry = cy;

                    let y1 = ry * cosX - rz * sinX;
                    let z1 = ry * sinX + rz * cosX;
                    let x2 = rx * cosY + z1 * sinY;
                    let z2 = -rx * sinY + z1 * cosY;

                    const ooz = 1 / (80 - z2);
                    const xp = Math.floor(width / 2 + x2 * scaleX * ooz);
                    const yp = Math.floor(height / 2 + y1 * scaleY * ooz);

                    if (xp >= 0 && xp < width && yp >= 0 && yp < height) {
                        const idx = yp * width + xp;
                        if (ooz > zBuffer[idx]) {
                            zBuffer[idx] = ooz;
                            charBuffer[idx] = capaAnillo > 1.9 ? "=" : "-";
                        }
                    }
                }
            }
        }
    });

    for (let i = 0; i < charBuffer.length; i++) {
        output += charBuffer[i];
        if ((i + 1) % width === 0) output += "\n";
    }
    return output;
}

function loop() {
    time += 0.015;
    canvas.textContent = ejecutarMotorASCII();
    requestAnimationFrame(loop);
}

loop();