import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara121");

function rodar(...args: string[]): string {
  return execFileSync(bin, args, { cwd: raiz, encoding: "utf8" });
}

test("--version", () => assert.match(rodar("--version"), /^ara121 1\.0\.0/));

test("demo roda offline", () => {
  const saida = rodar("demo");
  assert.match(saida, /Estatística Essencial/);
  assert.match(saida, /42/);
});

test("analisar no arquivo de exemplo", () => {
  const saida = rodar("analisar", "exemplo/valores.json");
  assert.match(saida, /Mediana|mediana/);
});

test("analisar --valores --json", () => {
  const corpo = JSON.parse(rodar("analisar", "--valores", "4, 7, 7, 9", "--json"));
  assert.equal(corpo.ok, true);
  assert.equal(corpo.analise.media, 6.75);
});

test("grafico imprime SVG", () => assert.match(rodar("grafico"), /^<svg /));

test("comando desconhecido falha", () => {
  assert.throws(() => rodar("explodir"));
});
