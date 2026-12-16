// main.ts — CLI do ARA 121 Estatística Essencial.
//   bin/ara121 demo [--json]
//   bin/ara121 analisar <arquivo.json> [--json]
//   bin/ara121 analisar --valores "4, 7, 7, 9"
//   bin/ara121 grafico [arquivo.svg]
//   bin/ara121 serve [--porta 1210]

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";
import { analisar, interpretarTexto, validarValores, fmt, ErroEstatistica } from "./estatistica.ts";
import type { Analise } from "./estatistica.ts";

export { VERSAO };

const AJUDA = `ARA 121 · Estatística Essencial ${VERSAO}
A média mente com elegância; a mediana entrega o jogo.

Média, mediana, moda, quartis, desvio-padrão, outliers pela cerca de
Tukey, histograma — e o detector de armadilhas que avisa quando o
número "típico" está sendo puxado por um valor fora da curva.
Tudo local e privado, só biblioteca padrão.

Uso:
  ./bin/ara121 demo                       demonstração offline (salários fictícios)
  ./bin/ara121 demo --json                a mesma demo em JSON
  ./bin/ara121 analisar exemplo/valores.json
  ./bin/ara121 analisar --valores "4, 7, 7, 9, 42"
  ./bin/ara121 analisar exemplo/valores.json --json
  ./bin/ara121 grafico                    imprime assets/grafico.svg
  ./bin/ara121 grafico arq.svg            grava o gráfico em arq.svg
  ./bin/ara121 serve                      painel em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara121 --version                  versão
  ./bin/ara121 help                       esta ajuda

O arquivo de exemplo é JSON: {"rotulo": "...", "valores": [..]} ou
uma lista simples de números.
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function posicionais(args: string[]): string[] {
  const comValor = new Set(["--valores", "--porta"]);
  const r: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (comValor.has(args[i])) i++;
    else if (!args[i].startsWith("--")) r.push(args[i]);
  }
  return r;
}

function imprimirAnalise(rotulo: string, a: Analise): void {
  console.log(rotulo);
  console.log(`n = ${a.quantidade} · soma ${fmt(a.soma)} · de ${fmt(a.minimo)} a ${fmt(a.maximo)} (amplitude ${fmt(a.amplitude)})`);
  console.log(`Média ${fmt(a.media)} · mediana ${fmt(a.mediana)} · moda ${a.modas.length ? a.modas.map(fmt).join(", ") : "—"}`);
  console.log(`Q1 ${fmt(a.q1)} · Q3 ${fmt(a.q3)} · IQR ${fmt(a.iqr)} · desvio-padrão ${fmt(a.desvioPadrao)}`);
  console.log(`Outliers: ${a.outliers.length ? a.outliers.map(fmt).join(", ") : "nenhum"}` +
    (a.mediaSemOutliers !== null ? ` · média sem outlier ${fmt(a.mediaSemOutliers)}` : ""));
  for (const armadilha of a.armadilhas) console.log(`  ⚠ ${armadilha}`);
  console.log(a.leitura);
}

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara121 ${VERSAO}`);
        return 0;
      case "demo": {
        const demo = executarDemo();
        if (args.includes("--json")) console.log(JSON.stringify({ ok: true, ...demo }, null, 2));
        else process.stdout.write(relatorioDemo(demo));
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        const destino = posicionais(args)[0];
        if (destino) writeFileSync(destino, svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const portaBruta = opcao(args, "--porta");
        const porta = portaBruta === undefined ? PORTA_PADRAO : Number(portaBruta);
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroEstatistica(`porta inválida: ${portaBruta}`);
        }
        servir(porta);
        return 0;
      }
      case "analisar": {
        const texto = opcao(args, "--valores");
        let rotulo = "Valores informados";
        let valores: number[];
        if (texto !== undefined) {
          valores = interpretarTexto(texto);
        } else {
          const [arquivo] = posicionais(args);
          if (!arquivo) throw new ErroEstatistica("uso: analisar <arquivo.json> ou --valores \"1, 2, 3\"");
          let dados: unknown;
          try {
            dados = JSON.parse(readFileSync(arquivo, "utf8"));
          } catch {
            throw new ErroEstatistica(`não consegui ler JSON de ${arquivo}`);
          }
          if (Array.isArray(dados)) {
            valores = validarValores(dados);
          } else if (typeof dados === "object" && dados !== null) {
            const obj = dados as Record<string, unknown>;
            if (typeof obj.rotulo === "string") rotulo = obj.rotulo;
            valores = typeof obj.texto === "string"
              ? interpretarTexto(obj.texto)
              : validarValores(obj.valores);
          } else {
            throw new ErroEstatistica("arquivo precisa ser lista de números ou {rotulo, valores}");
          }
        }
        const analise = analisar(valores);
        if (args.includes("--json")) console.log(JSON.stringify({ ok: true, rotulo, analise }, null, 2));
        else imprimirAnalise(rotulo, analise);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA);
        return 1;
    }
  } catch (erro) {
    if (erro instanceof ErroEstatistica) {
      console.error(`erro: ${erro.message}`);
      return 1;
    }
    throw erro;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
