import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, interpretarTexto, ErroEstatistica } from "../src/estatistica.ts";

test("média, mediana e moda de conjunto simples", () => {
  const a = analisar([4, 7, 7, 9]);
  assert.equal(a.quantidade, 4);
  assert.equal(a.soma, 27);
  assert.equal(a.media, 6.75);
  assert.equal(a.mediana, 7);
  assert.deepEqual(a.modas, [7]);
  assert.equal(a.minimo, 4);
  assert.equal(a.maximo, 9);
  assert.equal(a.amplitude, 5);
});

test("mediana com quantidade ímpar é o valor do meio", () => {
  assert.equal(analisar([10, 1, 5]).mediana, 5);
});

test("quartis e IQR por interpolação linear", () => {
  const a = analisar([1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(a.q1, 2.75);
  assert.equal(a.q3, 6.25);
  assert.equal(a.iqr, 3.5);
});

test("outlier de Tukey é detectado e média sem ele cai", () => {
  const a = analisar([3.2, 3.8, 4.1, 4.1, 4.5, 4.9, 5.2, 5.6, 6.0, 6.8, 7.5, 42.0]);
  assert.deepEqual(a.outliers, [42]);
  assert.ok(a.media > 8);
  assert.ok((a.mediaSemOutliers ?? 99) < 5.2);
  assert.ok(a.armadilhas.some((t) => t.includes("Outlier")));
});

test("sem outlier, mediaSemOutliers é null", () => {
  const a = analisar([2, 4, 6, 8, 10]);
  assert.deepEqual(a.outliers, []);
  assert.equal(a.mediaSemOutliers, null);
});

test("desvio-padrão populacional e amostral", () => {
  const a = analisar([2, 4, 4, 4, 5, 5, 7, 9]);
  assert.equal(a.media, 5);
  assert.equal(a.desvioPadrao, 2);
  assert.ok(Math.abs((a.varianciaAmostral ?? 0) - 32 / 7) < 0.001);
});

test("histograma soma a quantidade total", () => {
  const a = analisar([1, 2, 2, 3, 9, 10, 10, 10]);
  assert.equal(a.histograma.reduce((s, f) => s + f.quantidade, 0), 8);
});

test("valores iguais: sem dispersão, histograma de uma faixa", () => {
  const a = analisar([5, 5, 5]);
  assert.equal(a.desvioPadrao, 0);
  assert.equal(a.histograma.length, 1);
  assert.deepEqual(a.modas, [5]);
});

test("amostra pequena gera armadilha", () => {
  assert.ok(analisar([1, 2, 3]).armadilhas.some((t) => t.includes("Amostra pequena")));
});

test("duas modas geram armadilha de dois picos", () => {
  const a = analisar([1, 1, 2, 3, 4, 9, 9, 10, 11, 12]);
  assert.deepEqual(a.modas, [1, 9]);
  assert.ok(a.armadilhas.some((t) => t.includes("picos")));
});

test("interpretarTexto aceita vírgula, ponto e vírgula e decimal", () => {
  assert.deepEqual(interpretarTexto("4, 7, 7, 9"), [4, 7, 7, 9]);
  assert.deepEqual(interpretarTexto("4;7;9,5"), [4, 7, 9.5]);
  assert.deepEqual(interpretarTexto("1 2 3"), [1, 2, 3]);
});

test("entradas inválidas lançam ErroEstatistica", () => {
  assert.throws(() => analisar([]), ErroEstatistica);
  assert.throws(() => analisar([1, Number.NaN]), ErroEstatistica);
  assert.throws(() => interpretarTexto(""), ErroEstatistica);
  assert.throws(() => interpretarTexto("quatro, sete"), ErroEstatistica);
});
