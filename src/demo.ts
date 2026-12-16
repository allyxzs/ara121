// demo.ts — demonstração determinística offline do ARA 121.
// Salários mensais fictícios de uma equipe de 12 pessoas (R$ mil),
// com um salário de diretoria que puxa a média — a armadilha clássica.

import { analisar, fmt } from "./estatistica.ts";
import type { Analise } from "./estatistica.ts";

export const DATA_REFERENCIA = "2026-12-16";
export const ROTULO_DEMO = "Salários mensais fictícios da equipe (R$ mil)";
export const VALORES_DEMO = [3.2, 3.8, 4.1, 4.1, 4.5, 4.9, 5.2, 5.6, 6.0, 6.8, 7.5, 42.0];

export interface Demo {
  agente: string;
  dataReferencia: string;
  rotulo: string;
  valores: number[];
  analise: Analise;
}

export function executarDemo(): Demo {
  return {
    agente: "ara121",
    dataReferencia: DATA_REFERENCIA,
    rotulo: ROTULO_DEMO,
    valores: [...VALORES_DEMO],
    analise: analisar(VALORES_DEMO),
  };
}

export function relatorioDemo(demo: Demo): string {
  const a = demo.analise;
  const linhas: string[] = [];
  linhas.push(`ARA 121 · Estatística Essencial — demo de ${demo.dataReferencia}`);
  linhas.push(demo.rotulo);
  linhas.push(`Valores: ${demo.valores.map(fmt).join(" · ")}`);
  linhas.push("");
  linhas.push(`n = ${a.quantidade}   soma = ${fmt(a.soma)}   amplitude = ${fmt(a.amplitude)} (${fmt(a.minimo)} a ${fmt(a.maximo)})`);
  linhas.push(`Média    ${fmt(a.media)}   <- o número que o relatório bonito mostraria`);
  linhas.push(`Mediana  ${fmt(a.mediana)}   <- metade ganha menos que isso`);
  linhas.push(`Moda     ${a.modas.length ? a.modas.map(fmt).join(", ") : "—"}`);
  linhas.push(`Q1 ${fmt(a.q1)} · Q3 ${fmt(a.q3)} · IQR ${fmt(a.iqr)} · desvio-padrão ${fmt(a.desvioPadrao)}`);
  linhas.push(`Outliers (Tukey): ${a.outliers.length ? a.outliers.map(fmt).join(", ") : "nenhum"}` +
    (a.mediaSemOutliers !== null ? ` · média sem outlier: ${fmt(a.mediaSemOutliers)}` : ""));
  linhas.push("");
  linhas.push("Histograma:");
  const maior = Math.max(...a.histograma.map((f) => f.quantidade));
  for (const f of a.histograma) {
    const barra = "█".repeat(f.quantidade === 0 ? 0 : Math.max(1, Math.round((f.quantidade / maior) * 24)));
    linhas.push(`  ${f.rotulo.padEnd(14)} ${barra} ${f.quantidade}`);
  }
  linhas.push("");
  linhas.push("Armadilhas detectadas:");
  for (const armadilha of a.armadilhas) linhas.push(`  ⚠ ${armadilha}`);
  linhas.push("");
  linhas.push(a.leitura);
  return linhas.join("\n") + "\n";
}
