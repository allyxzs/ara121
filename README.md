<p align="center"><img src="assets/demo.gif" alt="ARA 121 em ação: o outlier 42 entra, a média salta e a mediana fica" width="880"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo do ARA 121" width="96"></p>

# ARA 121 · Estatística Essencial

> **A média mente com elegância; a mediana entrega o jogo.**

Média, mediana, moda, quartis, desvio-padrão, histograma — e o detector
de **armadilhas** que avisa quando o número "típico" está sendo puxado
por um valor fora da curva. Feito para quem lê relatório, notícia e
gráfico de rede social sem cair no truque do outlier.

Família **1xx Fundamentos & Aprendizado** dos agentes ARA. Local e
privado: roda só na sua máquina, em `127.0.0.1:1210`, sem rede externa,
sem telemetria, TypeScript só com a biblioteca padrão do Node 22+
(zero dependências).

## O que ele faz

- **Resumo honesto** de qualquer lista de valores: média, mediana, moda,
  Q1/Q3/IQR, variância, desvio-padrão, coeficiente de variação, amplitude.
- **Outliers pela cerca de Tukey** (Q1 − 1,5·IQR a Q3 + 1,5·IQR) e a
  **média sem outlier** lado a lado com a média "de vitrine".
- **Histograma** em 7 faixas e **rosca de quartis** no painel web.
- **Detector de armadilhas**: outlier puxando a média, distribuição torta
  (média longe da mediana), amostra pequena, dispersão enorme em relação
  à média e dois picos (dois grupos misturados).
- **Interação ao vivo**: adicione ou remova valores no painel e veja
  média, mediana e outlier recalcularem na hora — tire o 42 da demo e
  veja a média despencar de 8,14 para 5,06 sem a mediana se mexer.

## Demonstração (saída real, determinística)

Salários mensais fictícios de uma equipe de 12 pessoas (R$ mil), com um
salário de diretoria plantado no meio:

```text
ARA 121 · Estatística Essencial — demo de 2026-12-16
Salários mensais fictícios da equipe (R$ mil)
Valores: 3,2 · 3,8 · 4,1 · 4,1 · 4,5 · 4,9 · 5,2 · 5,6 · 6 · 6,8 · 7,5 · 42

n = 12   soma = 97,7   amplitude = 38,8 (3,2 a 42)
Média    8,14   <- o número que o relatório bonito mostraria
Mediana  5,05   <- metade ganha menos que isso
Moda     4,1
Q1 4,1 · Q3 6,2 · IQR 2,1 · desvio-padrão 10,28
Outliers (Tukey): 42 · média sem outlier: 5,06

Histograma:
  3,2–8,74       ████████████████████████ 11
  8,74–14,29      0
  14,29–19,83     0
  19,83–25,37     0
  25,37–30,91     0
  30,91–36,46     0
  36,46–42       ██ 1

Armadilhas detectadas:
  ⚠ Outlier puxando a média: 42 fora da cerca de Tukey (0,95 a 9,35). Sem ele(s), a média cai de 8,14 para 5,06 — a mediana (5,05) quase não se mexe.
  ⚠ Distribuição torta para a direita: a média está bem acima da mediana, ou seja, poucos valores altos inflam o "valor típico". Para salário, preço e tempo de espera, prefira a mediana.
  ⚠ Dispersão enorme em relação à média (coeficiente de variação acima de 50%): a média sozinha descreve mal esse conjunto — mostre o desvio e a amplitude junto.

Valor típico honesto: mediana 5,05 (metade abaixo, metade acima). A média é 8,14, o desvio-padrão 10,28 e os valores vão de 3,2 a 42 (n=12).
```

## Painel web

![Print do painel do ARA 121](assets/print.png)

Terminal financeiro escuro azul, vidro fosco, cartão gradiente com a
mediana gigante, barras do histograma (outlier em rosa) e rosca de
quartis. Suba com `./bin/ara121 serve` e abra http://127.0.0.1:1210/.

## Gráfico gerado pelo próprio código

![Histograma com média e mediana](assets/grafico.svg)

`assets/grafico.svg` é gerado pelo comando `grafico`, byte a byte
determinístico (o `make check` confere com `diff`).

## Como rodar

Requer Node 22+ (type stripping nativo). Sem instalar nada:

```bash
./bin/ara121 demo                              # demonstração offline
./bin/ara121 demo --json                       # a mesma demo em JSON
./bin/ara121 analisar exemplo/valores.json      # analisa um arquivo JSON
./bin/ara121 analisar --valores "4, 7, 7, 9, 42"
./bin/ara121 grafico > assets/grafico.svg      # regenera o gráfico
./bin/ara121 serve                             # painel em 127.0.0.1:1210
./bin/ara121 --version
make test                                      # suíte de testes
make check                                     # testes + gráfico + demo + exemplo
```

O arquivo de análise é JSON: `{"rotulo": "...", "valores": [..]}` ou uma
lista simples de números. Veja `exemplo/valores.json` (notas de uma turma
fictícia, com um 1,0 perdido no meio).

## API JSON (só local)

| Rota | Método | O que devolve |
| --- | --- | --- |
| `/api/health` | GET | `{"ok":true,"agente":"ara121","porta":1210,...}` |
| `/api/demo` | GET | demo completa com a análise |
| `/api/analisar` | POST | `{"valores":[...]}` ou `{"texto":"4, 7, 9"}` → análise completa |

## Testes

```bash
node --test tests/*.test.ts
```

Cobrem o núcleo (média/mediana/quartis/outliers/histograma/armadilhas),
a demo e o gráfico determinísticos, o servidor (health/demo/POST/página)
e a CLI de ponta a ponta.

## Privacidade

Nada sai desta máquina: o servidor escuta só em `127.0.0.1`, não há CDN,
fonte externa, analytics nem chamada de rede. Seus números são seus.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
