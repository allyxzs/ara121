import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("porta padrão é 1210", () => assert.equal(PORTA_PADRAO, 1210));

test("GET /api/health", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  const corpo = await r.json() as Record<string, unknown>;
  assert.equal(corpo.ok, true);
  assert.equal(corpo.agente, "ara121");
  assert.equal(corpo.porta, 1210);
});

test("GET /api/demo traz a análise com outlier", async () => {
  const r = await fetch(`${base}/api/demo`);
  const corpo = await r.json() as { ok: boolean; analise: { outliers: number[] } };
  assert.equal(corpo.ok, true);
  assert.deepEqual(corpo.analise.outliers, [42]);
});

test("POST /api/analisar com valores", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ valores: [4, 7, 7, 9] }),
  });
  assert.equal(r.status, 200);
  const corpo = await r.json() as { analise: { media: number; mediana: number } };
  assert.equal(corpo.analise.media, 6.75);
  assert.equal(corpo.analise.mediana, 7);
});

test("POST /api/analisar com texto e com erro", async () => {
  const ok = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ texto: "1, 2, 3" }),
  });
  assert.equal(ok.status, 200);
  const ruim = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ valores: [] }),
  });
  assert.equal(ruim.status, 400);
});

test("GET / serve a página com a interação", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /Estatística/);
  assert.match(html, /id="adicionar"/);
  assert.match(html, /rosca/);
});

test("rota desconhecida é 404 e método errado é 405", async () => {
  assert.equal((await fetch(`${base}/nada`)).status, 404);
  assert.equal((await fetch(`${base}/api/analisar`)).status, 405);
});
