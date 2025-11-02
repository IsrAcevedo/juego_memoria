// Elementos principales
const pantallaInicio = document.getElementById("pantalla-inicio");
const btnComenzar = document.getElementById("btnComenzar");
const nombreJugadorInput = document.getElementById("nombreJugador");
const gameContainer = document.getElementById("game-container");
const nombreDisplay = document.getElementById("nombreDisplay");

const tablero = document.getElementById("tablero");
const intentosEl = document.getElementById("intentos");
const tiempoEl = document.getElementById("tiempo");
const mensaje = document.getElementById("mensaje");
const tituloMensaje = document.getElementById("titulo-mensaje");
const finalIntentos = document.getElementById("final-intentos");
const reiniciarBtn = document.getElementById("reiniciar");
const startBtn = document.getElementById("startBtn");
const nivelSelect = document.getElementById("nivel");

// Sonidos
const sonidoAcierto = document.getElementById("sonidoAcierto");
const sonidoError = document.getElementById("sonidoError");
const sonidoVictoria = document.getElementById("sonidoVictoria");
const sonidoDerrota = document.getElementById("sonidoPerdedor");


// Variables del juego
let jugador = "";
let nivel, numFilas, numCols;
let cartas = [];
let primeraCarta = null;
let segundaCarta = null;
let intentos = 0;
let bloqueado = false;
let tiempoRestante = 0;
let temporizador = null;

// Emojis
const emojis = [
    "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻",
    "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵",
    "🐙", "🐠", "🦋", "🐞", "🐝", "🦄"
];


// Pantalla inicial
btnComenzar.addEventListener("click", () => {
    const nombre = nombreJugadorInput.value.trim();
    if (nombre === "") {
        alert("Por favor, ingresa tu nombre para jugar.");
        return;
    }
    jugador = nombre;
    nombreDisplay.textContent = jugador;
    pantallaInicio.classList.add("oculto");
    gameContainer.classList.remove("oculto");
});

// Eventos principales
startBtn.addEventListener("click", iniciarJuego);
reiniciarBtn.addEventListener("click", () => {
    mensaje.style.display = "none";
    iniciarJuego();
});

function iniciarJuego() {
    nivel = nivelSelect.value;
    if (nivel === "facil") {
        numFilas = 2; numCols = 4; tiempoRestante = 45;
    } else if (nivel === "intermedio") {
        numFilas = 3; numCols = 4; tiempoRestante = 75;
    } else {
        numFilas = 3; numCols = 6; tiempoRestante = 100;
    }

    generarCartas();
    renderizarTablero();
    intentos = 0;
    intentosEl.textContent = intentos;
    mensaje.style.display = "none";
    primeraCarta = null;
    segundaCarta = null;
    bloqueado = false;

    if (temporizador) clearInterval(temporizador);
    actualizarTiempo();
    temporizador = setInterval(() => {
        tiempoRestante--;
        actualizarTiempo();
        if (tiempoRestante <= 0) {
            clearInterval(temporizador);
            sonidoDerrota.play();
            mostrarMensaje("⏰ ¡Tiempo agotado!", `${jugador}, inténtalo de nuevo.`);
        }
    }, 1000);
}

function generarCartas() {
    const total = numFilas * numCols;
    const seleccion = emojis.slice(0, total / 2);
    const pares = [...seleccion, ...seleccion];
    cartas = pares.sort(() => Math.random() - 0.5);
}

function renderizarTablero() {
    tablero.innerHTML = "";
    tablero.style.gridTemplateColumns = `repeat(${numCols}, 100px)`;

    cartas.forEach((emoji) => {
        const carta = document.createElement("div");
        carta.classList.add("carta");
        carta.innerHTML = `
      <div class="carta-inner">
        <div class="carta-front">${emoji}</div>
        <div class="carta-back"></div>
      </div>
    `;
        carta.addEventListener("click", () => voltearCarta(carta, emoji));
        tablero.appendChild(carta);
    });
}

function voltearCarta(carta, emoji) {
    if (bloqueado || carta.classList.contains("volteada")) return;

    carta.classList.add("volteada");

    if (!primeraCarta) {
        primeraCarta = { carta, emoji };
    } else {
        segundaCarta = { carta, emoji };
        bloqueado = true;
        intentos++;
        intentosEl.textContent = intentos;

        if (primeraCarta.emoji === segundaCarta.emoji) {
            sonidoAcierto.play();
            primeraCarta = null;
            segundaCarta = null;
            bloqueado = false;
            verificarVictoria();
        } else {
            sonidoError.play();
            setTimeout(() => {
                primeraCarta.carta.classList.remove("volteada");
                segundaCarta.carta.classList.remove("volteada");
                primeraCarta = null;
                segundaCarta = null;
                bloqueado = false;
            }, 1000);
        }
    }
}

function verificarVictoria() {
    const todasVolteadas = [...document.querySelectorAll(".carta")]
        .every(c => c.classList.contains("volteada"));
    if (todasVolteadas) {
        clearInterval(temporizador);
        sonidoVictoria.play();
        mostrarMensaje("🎉 ¡Ganaste!", `${jugador}, lo lograste en ${intentos} intentos.`);
    }
}

function mostrarMensaje(titulo, texto) {
    tituloMensaje.textContent = titulo;
    finalIntentos.textContent = texto;
    mensaje.style.display = "block";
}

function actualizarTiempo() {
    const min = Math.floor(tiempoRestante / 60).toString().padStart(2, "0");
    const seg = (tiempoRestante % 60).toString().padStart(2, "0");
    tiempoEl.textContent = `${min}:${seg}`;
}
