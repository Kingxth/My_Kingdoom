import { arduino } from "./controls/arduinoInstance.js";

const connectButton = document.querySelector("#connectArduino");
const status = document.querySelector("#arduinoStatus");
const output = document.querySelector("#arduinoData");

connectButton.addEventListener("click", async () => {
    try {
        status.textContent = "Conectando...";

        await arduino.connect();

        status.textContent = "Conectado al Arduino";

    } catch (error) {
        status.textContent = `Error: ${error.message}`;
        console.error(error);
    }
});

arduino.onData = (data) => {
    output.textContent = JSON.stringify(data, null, 2);
};

arduino.onConnectionChange = (connected) => {
    status.textContent = connected
        ? "Arduino conectado"
        : "Arduino desconectado";
};

arduino.onError = (error) => {
    status.textContent = `Error serial: ${error.message}`;
    console.error(error);
};