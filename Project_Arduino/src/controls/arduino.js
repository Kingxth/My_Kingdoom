
export class ArduinoController {
    constructor() {
        this.port = null;
        this.reader = null;
        this.reading = false;
        this.readTask = null;
        this.buffer = "";

        this.state = {
            connected: false,
            gear: 1,
            gearRaw: 0,
            brake: 0,
            throttle: 0,
            steeringTicks: 0
        };

        this.volanteVirtual = 0;
        this.ultimoTick = 0;

        this.sensibilidadVolante = 0.025;
        this.retornoVolante = 1.5;

        this.onData = null;
        this.onError = null;
        this.onConnectionChange = null;
    }

    async connect() {
        if (!("serial" in navigator)) {
            throw new Error("Web Serial no disponible.");
        }

        if (this.state.connected) return;

        this.port = await navigator.serial.requestPort();

        await this.port.open({ baudRate: 115200 });

        this.state.connected = true;
        this.reading = true;

        this.onConnectionChange?.(true);

        this.readTask = this.readLoop().catch(error => {
            if (this.reading) {
                this.onError?.(error);
            }
        });
    }

    async readLoop() {
        const decoder = new TextDecoder();

        try {
            while (this.reading && this.port?.readable) {
                this.reader = this.port.readable.getReader();

                try {
                    while (this.reading) {
                        const { value, done } = await this.reader.read();

                        if (done) break;

                        this.buffer += decoder.decode(value, {
                            stream: true
                        });

                        let newlineIndex;

                        while (
                            (newlineIndex = this.buffer.indexOf("\n")) !== -1
                        ) {
                            const line = this.buffer
                                .slice(0, newlineIndex)
                                .trim();

                            this.buffer = this.buffer.slice(
                                newlineIndex + 1
                            );

                            if (!line) continue;

                            try {
                                this.updateState(JSON.parse(line));
                            } catch {
                                console.warn("JSON inválido:", line);
                            }
                        }
                    }
                } finally {
                    this.reader.releaseLock();
                    this.reader = null;
                }
            }
        } finally {
            this.state.connected = false;
            this.onConnectionChange?.(false);
        }
    }

    updateState(data) {
        this.state.gear = data.gear ?? this.state.gear;
        this.state.gearRaw = data.gearRaw ?? this.state.gearRaw;
        this.state.brake = data.brake ?? this.state.brake;
        this.state.throttle = data.throttle ?? this.state.throttle;
        this.state.steeringTicks =
            data.steeringTicks ?? this.state.steeringTicks;

        this.onData?.(this.state);
    }

    obtenerControles(delta) {
        const acelerador = this.state.throttle / 1023;
        const freno = this.state.brake / 1023;

        const diferencia =
            this.state.steeringTicks - this.ultimoTick;

        this.ultimoTick = this.state.steeringTicks;

        this.volanteVirtual +=
            diferencia * this.sensibilidadVolante;

        // Limitar el volante ( a 1 -1)
        this.volanteVirtual = Math.max(
            -1,
            Math.min(1, this.volanteVirtual)
        );

        // Recentrado automatico
        if (diferencia === 0) {
            const retorno = this.retornoVolante * delta;

            if (this.volanteVirtual > 0) {
                this.volanteVirtual = Math.max(
                    0,
                    this.volanteVirtual - retorno
                );
            } else {
                this.volanteVirtual = Math.min(
                    0,
                    this.volanteVirtual + retorno
                );
            }
        }

        return {
            acelerador,
            freno,
            reversa: 0,
            volante: this.volanteVirtual,
            derrape: 0
        };
    }

    obtenerMarcha() {
        return this.state.gear;
    }

    async disconnect() {
        this.reading = false;

        if (this.reader) {
            await this.reader.cancel();
        }

        if (this.readTask) {
            await this.readTask.catch(() => {});
        }

        if (this.port) {
            await this.port.close();
            this.port = null;
        }

        this.state.connected = false;
        this.onConnectionChange?.(false);
    }
}
