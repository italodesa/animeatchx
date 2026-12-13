import { getRandomAnime } from "./api.js";

// ---------- Configurações ----------
const QUEUE_SIZE = 4;          // quantos animes ficam pré-carregados
const SWIPE_THRESHOLD = 110;   // distância (px) para considerar um swipe
const STORAGE_KEY = "animatch:favoritos";

// ---------- Elementos ----------
const deck = document.getElementById("deck");
const statusBox = document.getElementById("status");
const statusText = document.getElementById("statusText");
const retryBtn = document.getElementById("retryBtn");
const likeBtn = document.getElementById("likeBtn");
const nopeBtn = document.getElementById("nopeBtn");
const favoritesBtn = document.getElementById("favoritesBtn");
const favCount = document.getElementById("favCount");
const favDialog = document.getElementById("favDialog");
const favList = document.getElementById("favList");
const favEmpty = document.getElementById("favEmpty");
const closeFav = document.getElementById("closeFav");

// ---------- Estado ----------
const queue = [];          // animes prontos para virar card
const seen = new Set();    // ids já buscados (evita repetir)
let loading = false;
let busy = false;          // true enquanto um card está saindo
let favorites = loadFavorites();

// ---------- Utilidades ----------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getTitle(anime) {
  return anime.title?.english || anime.title?.romaji || "Sem título";
}

function cleanDescription(html) {
  if (!html) return "Sem sinopse disponível.";
  const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, " "), "text/html");
  return doc.body.textContent.trim() || "Sem sinopse disponível.";
}

function formatScore(score) {
  return score ? (score / 10).toFixed(1) : "—";
}

function formatEpisodes(episodes) {
  return episodes ? `${episodes} eps` : "eps ?";
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// ---------- Favoritos ----------
function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    /* localStorage indisponível: segue só em memória */
  }
}

function addFavorite(anime) {
  if (favorites.some((fav) => fav.id === anime.id)) return;
  favorites.push({
    id: anime.id,
    title: getTitle(anime),
    cover: anime.coverImage.large,
    score: formatScore(anime.averageScore),
  });
  saveFavorites();
  renderFavorites();
}

function removeFavorite(id) {
  favorites = favorites.filter((fav) => fav.id !== id);
  saveFavorites();
  renderFavorites();
}

function renderFavorites() {
  favCount.textContent = favorites.length;
  favList.replaceChildren();
  favEmpty.hidden = favorites.length > 0;

  for (const fav of [...favorites].reverse()) {
    const item = el("li", "fav-item");

    const img = el("img");
    img.src = fav.cover;
    img.alt = "";

    const info = el("div");
    info.append(el("strong", "", fav.title), el("span", "", `Nota ${fav.score}`));

    const remove = el("button", "fav-remove", "Remover");
    remove.type = "button";
    remove.addEventListener("click", () => removeFavorite(fav.id));

    item.append(img, info, remove);
    favList.append(item);
  }
}

favoritesBtn.addEventListener("click", () => favDialog.showModal());
closeFav.addEventListener("click", () => favDialog.close());
favDialog.addEventListener("click", (e) => {
  if (e.target === favDialog) favDialog.close(); // clique no fundo fecha
});

// ---------- Busca / fila ----------
function showStatus(message, canRetry = false) {
  statusText.textContent = message;
  retryBtn.hidden = !canRetry;
  statusBox.hidden = false;
}

function hideStatus() {
  statusBox.hidden = true;
}

async function fillQueue() {
  if (loading) return;
  loading = true;

  let attempts = 0;
  while (queue.length < QUEUE_SIZE && attempts < 12) {
    attempts++;
    const anime = await getRandomAnime();

    if (!anime || seen.has(anime.id) || !anime.coverImage?.large) continue;

    seen.add(anime.id);
    new Image().src = anime.coverImage.large; // pré-carrega a capa
    queue.push(anime);
    ensureCards();
  }

  loading = false;

  if (deck.children.length === 0) {
    showStatus("Não foi possível carregar os animes. Verifique sua conexão.", true);
  }
}

retryBtn.addEventListener("click", () => {
  showStatus("Buscando animes...");
  fillQueue();
});

// ---------- Cards ----------
function createCard(anime) {
  const card = el("article", "card");
  card._anime = anime;

  const img = el("img", "card-img");
  img.src = anime.coverImage.large;
  img.alt = `Capa de ${getTitle(anime)}`;
  img.draggable = false;

  const stampLike = el("span", "stamp like", "CURTI");
  const stampNope = el("span", "stamp nope", "PASSO");

  const info = el("div", "card-info");
  const meta = el("div", "card-meta");
  meta.append(el("span", "score", `★ ${formatScore(anime.averageScore)}`), el("span", "", formatEpisodes(anime.episodes)));

  const genres = el("ul", "genres");
  for (const genre of (anime.genres ?? []).slice(0, 4)) {
    genres.append(el("li", "", genre));
  }

  info.append(el("h2", "card-title", getTitle(anime)), meta, genres, el("p", "card-desc", cleanDescription(anime.description)));

  card.append(img, stampLike, stampNope, info);
  attachDrag(card);
  return card;
}

function topCard() {
  return deck.lastElementChild;
}

function updateCardRoles() {
  const top = topCard();
  for (const card of deck.children) {
    card.classList.toggle("is-next", card !== top);
  }
}

// Mantém até 2 cards no deck: o de cima (interativo) e o próximo (atrás)
function ensureCards() {
  while (deck.children.length < 2 && queue.length > 0) {
    deck.prepend(createCard(queue.shift()));
  }
  if (deck.children.length > 0) hideStatus();
  updateCardRoles();
}

// ---------- Arrastar (mouse e toque) ----------
function applyDrag(card, dx, dy) {
  card.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 18}deg)`;
  card.style.setProperty("--like-o", clamp(dx / SWIPE_THRESHOLD, 0, 1));
  card.style.setProperty("--nope-o", clamp(-dx / SWIPE_THRESHOLD, 0, 1));
}

function resetCard(card) {
  card.style.transform = "";
  card.style.setProperty("--like-o", 0);
  card.style.setProperty("--nope-o", 0);
}

function attachDrag(card) {
  let startX = 0;
  let startY = 0;
  let dx = 0;
  let dragging = false;

  card.addEventListener("pointerdown", (e) => {
    if (card !== topCard() || busy) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    card.setPointerCapture(e.pointerId);
    card.classList.add("dragging");
  });

  card.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    applyDrag(card, dx, e.clientY - startY);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    card.classList.remove("dragging");

    if (Math.abs(dx) > SWIPE_THRESHOLD) {
      swipe(dx > 0 ? "like" : "nope");
    } else {
      resetCard(card);
    }
    dx = 0;
  };

  card.addEventListener("pointerup", endDrag);
  card.addEventListener("pointercancel", endDrag);
}

// ---------- Swipe ----------
function swipe(direction) {
  const card = topCard();
  if (!card || busy) return;
  busy = true;

  const isLike = direction === "like";
  if (isLike) addFavorite(card._anime);

  card.classList.add("leaving");
  card.style.setProperty("--like-o", isLike ? 1 : 0);
  card.style.setProperty("--nope-o", isLike ? 0 : 1);

  const side = isLike ? 1 : -1;
  card.style.transform = `translate(${side * window.innerWidth}px, -40px) rotate(${side * 28}deg)`;
  card.style.opacity = "0";

  setTimeout(() => {
    card.remove();
    busy = false;
    ensureCards();
    fillQueue();

    if (deck.children.length === 0 && queue.length === 0) {
      showStatus("Buscando mais animes...");
    }
  }, 320);
}

// ---------- Botões e teclado ----------
likeBtn.addEventListener("click", () => swipe("like"));
nopeBtn.addEventListener("click", () => swipe("nope"));

document.addEventListener("keydown", (e) => {
  if (favDialog.open) return;
  if (e.key === "ArrowRight") swipe("like");
  if (e.key === "ArrowLeft") swipe("nope");
});

// ---------- Início ----------
renderFavorites();
showStatus("Buscando animes...");
fillQueue();