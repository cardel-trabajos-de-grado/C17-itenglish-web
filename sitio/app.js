import { $, boton, crear, enfocar, vistas } from "./comun.js";
import { TEMAS, TERMINOS } from "./vocabulario.js";
import { Ahorcado, Partida, SEGUNDOS, VIDAS, delTema, iguales, mezclar, preguntas, seOyeIgual } from "./juego.js";

// ------------------------------------------------------------ Monedas
const CLAVE = "itenglish";
let guardado = { monedas: 0, mejores: {} };
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (Number.isFinite(g?.monedas) && g.mejores) guardado = g; } catch { /* sin datos guardados */ }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch { /* el navegador no deja guardar */ } $("monedas").textContent = `${guardado.monedas} coins`; }

// ------------------------------------------------------------ Voz
const voces = () => window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith("en")) ?? [];
function decir(texto, lento) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto); u.lang = "en-US"; u.rate = lento ? 0.6 : 0.95;
  const v = voces(); if (v.length) u.voice = v.find((x) => x.lang === "en-US") ?? v[0];
  speechSynthesis.speak(u);
}
const pronunciable = (p) => (p === "hci" ? "H C I" : p === "bios" ? "BIOS" : p);
const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
const corazones = (n) => { const c = crear("span", { className: "vidas" }, "♥".repeat(n), crear("span", { className: "gastadas" }, "♥".repeat(VIDAS - n))); c.setAttribute("role", "img"); c.setAttribute("aria-label", `${n} of ${VIDAS} lives`); return c; };

// ------------------------------------------------------------ Temas y actividades
let tema = 0, partida = null, reloj = null, limpiar = null;
$("tema").append(...TEMAS.map(([n], i) => crear("option", { value: i }, `${i + 1}. ${n}`)));
const ACTIVIDADES = {
  vocabulary: ["Vocabulary", "Read and listen to the words of this topic."],
  practice: ["Practice", "Choose between two words. Reading.", 2],
  quiz: ["Quiz", `Four options and ${SEGUNDOS} seconds for each question.`, 4],
  listening: ["Listening", "Listen to a sentence and choose the missing word.", 4],
  writing: ["Writing", "Write the word that completes the sentence.", 0],
  speaking: ["Speaking", "Listen to a word and say it.", 0],
};
$("actividades").append(...Object.entries(ACTIVIDADES).map(([id, [nombre, texto]]) => crear("button", { type: "button", className: "actividad", dataset: { id }, onclick: () => abrir(id) }, crear("strong", {}, nombre), crear("span", {}, texto), crear("span", { className: "suave", dataset: { mejor: id } }))));
function pintarMejores() { for (const e of document.querySelectorAll("[data-mejor]")) { const m = guardado.mejores[`${e.dataset.mejor}${tema}`]; e.textContent = m === undefined ? "" : `Best: ${m} of ${delTema(tema).length}`; } }
$("tema").onchange = () => { tema = +$("tema").value; menu(); };
function parar() { clearInterval(reloj); window.speechSynthesis?.cancel(); limpiar?.(); limpiar = null; }
function menu() { parar(); partida = null; $("menu").hidden = false; $("panel").hidden = true; pintarMejores(); }
function poner(...hijos) { $("menu").hidden = true; $("panel").hidden = false; $("panel").replaceChildren(...hijos); }
const volver = () => boton("Back to activities", () => { menu(); $("tema").focus(); });

function abrir(id) {
  parar();
  if (id === "vocabulary") {
    const h = crear("h3", {}, TEMAS[tema][0]);
    poner(h, ...delTema(tema).map((t) => crear("div", { className: "termino" }, crear("div", {}, crear("strong", {}, t.palabra), crear("p", {}, t.definicion), crear("p", { className: "suave" }, t.oracion.replace("___", t.palabra))), oir(t.palabra))), volver());
    return enfocar(h);
  }
  partida = new Partida(preguntas(tema, ACTIVIDADES[id][2])); partida.id = id;
  preguntar();
}
const oir = (palabra) => { const b = boton("Listen", () => decir(pronunciable(palabra))); b.setAttribute("aria-label", `Listen to ${palabra}`); return b; };

function preguntar() {
  clearInterval(reloj); limpiar?.(); limpiar = null;
  if (partida.terminada) return resultado();
  const q = partida.actual, id = partida.id, aviso = crear("p", { className: "aviso" }), tiempo = crear("span"), pie = crear("div", { className: "fila" });
  aviso.setAttribute("role", "status");
  const enunciado = crear("h3", {}), zona = crear("div", { className: "opciones" });
  let resuelta = false;
  const cerrar = (bien, texto) => {
    if (resuelta) return;
    resuelta = true; clearInterval(reloj); partida.responder(bien);
    for (const b of zona.querySelectorAll("button,input")) { b.disabled = true; if (b.dataset.p === q.palabra) b.classList.add("bien"); }
    aviso.replaceChildren(crear("strong", { className: bien ? "si" : "no" }, bien ? "Correct. " : `${texto ?? "Not this time."} `), bien && id !== "listening" ? q.definicion : `The word is "${q.palabra}". ${q.definicion}`);
    marcador.replaceChildren(...cabeza());
    partida.seguir();
    const s = boton(partida.terminada ? "See the result" : "Next", preguntar, "principal"); pie.replaceChildren(s); s.focus();
  };
  const cabeza = () => [crear("span", {}, `${ACTIVIDADES[id][0]}: ${Math.min(partida.i + 1, partida.lista.length)} of ${partida.lista.length}`), corazones(partida.vidas), tiempo];
  const marcador = crear("div", { className: "fila marcador" }, ...cabeza());
  const hueco = q.oracion.replace("___", "______");
  if (q.opciones) {
    if (id === "listening") {
      // La oración se lee completa; en pantalla falta la palabra.
      enunciado.textContent = hueco;
      const frase = q.oracion.replace("___", pronunciable(q.palabra));
      zona.append(crear("div", { className: "fila ancho-total" }, boton("Play the sentence", () => decir(frase), "principal"), boton("Play slowly", () => decir(frase, true))));
    } else enunciado.textContent = id === "quiz" ? q.definicion : hueco;
    zona.append(...q.opciones.map((p) => crear("button", { type: "button", dataset: { p }, onclick: (e) => { if (p !== q.palabra) e.currentTarget.classList.add("mal"); cerrar(p === q.palabra); } }, p)));
  }
  if (id === "quiz") {
    const fin = Date.now() + SEGUNDOS * 1000, pintar = () => { const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); tiempo.textContent = `${s} s`; if (!s) cerrar(false, "Time is up."); };
    pintar(); reloj = setInterval(pintar, 250);
  }
  if (id === "writing") {
    enunciado.textContent = hueco;
    const campo = crear("input", { autocomplete: "off", spellcheck: false, required: true }); campo.setAttribute("aria-label", "Missing word"); campo.setAttribute("autocapitalize", "none");
    zona.append(crear("form", { className: "fila ancho-total", onsubmit: (e) => { e.preventDefault(); cerrar(iguales(campo.value, q.palabra)); } }, campo, crear("button", { className: "principal" }, "Check")), crear("p", { className: "suave ancho-total" }, `Hint: it starts with "${q.palabra[0]}" and has ${q.palabra.replaceAll(" ", "").length} letters${q.palabra.includes(" ") ? `, in ${q.palabra.split(" ").length} words` : ""}. ${q.definicion}`));
  }
  if (id === "speaking") hablar(q, enunciado, zona, aviso, cerrar);
  poner(marcador, enunciado, zona, aviso, pie, volver());
  (zona.querySelector("input") ?? (enunciado.tabIndex = -1, enunciado)).focus();
}

function hablar(q, enunciado, zona, aviso, cerrar) {
  enunciado.textContent = q.palabra;
  zona.append(boton("Listen", () => decir(pronunciable(q.palabra))), boton("Listen slowly", () => decir(pronunciable(q.palabra), true)));
  const solo = () => zona.append(boton("I said it well", () => cerrar(true)), boton("I need more practice", () => cerrar(false, "Keep practicing.")));
  if (!Reconocedor) { aviso.textContent = "This browser cannot recognize speech. Say the word aloud and judge it yourself."; return solo(); }
  const r = new Reconocedor(); r.lang = "en-US"; r.maxAlternatives = 5;
  limpiar = () => { r.onresult = r.onerror = r.onend = null; r.abort(); };
  let intentos = 0;
  const b = boton("Speak", () => { window.speechSynthesis?.cancel(); try { r.start(); b.disabled = true; b.textContent = "Listening…"; } catch { /* ya estaba escuchando */ } }, "principal");
  r.onend = () => { if (b.classList.contains("bien")) return; b.disabled = false; b.textContent = "Speak"; };
  r.onerror = (e) => { if (["not-allowed", "service-not-allowed", "network", "audio-capture", "language-not-supported"].includes(e.error)) { b.remove(); aviso.textContent = "The microphone or the speech service is not available. Say the word aloud and judge it yourself."; solo(); } else aviso.textContent = "I did not hear anything. Try again."; };
  r.onresult = (e) => {
    const dichas = [...e.results[0]].map((x) => x.transcript);
    if (dichas.some((d) => seOyeIgual(d, q.palabra))) return cerrar(true);
    if (++intentos === 3) return cerrar(false, `I heard "${dichas[0]}".`);
    aviso.textContent = `I heard "${dichas[0]}". Attempts left: ${3 - intentos}.`;
  };
  zona.append(b);
  zona.append(crear("p", { className: "suave ancho-total" }, "The browser may send your voice to its speech service. This page does not store it."));
}

function resultado() {
  parar();
  const p = partida, k = `${p.id}${tema}`, h = crear("h3", {}, p.perdida ? "You are out of lives" : `${p.aciertos} of ${p.lista.length} correct`);
  if (!p.perdida) { guardado.monedas += p.monedas; guardado.mejores[k] = Math.max(guardado.mejores[k] ?? 0, p.aciertos); guardar(); }
  poner(h, crear("p", {}, p.perdida ? "This round gives no coins. Review the words and try again." : `You won ${p.monedas} coins.`),
    ...(p.falladas.length ? [crear("p", {}, crear("strong", {}, "Words to review:")), crear("ul", {}, ...p.falladas.map((t) => crear("li", {}, crear("strong", {}, t.palabra), `: ${t.definicion}`)))] : []),
    crear("div", { className: "fila" }, boton("Play again", () => abrir(p.id), "principal"), volver()));
  partida = null; enfocar(h);
}

// ------------------------------------------------------------ Ahorcado
let bolsa = [], juego;
const PARTES = ['<circle cx="130" cy="58" r="16"/>', '<path d="M130 74v46"/>', '<path d="M130 86l-22 18M130 86l22 18"/>', '<path d="M130 120l-18 30"/>', '<path d="M130 120l18 30"/>'];
function nuevoAhorcado() { if (!bolsa.length) bolsa = mezclar(TERMINOS); juego = new Ahorcado(bolsa.pop()); pintarAhorcado(); }
function pintarAhorcado() {
  const j = juego, fin = j.ganado || j.perdido;
  const dibujo = crear("div", { className: "horca", innerHTML: `<svg viewBox="0 0 200 180" aria-hidden="true"><path d="M20 170h110M45 170V18h85v24"/>${PARTES.slice(0, VIDAS - j.vidas).join("")}</svg>` });
  const palabra = crear("p", { className: "palabra" }, ...j.visible.join("").split(" ").map((w) => crear("span", {}, [...w].join(" ")))); palabra.setAttribute("aria-label", j.visible.map((c) => (c === "_" ? "blank" : c === " " ? "space" : c)).join(", ")); palabra.setAttribute("role", "img");
  const estado = crear("p", {}, fin ? crear("strong", { className: j.ganado ? "si" : "no" }, j.ganado ? "You have done it!" : `You are out of lives. The word is "${j.termino.palabra}".`) : `Wrong letters: ${j.malas.join(", ") || "none"}`); estado.setAttribute("role", "status");
  const teclas = crear("div", { className: "teclas" }, ...[..."abcdefghijklmnopqrstuvwxyz"].map((c) => { const b = boton(c, () => { j.probar(c); pintarAhorcado(); (document.querySelector(`[data-c="${c}"]`) ?? $("otra"))?.focus(); }); b.dataset.c = c; const usada = j.letras.has(c) || j.malas.includes(c); if (usada) { b.setAttribute("aria-disabled", "true"); b.classList.add(j.malas.includes(c) ? "mal" : "bien"); } b.disabled = fin; return b; }));
  const otra = boton(fin ? "Next word" : "Skip this word", nuevoAhorcado, fin ? "principal" : ""); otra.id = "otra";
  $("juego").replaceChildren(crear("div", { className: "dos" }, dibujo, crear("div", {}, corazones(j.vidas), palabra, crear("p", {}, `Meaning: ${j.termino.definicion}`), estado)), teclas, otra);
  if (fin) otra.focus();
}
document.addEventListener("keydown", (e) => { if ($("hangman").hidden || e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key) || juego.ganado || juego.perdido) return; juego.probar(e.key.toLowerCase()); pintarAhorcado(); });

$("borrar").onclick = () => { guardado = { monedas: 0, mejores: {} }; guardar(); pintarMejores(); $("borrado").textContent = "Progress deleted."; };
guardar();
nuevoAhorcado();
vistas({ topics: menu, hangman: parar });
