import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { executarDemo, relatorioDemo, VALORES_DEMO } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo é determinística e tem o outlier plantado", () => {
  const d1 = executarDemo();
  const d2 = executarDemo();
  assert.deepEqual(d1, d2);
  assert.equal(d1.dataReferencia, "2026-12-16");
  assert.deepEqual(d1.analise.outliers, [42]);
  assert.equal(d1.valores.length, VALORES_DEMO.length);
});

test("relatório da demo mostra média, mediana e armadilha", () => {
  const texto = relatorioDemo(executarDemo());
  assert.match(texto, /Média/);
  assert.match(texto, /Mediana/);
  assert.match(texto, /Outlier/);
  assert.match(texto, /Histograma/);
});

test("grafico é determinístico e bate com assets/grafico.svg", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.match(svg, /^<svg /);
  assert.match(svg, /mediana/);
  const emDisco = readFileSync(new URL("../assets/grafico.svg", import.meta.url), "utf8");
  assert.equal(svg, emDisco);
});
