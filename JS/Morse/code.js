// Diccionario
const mapaMorse = {
    'A': '.-',    'B': '-...',  'C': '-.-.',  'D': '-..',   'E': '.',
    'F': '..-.',  'G': '--.',   'H': '....',  'I': '..',    'J': '.---',
    'K': '-.-',   'L': '.-..',  'M': '--',    'N': '-.',    'O': '---',
    'P': '.--.',  'Q': '--.-',  'R': '.-.',   'S': '...',   'T': '-',
    'U': '..-',   'V': '...-',  'W': '.--',   'X': '-..-',  'Y': '-.--',
    'Z': '--..',  '1': '.----', '2': '..---', '3': '...--', '4': '....-',
    '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
    '0': '-----'
};

const mapaHumano = Object.fromEntries(
    Object.entries(mapaMorse).map(([letra, codigo]) => [codigo, letra])
);

let codigoEnProgreso = ""; 
let textoAcumulado = "";
let modoActual = ""; 
const menuInicio = document.getElementById("menu-inicio");
const moduloApp = document.getElementById("modulo-app");
const tituloModo = document.getElementById("titulo-modo");
const bloqueEntrada = document.getElementById("bloque-entrada-dinamico");
const pantallaSalida = document.getElementById("pantalla-salida");
const visorDiccionario = document.getElementById("diccionario");

function cambiarPantalla(modo) {
    modoActual = modo;
    pantallaSalida.innerText = "";
    codigoEnProgreso = "";
    textoAcumulado = "";
    
    const btnEspacio = document.getElementById("btn-espacio-palabra");
    if (btnEspacio) btnEspacio.style.display = "none";

    if (modo === "menu") {
        moduloApp.classList.add("oculto");
        menuInicio.classList.remove("oculto");
        return;
    }

    menuInicio.classList.add("oculto");
    moduloApp.classList.remove("oculto");

    if (modo === "practicar") {
        tituloModo.innerText = "Mouse - Morse -> Human";
        if (btnEspacio) btnEspacio.style.display = "block";

        // Zona de clic para practicar Morse
        // problema: el bloqueEntrada no existe en el HTML, se debe crear dinámicamente
        // agregar styles  D:
        bloqueEntrada.innerHTML = `
            <label> Zona click </label>
            <div id="caja-click" class="caja-pergamino" style="text-align:center; height:100%; display:flex; flex-direction:column; justify-content:center; background:#efe9d9; border:2px dashed var(--verde-salvia); cursor:pointer; user-select:none;">
                <span style="font-weight:bold; color:var(--verde-salvia);">[Clic izq = . & Clic der = - ]</span>
                <span id="monitor-codigo" style="font-size:2rem; color:var(--alerta-otoño); margin-top:15px; font-family:monospace;">---------------------</span>
                <span style="font-size:0.75rem; color:#8c826e; margin-top:10px;">Presiona ENTER </span>
            </div>
        `;
        
        const areaPulsar = document.getElementById("caja-click");
        areaPulsar.addEventListener("mousedown", detectarClicMorse);
        areaPulsar.addEventListener("contextmenu", (e) => e.preventDefault()); 
        window.addEventListener("keydown", capturarEnter);

    } else if (modo === "escritura") {
        tituloModo.innerText =  "Normal a Morse ";
        window.removeEventListener("keydown", capturarEnter);
        
        bloqueEntrada.innerHTML = `
            <label>Cuadro para escribir </label>
            <textarea id="interactiva" placeholder="Escribe aca :D"></textarea>
        `;
        document.getElementById("interactiva").addEventListener("input", traducirHumanoAMorse);
    }
}

function detectarClicMorse(e) {
    if (modoActual !== "practicar") return;
    e.preventDefault();

    const monitor = document.getElementById("monitor-codigo");

    if (e.button === 0) {
        codigoEnProgreso += ".";
    } else if (e.button === 2) {
        codigoEnProgreso += "-";
    }

    monitor.innerText = codigoEnProgreso;
}

//  Enter
function capturarEnter(e) {
    if (modoActual !== "practicar" || e.key !== "Enter") return;
    e.preventDefault();
    procesarLetraActual();
}

// que letra es 
function procesarLetraActual() {
    const monitor = document.getElementById("monitor-codigo");
    if (!codigoEnProgreso) return;
    const letraEncontrada = mapaHumano[codigoEnProgreso] || "?";
    textoAcumulado += letraEncontrada;
    pantallaSalida.innerText = textoAcumulado;

    codigoEnProgreso = "";
    monitor.innerText = "[Letra anotada]";
}

document.getElementById("btn-espacio-palabra").addEventListener("click", () => {
    if (modoActual !== "practicar") return;
    textoAcumulado += " ";
    pantallaSalida.innerText = textoAcumulado;
});

function traducirHumanoAMorse(e) {
    const entrada = e.target.value.toUpperCase();
    let salida = [];
    for (let i = 0; i < entrada.length; i++) {
        const char = entrada[i];
        if (char === " ") {
            salida.push("/");
        } else {
            salida.push(mapaMorse[char] || '?');
        }
    }
    pantallaSalida.innerText = salida.join(" ");
}

// Navegadores
document.getElementById("btn-practicar").addEventListener("click", () => cambiarPantalla("practicar"));
document.getElementById("btn-escritura").addEventListener("click", () => cambiarPantalla("escritura"));
document.getElementById("btn-volver").addEventListener("click", () => cambiarPantalla("menu"));

Object.keys(mapaMorse).forEach(letra => {
    const div = document.createElement("div");
    div.className = "item-rama";
    div.innerHTML = `<span class="letra">${letra}</span><span class="codigo">${mapaMorse[letra]}</span>`;
    visorDiccionario.appendChild(div);
});