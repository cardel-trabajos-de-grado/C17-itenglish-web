import test from "node:test";
import assert from "node:assert/strict";
import { TEMAS, TERMINOS } from "../sitio/vocabulario.js";
import { Ahorcado, Partida, delTema, iguales, preguntas, seOyeIgual } from "../sitio/juego.js";

test("están las 61 palabras en diez temas, con oración y definición", () => {
  assert.equal(TEMAS.length, 10);
  assert.equal(TERMINOS.length, 61);
  assert.equal(new Set(TERMINOS.map((t) => t.palabra)).size, 61);
  for (const t of TERMINOS) {
    assert.equal(t.oracion.split("___").length, 2, t.palabra);
    assert.match(t.palabra, /^[a-z ]+$/);
    assert.ok(/^[A-Z].*\.$/.test(t.definicion), t.palabra);
    assert.ok(!t.definicion.toLowerCase().includes(t.palabra), `la definición delata ${t.palabra}`);
    assert.ok(!t.oracion.toLowerCase().includes(t.palabra), `la oración delata ${t.palabra}`);
  }
});
test("cada pregunta trae la respuesta y opciones distintas", () => {
  for (let t = 0; t < 10; t++) for (const n of [2, 4]) for (const q of preguntas(t, n)) { assert.equal(new Set(q.opciones).size, n); assert.ok(q.opciones.includes(q.palabra)); }
  assert.equal(preguntas(9, 4).length, delTema(9).length);
});
test("las monedas se pierden al quedar sin vidas", () => {
  const p = new Partida(preguntas(0, 4));
  p.responder(true); p.seguir(); p.responder(false); p.seguir();
  assert.deepEqual([p.monedas, p.vidas, p.falladas.length], [10, 4, 1]);
  for (let i = 0; i < 4; i++) { p.responder(false); p.seguir(); }
  assert.ok(p.perdida && p.terminada);
  assert.equal(p.monedas, 0);
});
test("el ahorcado muestra los extremos y cuenta los fallos una vez", () => {
  const a = new Ahorcado({ palabra: "end user" });
  assert.equal(a.visible.join(""), "e__ __er");
  a.probar("z"); a.probar("z"); a.probar("e");
  assert.equal(a.vidas, 4);
  for (const c of "ndus") a.probar(c);
  assert.ok(a.ganado && !a.perdido);
  const b = new Ahorcado({ palabra: "test" });
  for (const c of "zxqwk") b.probar(c);
  assert.ok(b.perdido && !b.ganado);
});
test("compara lo escrito y lo dicho", () => {
  assert.ok(iguales(" Customer-Driven ", "customer driven") && !iguales("custom driven", "customer driven"));
  assert.ok(seOyeIgual("H C I", "hci") && seOyeIgual("Group ware", "groupware") && !seOyeIgual("compile", "compiler"));
});
