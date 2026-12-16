// servidor.ts — HTTP local do ARA 121, só em 127.0.0.1:1210.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { analisar, interpretarTexto, validarValores, ErroEstatistica } from "./estatistica.ts";

export const PORTA_PADRAO = 1210;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroEstatistica("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  let dados: unknown;
  try {
    dados = JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroEstatistica("corpo não é JSON válido");
  }
  if (typeof dados !== "object" || dados === null) {
    throw new ErroEstatistica("corpo precisa ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  const demo = executarDemo();
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml(demo);
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        return responderJson(res, 200, {
          ok: true, agente: "ara121", nome: "Estatística Essencial",
          versao: VERSAO, porta: PORTA_PADRAO,
        });
      }
      if (caminho === "/api/demo") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        return responderJson(res, 200, { ok: true, ...demo });
      }
      if (caminho === "/api/analisar") {
        if (req.method !== "POST") return responderJson(res, 405, { ok: false, erro: "use POST" });
        const corpo = await lerJson(req);
        const valores = typeof corpo.texto === "string"
          ? interpretarTexto(corpo.texto)
          : validarValores(corpo.valores);
        return responderJson(res, 200, { ok: true, analise: analisar(valores) });
      }
      return responderJson(res, 404, { ok: false, erro: "rota não encontrada" });
    } catch (erro) {
      if (erro instanceof ErroEstatistica) {
        return responderJson(res, 400, { ok: false, erro: erro.message });
      }
      return responderJson(res, 500, { ok: false, erro: "erro interno" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 121 Estatística Essencial em http://127.0.0.1:${porta}/ (só local)`);
  });
  return servidor;
}
