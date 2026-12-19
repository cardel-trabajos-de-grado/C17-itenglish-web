// Reglas de la aplicación: cinco vidas, treinta segundos por pregunta y diez monedas por acierto.
import { TERMINOS } from "./vocabulario.js";
export const VIDAS = 5, SEGUNDOS = 30, MONEDAS = 10;
export const mezclar = (l, al = Math.random) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(al() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const delTema = (t) => TERMINOS.filter((x) => x.tema === t);

/** Arma las preguntas. Los distractores salen primero del mismo tema. */
export function preguntas(tema, opciones, al = Math.random) {
  return mezclar(delTema(tema), al).map((x) => ({ ...x, opciones: opciones ? mezclar([x, ...mezclar(delTema(tema).filter((y) => y !== x), al).slice(0, opciones - 1)].map((y) => y.palabra), al) : null }));
}
/** Compara sin mayúsculas, signos ni guiones. */
export const limpio = (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z ]+/g, " ").trim().replace(/\s+/g, " ");
export const iguales = (a, b) => limpio(a) === limpio(b);
/** El reconocimiento de voz suele separar las siglas y partir palabras: "h c i", "group ware". */
export const seOyeIgual = (a, b) => limpio(a).replaceAll(" ", "") === limpio(b).replaceAll(" ", "");

/** Partida con vidas. Quien las pierde todas no recibe monedas. */
export class Partida {
  constructor(lista) { Object.assign(this, { lista, i: 0, vidas: VIDAS, aciertos: 0, falladas: [] }); }
  get actual() { return this.lista[this.i]; }
  get perdida() { return this.vidas === 0; }
  get terminada() { return this.perdida || this.i >= this.lista.length; }
  get monedas() { return this.perdida ? 0 : this.aciertos * MONEDAS; }
  responder(bien) { if (bien) this.aciertos++; else { this.vidas--; this.falladas.push(this.actual); } }
  seguir() { this.i++; }
}

/** Ahorcado: se ven la primera y la última letra, y cada letra equivocada cuesta una vida. */
export class Ahorcado {
  constructor(termino) { this.termino = termino; this.vidas = VIDAS; const p = termino.palabra; this.letras = new Set([p[0], p.at(-1)]); this.malas = []; }
  get visible() { return [...this.termino.palabra].map((c) => (c === " " || this.letras.has(c) ? c : "_")); }
  get ganado() { return !this.visible.includes("_"); }
  get perdido() { return this.vidas === 0; }
  probar(c) {
    if (this.ganado || this.perdido || this.letras.has(c) || this.malas.includes(c)) return;
    if (this.termino.palabra.includes(c)) this.letras.add(c); else { this.malas.push(c); this.vidas--; }
  }
}
