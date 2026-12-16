# Changelog

## 1.0.0 — 2026-12-16

- Lançamento do ARA 121 Estatística Essencial (família 1xx Fundamentos & Aprendizado).
- Núcleo: média, mediana, moda, quartis/IQR, variância, desvio-padrão,
  outliers pela cerca de Tukey, histograma e detector de armadilhas
  (outlier puxando a média, distribuição torta, amostra pequena,
  dispersão enorme, dois picos).
- CLI `demo`, `analisar` (arquivo JSON ou `--valores`), `grafico`, `serve`, `--version`.
- Painel web local em 127.0.0.1:1210: azul financeiro escuro, vidro,
  barras do histograma, rosca de quartis e recálculo ao vivo ao
  adicionar/remover valores.
- API JSON: `GET /api/health`, `GET /api/demo`, `POST /api/analisar`.
- TypeScript só com biblioteca padrão do Node 22+, zero dependências.
