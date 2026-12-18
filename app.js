/**
 * ============================================================================
 * ROL: CLIENTE (Spawner de Zombies / Interfaz estilo Minecraft)
 * ============================================================================
 * El Cliente interactúa con el Prototipo Original invocando `clonar()`
 * sin acoplarse a la lógica pesada de inicialización del objeto.
 */

import { Enemigo, obtenerIdReferencia } from "./prototype.js";

// --- Estado de la aplicación ---
let esProfunda = true;
let zombieBase = crearPrototipoInicial();
let clones = [];
let temporizadorAlerta = null;

// --- Referencias al DOM ---
const prototypeCardEl = document.getElementById("prototype-card");
const clonesContainerEl = document.getElementById("clones-container");
const clonesCountEl = document.getElementById("clones-count");
const consoleLogEl = document.getElementById("console-log");
const sharedAlertEl = document.getElementById("shared-alert");
const activeModeHintEl = document.getElementById("active-mode-hint");

const btnModoProfunda = document.getElementById("btn-modo-profunda");
const btnModoSuperficial = document.getElementById("btn-modo-superficial");
const btnClonar = document.getElementById("btn-clonar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnLimpiarConsola = document.getElementById("btn-limpiar-consola");

function crearPrototipoInicial() {
  Enemigo.reiniciarContador();
  return new Enemigo({
    id: "PROTO-001",
    nombre: "Zombie",
    tipo: "Mob Hostil",
    vida: 20,
    ataque: 4,
    color: "#4E7B39",
    armas: ["Espada de Piedra", "Carne Podrida"],
  });
}

// Cara de Zombie de Minecraft proporcionada por el usuario
function crearZombieSvg() {
  return `<img src="zombie-face.png" alt="Zombie" class="zombie-face-img" />`;
}

// Ícono pixel art de corazón rojo
function crearCorazonSvg() {
  return `
    <svg width="16" height="16" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="1" y="1" width="2" height="1" fill="#FF3333" />
      <rect x="6" y="1" width="2" height="1" fill="#FF3333" />
      <rect x="0" y="2" width="4" height="2" fill="#FF3333" />
      <rect x="5" y="2" width="4" height="2" fill="#FF3333" />
      <rect x="4" y="3" width="1" height="1" fill="#FF3333" />
      <rect x="1" y="2" width="1" height="1" fill="#FFAAAA" />
      <rect x="1" y="4" width="7" height="1" fill="#CC0000" />
      <rect x="2" y="5" width="5" height="1" fill="#CC0000" />
      <rect x="3" y="6" width="3" height="1" fill="#AA0000" />
      <rect x="4" y="7" width="1" height="1" fill="#AA0000" />
    </svg>
  `;
}

// Ícono pixel art de espada
function crearEspadaSvg() {
  return `
    <svg width="16" height="16" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="6" y="0" width="2" height="2" fill="#D8D8D8" />
      <rect x="5" y="1" width="2" height="2" fill="#FFFFFF" />
      <rect x="4" y="2" width="2" height="2" fill="#D8D8D8" />
      <rect x="3" y="3" width="2" height="2" fill="#B0B0B0" />
      <rect x="1" y="4" width="1" height="1" fill="#6B4423" />
      <rect x="3" y="6" width="1" height="1" fill="#6B4423" />
      <rect x="2" y="5" width="1" height="1" fill="#8B5A2B" />
      <rect x="1" y="6" width="1" height="1" fill="#8B5A2B" />
      <rect x="0" y="7" width="1" height="1" fill="#4A2E14" />
    </svg>
  `;
}

// --- Chat del servidor (Consola en tiempo real) ---
function registrarLog(prefijo, mensaje, tipo = "info") {
  const ahora = new Date();
  const hora = ahora.toLocaleTimeString("es-ES", { hour12: false });

  const linea = document.createElement("div");
  linea.className = "log-line";

  const spanHora = document.createElement("span");
  spanHora.className = "log-time";
  spanHora.textContent = `[${hora}]`;

  const spanPrefijo = document.createElement("span");
  const clasePrefijo =
    prefijo === "Spawner"
      ? "log-prefix-spawner"
      : prefijo === "Memoria"
        ? "log-prefix-memoria"
        : "log-prefix-alerta";
  spanPrefijo.className = clasePrefijo;
  spanPrefijo.textContent = `[${prefijo}]`;

  const spanTexto = document.createElement("span");
  spanTexto.className = `log-${tipo}`;
  spanTexto.textContent = mensaje;

  linea.append(spanHora, spanPrefijo, spanTexto);
  consoleLogEl.appendChild(linea);
  consoleLogEl.scrollTop = consoleLogEl.scrollHeight;
}

// --- Renderizado del Prototipo Original ---
function renderPrototipo() {
  const refArmas = obtenerIdReferencia(zombieBase.armas);

  prototypeCardEl.innerHTML = `
    <div class="enemy-top">
      <div class="enemy-avatar">
        ${crearZombieSvg()}
      </div>
      <div class="enemy-meta">
        <div class="enemy-id">${zombieBase.id}</div>
        <div class="enemy-name">${zombieBase.nombre}</div>
        <div class="enemy-type">${zombieBase.tipo}</div>
      </div>
    </div>

    <div class="badge-row">
      <span class="badge badge-ref">Ref. armas: ${refArmas}</span>
    </div>

    <div class="stats-row">
      <div class="stat-box">
        <span class="stat-label">${crearCorazonSvg()} Vida</span>
        <span class="stat-value">${zombieBase.vida}</span>
      </div>
      <div class="stat-box">
        <span class="stat-label">${crearEspadaSvg()} Ataque</span>
        <span class="stat-value">${zombieBase.ataque}</span>
      </div>
    </div>

    <div class="weapons-section">
      <div class="weapons-header">
        Inventario / Equipamiento (${zombieBase.armas.length})
      </div>
      <div class="weapons-list">
        ${zombieBase.armas.map((arma) => `<span class="weapon-chip">${escaparHtml(arma)}</span>`).join("")}
      </div>
    </div>
  `;
}

// --- Renderizado de la Zona de Clones ---
function renderClones(resaltarReferenciasCompartidas = false) {
  clonesCountEl.textContent = `${clones.length} ${clones.length === 1 ? "clon" : "clones"}`;

  if (clones.length === 0) {
    clonesContainerEl.innerHTML = `
      <div id="empty-state" class="mc-slot-box empty-state">
        <p>El spawner está vacío.</p>
        <span>Pulsa <strong>Clonar Zombie (clonar())</strong> para generar un mob.</span>
      </div>
    `;
    return;
  }

  clonesContainerEl.innerHTML = "";

  clones.forEach((clon) => {
    const refArmas = obtenerIdReferencia(clon.armas);
    const comparteConBase = clon.armas === zombieBase.armas;

    const card = document.createElement("article");
    card.className = "mc-card clone-card";
    if (resaltarReferenciasCompartidas && comparteConBase) {
      card.classList.add("flash-shared");
    }

    const badgeModo = clon.esCopiaProfunda
      ? `<span class="badge badge-deep">Memoria independiente</span>`
      : `<span class="badge badge-shallow">Referencia compartida</span>`;

    card.innerHTML = `
      <div class="enemy-top">
        <div class="enemy-avatar">
          ${crearZombieSvg()}
        </div>
        <div class="enemy-meta">
          <div class="enemy-id">${clon.id}</div>
          <div class="enemy-name">${clon.nombre}</div>
          <div class="enemy-type">${clon.tipo}</div>
        </div>
      </div>

      <div class="badge-row">
        ${badgeModo}
        <span class="badge badge-ref">Ref. armas: ${refArmas}</span>
      </div>

      <div class="stats-row">
        <div class="stat-box">
          <span class="stat-label">${crearCorazonSvg()} Vida</span>
          <div class="hp-controls">
            <button type="button" class="btn-mini btn-hp-minus" title="Restar 2 de vida">-</button>
            <span class="stat-value">${clon.vida}</span>
            <button type="button" class="btn-mini btn-hp-plus" title="Sumar 2 de vida">+</button>
          </div>
        </div>
        <div class="stat-box">
          <span class="stat-label">${crearEspadaSvg()} Ataque</span>
          <span class="stat-value">${clon.ataque}</span>
        </div>
      </div>

      <div class="weapons-section">
        <div class="weapons-header">
          Inventario (${clon.armas.length})
        </div>
        <div class="weapons-list">
          ${clon.armas.map((arma) => `<span class="weapon-chip">${escaparHtml(arma)}</span>`).join("")}
        </div>
      </div>

      <div class="weapon-actions">
        <div class="quick-weapons">
          <button type="button" class="btn-weapon" data-arma="Casco de Diamante">+ Casco de Diamante</button>
          <button type="button" class="btn-weapon" data-arma="Espada de Hierro">+ Espada de Hierro</button>
          <button type="button" class="btn-weapon" data-arma="Escudo">+ Escudo</button>
        </div>
        <form class="custom-weapon-form">
          <input
            type="text"
            class="custom-weapon-input"
            placeholder="Otro ítem..."
            maxlength="24"
          />
          <button type="submit" class="btn-weapon">+ Equipar</button>
        </form>
      </div>
    `;

    card.querySelector(".btn-hp-minus").addEventListener("click", () => {
      modificarVida(clon, -2);
    });
    card.querySelector(".btn-hp-plus").addEventListener("click", () => {
      modificarVida(clon, 2);
    });

    card.querySelectorAll("[data-arma]").forEach((btn) => {
      btn.addEventListener("click", () => {
        agregarArmaAClon(clon, btn.dataset.arma);
      });
    });

    const form = card.querySelector(".custom-weapon-form");
    const input = card.querySelector(".custom-weapon-input");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nuevaArma = input.value.trim();
      if (!nuevaArma) return;
      agregarArmaAClon(clon, nuevaArma);
      input.value = "";
    });

    clonesContainerEl.appendChild(card);
  });
}

// --- Acciones del Cliente ---
function actualizarModo(nuevoModoProfunda) {
  esProfunda = nuevoModoProfunda;
  btnModoProfunda.classList.toggle("active", esProfunda);
  btnModoSuperficial.classList.toggle("active", !esProfunda);

  if (esProfunda) {
    activeModeHintEl.className = "mode-hint mode-hint-deep";
    activeModeHintEl.textContent = "Modo: Copia Profunda (inventario independiente)";
  } else {
    activeModeHintEl.className = "mode-hint mode-hint-shallow";
    activeModeHintEl.textContent = "Modo: Copia Superficial (inventario compartido)";
  }
}

function clonarPrototipo() {
  registrarLog(
    "Spawner",
    `cliente llamando a zombieBase.clonar(esProfunda=${esProfunda})... Mob generado sin constructor pesado.`,
    esProfunda ? "deep" : "warn"
  );

  const nuevoClon = zombieBase.clonar(esProfunda);
  clones.push(nuevoClon);

  const refClon = obtenerIdReferencia(nuevoClon.armas);
  const refBase = obtenerIdReferencia(zombieBase.armas);

  if (esProfunda) {
    registrarLog(
      "Memoria",
      `${nuevoClon.id} creado con Deep Copy. Nueva referencia de armas: ${refClon} (original: ${refBase}).`,
      "deep"
    );
  } else {
    registrarLog(
      "Memoria",
      `${nuevoClon.id} creado con Shallow Copy. ¡Comparte la misma referencia ${refClon} que el original!`,
      "warn"
    );
  }

  renderClones();
}

function modificarVida(clon, delta) {
  clon.vida = Math.max(0, clon.vida + delta);
  registrarLog(
    "Spawner",
    `${clon.id}.vida actualizada a ${clon.vida} (valor primitivo independiente).`,
    "info"
  );
  renderClones();
}

function agregarArmaAClon(clon, nombreArma) {
  clon.armas.push(nombreArma);

  if (clon.armas === zombieBase.armas) {
    registrarLog(
      "Alerta",
      `${clon.id}.armas.push("${nombreArma}") mutó la referencia compartida ${obtenerIdReferencia(clon.armas)}. ¡El Zombie original también recibió "${nombreArma}"!`,
      "alert"
    );
    mostrarAlertaReferenciaCompartida();
    renderPrototipo();
    renderClones(true);
  } else {
    registrarLog(
      "Memoria",
      `${clon.id}.armas.push("${nombreArma}") modificó solo a ${clon.id} (${obtenerIdReferencia(clon.armas)}). Original intacto.`,
      "deep"
    );
    renderClones(false);
  }
}

function mostrarAlertaReferenciaCompartida() {
  sharedAlertEl.classList.remove("hidden");
  prototypeCardEl.classList.remove("flash-shared");
  void prototypeCardEl.offsetWidth;
  prototypeCardEl.classList.add("flash-shared");

  if (temporizadorAlerta) {
    clearTimeout(temporizadorAlerta);
  }
  temporizadorAlerta = setTimeout(() => {
    prototypeCardEl.classList.remove("flash-shared");
  }, 950);
}

function reiniciarTodo() {
  zombieBase = crearPrototipoInicial();
  clones = [];
  sharedAlertEl.classList.add("hidden");
  prototypeCardEl.classList.remove("flash-shared");
  renderPrototipo();
  renderClones();
  registrarLog("Spawner", "Mundo reiniciado. Zombie Prototipo restaurado en memoria.", "info");
}

function escaparHtml(texto) {
  return texto
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// --- Inicialización ---
btnModoProfunda.addEventListener("click", () => actualizarModo(true));
btnModoSuperficial.addEventListener("click", () => actualizarModo(false));
btnClonar.addEventListener("click", clonarPrototipo);
btnReiniciar.addEventListener("click", reiniciarTodo);
btnLimpiarConsola.addEventListener("click", () => {
  consoleLogEl.innerHTML = "";
});

renderPrototipo();
renderClones();
registrarLog(
  "Memoria",
  `Zombie Original (${zombieBase.id}) cargado en memoria. Ref. armas: ${obtenerIdReferencia(zombieBase.armas)}.`,
  "info"
);
