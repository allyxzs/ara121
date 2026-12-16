// grafico.ts — SVG determinístico gerado pelo próprio código:
// histograma dos salários da demo com linhas de média e mediana.

import { executarDemo } from "./demo.ts";
import { fmt } from "./estatistica.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function gerarGrafico(): string {
  const demo = executarDemo();
  const a = demo.analise;
  const L = 880;
  const A = 460;
  const margem = { esq: 64, dir: 32, topo: 76, base: 64 };
  const larguraPlot = L - margem.esq - margem.dir;
  const alturaPlot = A - margem.topo - margem.base;
  const maiorQtd = Math.max(...a.histograma.map((f) => f.quantidade));
  const min = a.minimo;
  const max = a.maximo;
  const xDe = (v: number) => margem.esq + ((v - min) / (max - min)) * larguraPlot;

  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}" role="img">`);
  partes.push(`<defs><linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#07182e"/><stop offset="1" stop-color="#0a2547"/></linearGradient>` +
    `<linearGradient id="barra" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0" stop-color="#1d6fe0"/><stop offset="1" stop-color="#4dd0ff"/></linearGradient></defs>`);
  partes.push(`<rect width="${L}" height="${A}" rx="18" fill="url(#fundo)"/>`);
  partes.push(`<text x="64" y="40" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="bold" fill="#eaf4ff">ARA 121 · média × mediana</text>`);
  partes.push(`<text x="64" y="62" font-family="DejaVu Sans, sans-serif" font-size="14" fill="#8fb6dd">${esc(demo.rotulo)} · n=${a.quantidade} · demo de ${demo.dataReferencia}</text>`);

  const larguraFaixa = larguraPlot / a.histograma.length;
  a.histograma.forEach((faixa, i) => {
    const h = (faixa.quantidade / maiorQtd) * alturaPlot;
    const x = margem.esq + i * larguraFaixa + 4;
    const y = margem.topo + alturaPlot - h;
    const cor = faixa.quantidade > 0 && faixa.inicio > a.q3 + 1.5 * a.iqr ? "#ff5d73" : "url(#barra)";
    partes.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(larguraFaixa - 8).toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${cor}"/>`);
    partes.push(`<text x="${(x + (larguraFaixa - 8) / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="15" font-weight="bold" fill="#eaf4ff">${faixa.quantidade}</text>`);
    partes.push(`<text x="${(x + (larguraFaixa - 8) / 2).toFixed(1)}" y="${A - margem.base + 22}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="11" fill="#8fb6dd">${esc(faixa.rotulo)}</text>`);
  });

  const baseY = margem.topo + alturaPlot;
  partes.push(`<line x1="${margem.esq}" y1="${baseY}" x2="${L - margem.dir}" y2="${baseY}" stroke="#2c4d75" stroke-width="2"/>`);
  for (const [valor, cor, rotulo] of [
    [a.mediana, "#7CFC9A", `mediana ${fmt(a.mediana)}`],
    [a.media, "#ffd166", `média ${fmt(a.media)}`],
  ] as const) {
    const x = xDe(valor);
    partes.push(`<line x1="${x.toFixed(1)}" y1="${margem.topo - 6}" x2="${x.toFixed(1)}" y2="${baseY}" stroke="${cor}" stroke-width="3" stroke-dasharray="7 5"/>`);
    partes.push(`<text x="${x.toFixed(1)}" y="${A - 18}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="14" font-weight="bold" fill="${cor}">${rotulo}</text>`);
  }
  partes.push(`<text x="${L - margem.dir}" y="40" text-anchor="end" font-family="DejaVu Sans, sans-serif" font-size="13" fill="#ff8fa0">outlier ${a.outliers.map(fmt).join(", ")}</text>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
