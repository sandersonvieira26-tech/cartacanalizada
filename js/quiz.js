/* ================== MINI QUIZ → CHAT PROSA ================== */
const CONFIG = window.QUIZ_CONFIG;
const IMG = "images/";
const NAME = CONFIG.readerName;

/* Perguntas modeladas a partir do fluxo do Prosa:
   o chat pede nome, nascimento, nome da pessoa, situação e e-mail.
   O quiz NÃO repete isso — ele aquece a pessoa emocionalmente,
   apresenta a Fernandez e entrega a conversa já "aberta". */
const STEPS = [
  {
    id: "home",
    image: "carta.webp",
    title:
      "Em 10 minutos, você para de checar o celular atrás dele e recebe uma carta escrita com tudo que ele sente e não tem coragem de te dizer.",
    subtitleHTML: `<span class="hl-yellow">Responda 4 perguntas rápidas e descubra o que o silêncio dele significa 💌</span>`,
    options: [
      { label: "Sim, quero saber o que ele sente ♠", value: "start", variant: "primary", center: true },
    ],
  },
  {
    id: "q1",
    image: "cartas.webp",
    title: "Me conta com sinceridade: como está a situação entre vocês hoje?",
    required: true,
    options: [
      { label: "💔 Nos afastamos, mas não consigo esquecer", value: "afastados" },
      { label: "🌫️ Estamos juntos, mas sinto essa pessoa distante", value: "juntos_distante" },
      { label: "🔄 Vai e volta… nunca sei o que esperar", value: "vai_volta" },
      { label: "🤫 Ainda não aconteceu, é um sentimento guardado", value: "nao_declarado" },
    ],
  },
  {
    id: "q2",
    title: "Há quanto tempo essa pessoa não sai dos seus pensamentos?",
    subtitleHTML: "Quanto mais tempo, mais forte é a ligação energética entre vocês.",
    required: true,
    options: [
      { label: "🌙 Há poucas semanas", value: "semanas" },
      { label: "🌗 Há alguns meses", value: "meses" },
      { label: "🌕 Há mais de um ano…", value: "anos" },
      { label: "✨ Sinto que desde sempre", value: "sempre" },
    ],
  },
  {
    id: "q3",
    title:
      "Se essa pessoa pudesse te dizer uma coisa agora, o que o seu coração mais precisa ouvir?",
    required: true,
    options: [
      { label: "💗 Se ainda sente algo por mim", value: "sente", reveal: "se ainda existe sentimento por você" },
      { label: "🔁 Se vai voltar ou me procurar", value: "volta", reveal: "se essa pessoa vai te procurar" },
      { label: "💭 O que realmente pensa de mim", value: "pensa", reveal: "o que essa pessoa realmente pensa de você" },
      { label: "🙈 Se existe outra pessoa", value: "outra", reveal: "se existe outra pessoa nesse caminho" },
    ],
  },
  {
    id: "intro",
    image: "fernandez-v2.webp",
    title: `Eu sou a ${NAME}, taróloga e canalizadora. Através do baralho cigano eu canalizo as palavras que essa pessoa guarda e nunca teve coragem de te dizer.`,
    subtitleHTML: () =>
      `Já sinto uma energia forte vindo de você… e as cartas vão revelar <b>${revealText()}</b>.`,
    options: [{ label: "Continuar ✨", value: "ok", center: true }],
  },
  {
    id: "q4",
    image: "cartas.webp",
    title:
      "Você está pronta para receber uma carta com tudo o que essa pessoa pensa e sente por você?",
    required: true,
    options: [
      { label: "🔥 Sim, estou pronta", value: "pronta", variant: "primary" },
      { label: "Dá um friozinho na barriga… mas eu quero", value: "frio" },
    ],
  },
  {
    id: "loading",
    loading: true,
    title: "Conectando com a energia de vocês…",
  },
  {
    id: "cta",
    cta: true,
    title: `A ${NAME} acabou de abrir a sua conversa 💬`,
    subtitleHTML: "Entra rapidinho para ela começar a canalizar a sua carta.",
    options: [
      { label: `FALAR COM A ${NAME.toUpperCase()} AGORA ♠`, value: "finish", variant: "primary", center: true },
    ],
  },
];

const state = { step: 0, answers: {} };
const screen = document.getElementById("screen");
const pg = document.getElementById("pg");
let busy = false;

/* ---------- utilidades ---------- */
function revealText() {
  const opt = STEPS.find((s) => s.id === "q3").options.find((o) => o.value === state.answers.q3);
  return opt ? opt.reveal : "o que essa pessoa sente por você";
}

function pixel(...args) {
  try {
    if (typeof window.fbq === "function") window.fbq(...args);
  } catch (_) {}
}

// Repassa UTMs / fbclid / qualquer parâmetro da URL do quiz para o chat
function withParams(baseUrl) {
  const target = new URL(baseUrl);
  new URLSearchParams(location.search).forEach((v, k) => {
    if (v && !target.searchParams.has(k)) target.searchParams.set(k, v);
  });
  return target.toString();
}

function preload(file) {
  if (!file) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = IMG + file;
  });
}

/* ---------- botão voltar do navegador → chat ---------- */
(function setupBackRedirect() {
  if (!CONFIG.backRedirectUrl) return;
  try {
    history.pushState({ quizBack: true }, "", location.href);
  } catch (_) {}
  window.addEventListener("popstate", () => {
    location.replace(withParams(CONFIG.backRedirectUrl));
  });
})();

/* ---------- render ---------- */
function render() {
  const s = STEPS[state.step];
  screen.dataset.step = s.id;
  pg.style.width = Math.round(((state.step + 1) / STEPS.length) * 100) + "%";

  let html = `<h1>${s.title}</h1>`;
  const sub = typeof s.subtitleHTML === "function" ? s.subtitleHTML() : s.subtitleHTML;
  if (sub) html += `<div class="sub">${sub}</div>`;

  if (s.loading) {
    html += `
      <div class="loading">
        <div class="orb"><span>🔮</span></div>
        <ul class="loading-steps">
          <li>Embaralhando as cartas ciganas…</li>
          <li>Lendo a ligação entre vocês…</li>
          <li>Preparando o canal da sua carta…</li>
        </ul>
      </div>`;
  } else if (s.cta) {
    html += `
      <div class="notif">
        <img src="${IMG}fernandez-avatar-v2.webp" width="56" height="56" alt="${NAME}">
        <div class="notif-body">
          <div class="notif-head"><b>${NAME} 📿</b><span class="online">online</span></div>
          <div class="notif-msg">Oii, abri a nossa conversa aqui… entra que eu já vou começar a canalizar a mensagem daquela pessoa pra você 💌</div>
        </div>
      </div>`;
  } else if (s.image) {
    html += `<div class="media"><img src="${IMG}${s.image}" alt="" decoding="async"></div>`;
  }

  if (s.options) {
    html +=
      `<div class="options">` +
      s.options
        .map(
          (o, i) =>
            `<button class="btn${o.center ? " center" : ""}"${o.variant ? ` data-variant="${o.variant}"` : ""} data-idx="${i}">${o.label}</button>`,
        )
        .join("") +
      `</div>`;
  }

  if (state.step > 0 && !s.cta && !s.loading && s.id !== "home") {
    html += `<div class="footer-actions"><button class="ghost" id="quizBack">Voltar um pouquinho</button></div>`;
  }

  screen.innerHTML = html;
  screen.classList.remove("is-entering");
  void screen.offsetWidth;
  screen.classList.add("is-entering");

  // pré-carrega a imagem da próxima etapa
  const next = STEPS[state.step + 1];
  if (next?.image) preload(next.image);
  if (next?.cta) preload("fernandez-avatar-v2.webp");

  screen.querySelectorAll("button[data-idx]").forEach((b) =>
    b.addEventListener("click", () => select(+b.dataset.idx)),
  );

  const back = document.getElementById("quizBack");
  if (back)
    back.addEventListener("click", () => {
      if (busy) return;
      state.step--;
      render();
    });

  if (s.loading) runLoading();
}

function runLoading() {
  const items = screen.querySelectorAll(".loading-steps li");
  items.forEach((li, i) => setTimeout(() => li.classList.add("done"), 700 + i * 800));
  setTimeout(() => go(state.step + 1), 700 + items.length * 800 + 400);
}

async function go(index) {
  busy = true;
  await preload(STEPS[index]?.image);
  state.step = index;
  render();
  busy = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function select(i) {
  if (busy) return;
  const s = STEPS[state.step];
  const o = s.options[i];
  if (s.required) state.answers[s.id] = o.value;

  if (s.id === "home") pixel("track", "ViewContent", { content_name: "quiz_carta_canalizada" });
  pixel("trackCustom", "QuizStep", { step: s.id, answer: o.value });

  if (s.cta) {
    busy = true;
    pixel("track", "Contact");
    try {
      sessionStorage.setItem("quiz_answers", JSON.stringify(state.answers));
    } catch (_) {}
    setTimeout(() => (location.href = withParams(CONFIG.chatUrl)), 150);
    return;
  }

  screen.querySelectorAll("button[data-idx]").forEach((b) => (b.disabled = true));
  go(state.step + 1);
}

render();
STEPS.forEach((s) => s.image && preload(s.image));
