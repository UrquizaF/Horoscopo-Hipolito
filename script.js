const signos = [
  "Aries",
  "Tauro",
  "Géminis",
  "Cáncer",
  "Leo",
  "Virgo",
  "Libra",
  "Escorpio",
  "Sagitario",
  "Capricornio",
  "Acuario",
  "Piscis"
];

const fechaActualEl = document.getElementById("fecha-actual");
const temaTituloEl = document.getElementById("tema-titulo");
const temaMetaEl = document.getElementById("tema-meta");
const gridSignosEl = document.getElementById("grid-signos");
const modalEl = document.getElementById("modal");
const modalOverlayEl = document.getElementById("modal-overlay");
const modalCerrarEl = document.getElementById("modal-cerrar");
const modalSignoEl = document.getElementById("modal-signo");
const modalTituloEl = document.getElementById("modal-titulo");
const modalResultadoEl = document.getElementById("modal-resultado");
const btnWhatsappEl = document.getElementById("btn-whatsapp");
const floatingHLayerEl = document.getElementById("floating-h-layer");

let temaDelDia = null;

function crearAnimacionLetrasH() {
  if (!floatingHLayerEl) {
    return;
  }

  const cantidad = 24;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < cantidad; i += 1) {
    const letra = document.createElement("span");
    const size = 1.2 + Math.random() * 2.8;
    const duration = 6 + Math.random() * 14;
    const delay = Math.random() * 12;
    const left = Math.random() * 100;
    const drift = -60 + Math.random() * 120;
    const spin = -22 + Math.random() * 44;
    const opacity = 0.08 + Math.random() * 0.13;

    letra.className = "floating-h";
    letra.textContent = "H";
    letra.style.left = `${left}%`;
    letra.style.fontSize = `${size}rem`;
    letra.style.animationDuration = `${duration}s`;
    letra.style.animationDelay = `${delay}s`;
    letra.style.opacity = opacity.toFixed(2);
    letra.style.setProperty("--drift-x", `${drift}px`);
    letra.style.setProperty("--spin", `${spin}deg`);
    fragment.appendChild(letra);
  }

  floatingHLayerEl.appendChild(fragment);
}

function formatearFecha(fecha) {
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(fecha);
}

function renderSignos() {
  gridSignosEl.innerHTML = "";

  signos.forEach((signo) => {
    const btn = document.createElement("button");
    btn.className = "sign-btn";
    btn.type = "button";
    btn.textContent = signo;
    btn.addEventListener("click", () => mostrarResultado(signo));
    gridSignosEl.appendChild(btn);
  });
}

function mostrarResultado(signo) {
  if (!temaDelDia || !temaDelDia.resultados) {
    return;
  }

  const resultado = temaDelDia.resultados[signo] || "Hoy el universo no respondió para este signo.";

  modalSignoEl.textContent = signo;
  modalTituloEl.textContent = temaDelDia.titulo;
  modalResultadoEl.textContent = resultado;
  modalEl.classList.remove("hidden");
}

function cerrarModal() {
  modalEl.classList.add("hidden");
}

function configurarWhatsapp() {
  const texto = `Mira tu tema astral del día: ${window.location.href}`;
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;

  btnWhatsappEl.addEventListener("click", () => {
    window.open(url, "_blank", "noopener,noreferrer");
  });
}

async function initApp() {
  try {
    const response = await fetch("./temas.json?v=" + new Date().getTime());
    const temas = await response.json();

    if (!Array.isArray(temas) || temas.length === 0) {
      throw new Error("No hay temas disponibles.");
    }

    const hoy = new Date();
    // Generamos el índice del tema de forma que hoy (2 de Junio de 2026) comience con el ID: 61,
    // y los días siguientes continúen rotando de forma circular.
    const hoySoloFecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const fechaReferencia = new Date(2026, 5, 2); // 2 de Junio de 2026 (el mes en JS es 0-indexed, por lo que 5 es Junio)
    const diffTiempo = hoySoloFecha.getTime() - fechaReferencia.getTime();
    const diffDias = Math.round(diffTiempo / (1000 * 60 * 60 * 24));

    const targetIndex = temas.findIndex(t => t.id === 61);
    const indiceBase = targetIndex !== -1 ? targetIndex : 0;
    const indiceTema = ((indiceBase + diffDias) % temas.length + temas.length) % temas.length;
    temaDelDia = temas[indiceTema];

    fechaActualEl.textContent = formatearFecha(hoy);
    temaTituloEl.textContent = temaDelDia.titulo;
    temaMetaEl.textContent = `Categoría: ${temaDelDia.categoria}`;

    renderSignos();
    configurarWhatsapp();
  } catch (error) {
    temaTituloEl.textContent = "No se pudo cargar el tema del día";
    temaMetaEl.textContent = "Verifica que temas.json esté disponible y bien formado.";
    console.error(error);
  }
}

modalCerrarEl.addEventListener("click", cerrarModal);
modalOverlayEl.addEventListener("click", cerrarModal);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalEl.classList.contains("hidden")) {
    cerrarModal();
  }
});

initApp();
crearAnimacionLetrasH();
