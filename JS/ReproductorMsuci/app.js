let playlist = [];
let currentIndex = 0;
let audioCtx = null;
let analyser = null;
let audioSource = null;
let freqData = null;
let bins = 0;

const audioElement = document.getElementById("audio-element");
const visualizerCanvas = document.getElementById("visualizer");
const canvasCtx = visualizerCanvas.getContext("2d");

const playBtn = document.getElementById("btn-play");
const prevBtn = document.getElementById("btn-prev");
const nextBtn = document.getElementById("btn-next");
const seekBar = document.getElementById("progress-bar");
const volSlider = document.getElementById("volume-slider");
const currentTimeEl = document.getElementById("time-current");
const totalTimeEl = document.getElementById("time-total");
const songTitle = document.getElementById("track-title");
const songArtist = document.getElementById("track-artist");
const playlistEl = document.getElementById("playlist-nodes");
const fileInput = document.getElementById("file-uploader");
const dropZone = document.getElementById("drop-area");

document.addEventListener("DOMContentLoaded", () => {
    renderPlaylist();
    if (playlist.length > 0) {
        loadSong(currentIndex);
    } else {
        songTitle.textContent = "Sin pista seleccionada";
        songArtist.textContent = "Arrastra música aquí";
        currentTimeEl.textContent = "0:00";
        totalTimeEl.textContent = "0:00";
    }
    initCanvasResize();
    initEventListeners();
    initDragAndDrop();
});

function renderPlaylist() {
    playlistEl.innerHTML = "";
    playlist.forEach((track, i) => {
        const item = document.createElement("li");
        item.className = `playlist-item ${i === currentIndex ? 'active' : ''}`;
        item.innerHTML = `
            <span class="title">${track.title}</span>
            <span class="artist">${track.artist}</span>
        `;
        item.addEventListener("click", () => {
            currentIndex = i;
            loadSong(currentIndex);
            startPlayback();
        });
        playlistEl.appendChild(item);
    });
}

function loadSong(index) {
    if (playlist.length === 0) return;

    const currentTrack = playlist[index];
    audioElement.src = currentTrack.url;
    songTitle.textContent = currentTrack.title;
    songArtist.textContent = currentTrack.artist;

    document.querySelectorAll(".playlist-item").forEach((el, idx) => {
        el.classList.toggle("active", idx === index);
    });

    seekBar.value = 0;
    currentTimeEl.textContent = "0:00";
}

function initDragAndDrop() {
    fileInput.addEventListener("change", (e) => {
        processFiles(e.target.files);
    });

    ["dragenter", "dragover"].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.add("dragover");
        });
    });

    ["dragleave", "drop"].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.remove("dragover");
        });
    });

    dropZone.addEventListener("drop", (e) => {
        processFiles(e.dataTransfer.files);
    });
}

function processFiles(files) {
    const mp3Files = Array.from(files).filter(file => file.type === "audio/mpeg" || file.name.endsWith(".mp3"));
    if (mp3Files.length === 0) return;

    mp3Files.forEach(file => {
        playlist.push({
            title: file.name.replace(/\.[^/.]+$/, ""),
            artist: "Archivo local",
            url: URL.createObjectURL(file)
        });
    });

    currentIndex = playlist.length - mp3Files.length;
    renderPlaylist();
    loadSong(currentIndex);
    startPlayback();
}

function setupAudioContext() {
    if (audioCtx) return;
    
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    
    bins = analyser.frequencyBinCount;
    freqData = new Uint8Array(bins);
    
    audioSource = audioCtx.createMediaElementSource(audioElement);
    audioSource.connect(analyser);
    analyser.connect(audioCtx.destination);

    const fftDisplay = document.getElementById("fft-value");
    if (fftDisplay) fftDisplay.textContent = analyser.fftSize;
}

function startPlayback() {
    if (playlist.length === 0) return;

    setupAudioContext();
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    
    audioElement.play();
    playBtn.textContent = "Pausar";
    playBtn.classList.add("btn-trigger-active");
    
    drawVisualizer();
}

function pausePlayback() {
    audioElement.pause();
    playBtn.textContent = "Reproducir";
    playBtn.classList.remove("btn-trigger-active");
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function initEventListeners() {
    playBtn.addEventListener("click", () => {
        if (playlist.length === 0) return;
        if (audioElement.paused) {
            startPlayback();
        } else {
            pausePlayback();
        }
    });

    nextBtn.addEventListener("click", () => {
        if (playlist.length === 0) return;
        currentIndex = (currentIndex + 1) % playlist.length;
        loadSong(currentIndex);
        startPlayback();
    });

    prevBtn.addEventListener("click", () => {
        if (playlist.length === 0) return;
        currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
        loadSong(currentIndex);
        startPlayback();
    });

    audioElement.addEventListener("timeupdate", () => {
        if (!audioElement.duration) return;
        const progress = (audioElement.currentTime / audioElement.duration) * 100;
        seekBar.value = progress;
        currentTimeEl.textContent = formatTime(audioElement.currentTime);
    });

    audioElement.addEventListener("loadedmetadata", () => {
        totalTimeEl.textContent = formatTime(audioElement.duration);
    });

    seekBar.addEventListener("input", () => {
        if (!audioElement.duration) return;
        audioElement.currentTime = (seekBar.value / 100) * audioElement.duration;
    });

    volSlider.addEventListener("input", (e) => {
        audioElement.volume = e.target.value;
    });

    audioElement.addEventListener("ended", () => {
        nextBtn.click();
    });
}

function initCanvasResize() {
    const resizeCanvas = () => {
        const dpr = window.devicePixelRatio || 1;
        const rect = visualizerCanvas.parentElement.getBoundingClientRect();
        visualizerCanvas.width = rect.width * dpr;
        visualizerCanvas.height = rect.height * dpr;
        canvasCtx.scale(dpr, dpr);
    };
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
}

function drawVisualizer() {
    if (!audioElement.paused || (audioCtx && audioCtx.state === "running")) {
        requestAnimationFrame(drawVisualizer);
    } else {
        return;
    }

    const w = visualizerCanvas.width / (window.devicePixelRatio || 1);
    const h = visualizerCanvas.height / (window.devicePixelRatio || 1);

    analyser.getByteFrequencyData(freqData);

    canvasCtx.fillStyle = "rgba(15, 15, 15, 0.3)";
    canvasCtx.fillRect(0, 0, w, h);

    const barWidth = (w / bins) * 2;
    let xPos = 0;

    for (let i = 0; i < bins; i++) {
        const val = freqData[i];
        const barHeight = (Math.pow(val / 255, 1.2)) * h * 0.85;

        const grad = canvasCtx.createLinearGradient(0, h, 0, h - barHeight);
        grad.addColorStop(0, "rgba(50, 150, 250, 0.1)");
        grad.addColorStop(1, "#3b82f6");
        
        canvasCtx.fillStyle = grad;
        canvasCtx.fillRect(xPos, h - barHeight, barWidth - 1.5, barHeight);

        xPos += barWidth;
    }
}