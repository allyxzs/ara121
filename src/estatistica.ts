// estatistica.ts — núcleo do ARA 121 Estatística Essencial.
// Média, mediana, quartis, dispersão, outliers (Tukey), histograma e
// as armadilhas clássicas que fazem um número mentir sem dizer uma
// palavra falsa. Só biblioteca padrão, zero dependências.

export class ErroEstatistica extends Error {}

export interface Faixa {
  inicio: number;
  fim: number;
  rotulo: string;
  quantidade: number;
}

export interface Analise {
  quantidade: number;
  soma: number;
  media: number;
  mediana: number;
  modas: number[];
  minimo: number;
  maximo: number;
  amplitude: number;
  q1: number;
  q3: number;
  iqr: number;
  varianciaPopulacional: number;
  varianciaAmostral: number | null;
  desvioPadrao: number;
  coeficienteVariacao: number | null;
  outliers: number[];
  mediaSemOutliers: number | null;
  ordenados: number[];
  histograma: Faixa[];
  armadilhas: string[];
  leitura: string;
}

export function validarValores(brutos: unknown): number[] {
  if (!Array.isArray(brutos)) {
    throw new ErroEstatistica("valores precisa ser uma lista de números");
  }
  if (brutos.length === 0) throw new ErroEstatistica("informe pelo menos um valor");
  if (brutos.length > 10000) throw new ErroEstatistica("no máximo 10000 valores por análise");
  const valores: number[] = [];
  for (const v of brutos) {
    if (typeof v !== "number" || !Number.isFinite(v)) {
      throw new ErroEstatistica(`valor não numérico na lista: ${String(v)}`);
    }
    valores.push(v);
  }
  return valores;
}

/** Aceita "4, 7, 7, 9.5" / "4 7 7 9,5" (vírgula decimal quando não separa). */
export function interpretarTexto(texto: string): number[] {
  const limpo = texto.trim();
  if (!limpo) throw new ErroEstatistica("nenhum valor informado");
  const partes = limpo.split(/[\s;]+/).flatMap((p) => {
    // "4,7,9" é lista com vírgula; "9,5" sozinho é decimal.
    if (/^-?\d+(,\d+)+$/.test(p) && p.split(",").length > 2) return p.split(",");
    return [p.replace(",", ".")];
  });
  const valores = partes.filter(Boolean).map((p) => {
    const n = Number(p);
    if (!Number.isFinite(n)) throw new ErroEstatistica(`não entendi o valor "${p}"`);
    return n;
  });
  return validarValores(valores);
}

function percentil(ordenados: number[], p: number): number {
  if (ordenados.length === 1) return ordenados[0];
  const pos = (ordenados.length - 1) * p;
  const base = Math.floor(pos);
  const resto = pos - base;
  const proximo = ordenados[Math.min(base + 1, ordenados.length - 1)];
  return ordenados[base] + resto * (proximo - ordenados[base]);
}

export function histogramaDe(ordenados: number[], faixasAlvo = 7): Faixa[] {
  const min = ordenados[0];
  const max = ordenados[ordenados.length - 1];
  if (min === max) {
    return [{ inicio: min, fim: max, rotulo: fmt(min), quantidade: ordenados.length }];
  }
  const nFaixas = Math.max(1, Math.min(faixasAlvo, ordenados.length));
  const largura = (max - min) / nFaixas;
  const faixas: Faixa[] = [];
  for (let i = 0; i < nFaixas; i++) {
    const inicio = min + i * largura;
    const fim = i === nFaixas - 1 ? max : min + (i + 1) * largura;
    faixas.push({
      inicio: arredondar(inicio),
      fim: arredondar(fim),
      rotulo: `${fmt(inicio)}–${fmt(fim)}`,
      quantidade: 0,
    });
  }
  for (const v of ordenados) {
    const idx = Math.min(nFaixas - 1, Math.floor((v - min) / largura));
    faixas[idx].quantidade++;
  }
  return faixas;
}

export function arredondar(n: number, casas = 4): number {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}

export function fmt(n: number): string {
  const r = arredondar(n, 2);
  return r.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function analisar(brutos: number[]): Analise {
  const valores = validarValores(brutos);
  const ordenados = [...valores].sort((a, b) => a - b);
  const n = ordenados.length;
  const soma = ordenados.reduce((s, v) => s + v, 0);
  const media = soma / n;
  const mediana = percentil(ordenados, 0.5);
  const q1 = percentil(ordenados, 0.25);
  const q3 = percentil(ordenados, 0.75);
  const iqr = q3 - q1;

  const frequencias = new Map<number, number>();
  for (const v of ordenados) frequencias.set(v, (frequencias.get(v) ?? 0) + 1);
  const maiorFreq = Math.max(...frequencias.values());
  const modas = maiorFreq > 1
    ? [...frequencias.entries()].filter(([, f]) => f === maiorFreq).map(([v]) => v)
    : [];

  const varianciaPop = ordenados.reduce((s, v) => s + (v - media) ** 2, 0) / n;
  const varianciaAmostral = n > 1 ? (varianciaPop * n) / (n - 1) : null;
  const desvio = Math.sqrt(varianciaPop);

  const limiteInf = q1 - 1.5 * iqr;
  const limiteSup = q3 + 1.5 * iqr;
  const outliers = iqr > 0 ? ordenados.filter((v) => v < limiteInf || v > limiteSup) : [];
  const semOutliers = ordenados.filter((v) => !outliers.includes(v));
  const mediaSemOutliers = outliers.length && semOutliers.length
    ? semOutliers.reduce((s, v) => s + v, 0) / semOutliers.length
    : null;

  const armadilhas: string[] = [];
  if (outliers.length) {
    armadilhas.push(
      `Outlier puxando a média: ${outliers.map(fmt).join(", ")} fora da cerca de Tukey ` +
        `(${fmt(limiteInf)} a ${fmt(limiteSup)}). Sem ele(s), a média cai de ${fmt(media)} ` +
        `para ${fmt(mediaSemOutliers ?? media)} — a mediana (${fmt(mediana)}) quase não se mexe.`,
    );
  }
  if (mediana !== 0 && Math.abs(media - mediana) / Math.abs(mediana) > 0.15) {
    armadilhas.push(
      media > mediana
        ? "Distribuição torta para a direita: a média está bem acima da mediana, ou seja, poucos valores altos inflam o \"valor típico\". Para salário, preço e tempo de espera, prefira a mediana."
        : "Distribuição torta para a esquerda: a média está bem abaixo da mediana, puxada por valores muito baixos. O \"típico\" honesto aqui é a mediana.",
    );
  }
  if (n < 8) {
    armadilhas.push(
      `Amostra pequena (n=${n}): cada valor novo muda tudo. Não generalize para uma população inteira a partir de ${n} observações.`,
    );
  }
  if (media !== 0 && desvio / Math.abs(media) > 0.5) {
    armadilhas.push(
      "Dispersão enorme em relação à média (coeficiente de variação acima de 50%): a média sozinha descreve mal esse conjunto — mostre o desvio e a amplitude junto.",
    );
  }
  if (modas.length > 1) {
    armadilhas.push(
      `Dois ou mais picos (modas ${modas.map(fmt).join(" e ")}): talvez sejam dois grupos diferentes misturados. Separe antes de resumir.`,
    );
  }
  if (!armadilhas.length) {
    armadilhas.push(
      "Nenhuma armadilha óbvia: média e mediana próximas, sem outliers. Mesmo assim, média sem tamanho da amostra (n) e sem dispersão é meia verdade.",
    );
  }

  const leitura =
    `Valor típico honesto: mediana ${fmt(mediana)} (metade abaixo, metade acima). ` +
    `A média é ${fmt(media)}, o desvio-padrão ${fmt(desvio)} e os valores vão de ` +
    `${fmt(ordenados[0])} a ${fmt(ordenados[n - 1])} (n=${n}).`;

  return {
    quantidade: n,
    soma: arredondar(soma),
    media: arredondar(media),
    mediana: arredondar(mediana),
    modas,
    minimo: ordenados[0],
    maximo: ordenados[n - 1],
    amplitude: arredondar(ordenados[n - 1] - ordenados[0]),
    q1: arredondar(q1),
    q3: arredondar(q3),
    iqr: arredondar(iqr),
    varianciaPopulacional: arredondar(varianciaPop),
    varianciaAmostral: varianciaAmostral === null ? null : arredondar(varianciaAmostral),
    desvioPadrao: arredondar(desvio),
    coeficienteVariacao: media !== 0 ? arredondar(desvio / Math.abs(media)) : null,
    outliers,
    mediaSemOutliers: mediaSemOutliers === null ? null : arredondar(mediaSemOutliers),
    ordenados,
    histograma: histogramaDe(ordenados),
    armadilhas,
    leitura,
  };
}
