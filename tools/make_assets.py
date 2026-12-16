#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 121 com PIL.

Cena: o painel azul financeiro escuro real — cartão gradiente com a
mediana gigante, barras do histograma (outlier em rosa) e rosca de
quartis. No GIF, o valor 42 entra e a média salta enquanto a mediana
fica parada: a armadilha em movimento. Dados reais da demo.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
L, A = 1280, 800
FUNDO = (5, 15, 30)
VIDRO = (13, 32, 56)
BORDA = (44, 77, 117)
TEXTO = (234, 244, 255)
SUAVE = (143, 182, 221)
AZUL = (77, 208, 255)
LIMA = (124, 252, 154)
AMBAR = (255, 209, 102)
ROSA = (255, 93, 115)
VALORES = [3.2, 3.8, 4.1, 4.1, 4.5, 4.9, 5.2, 5.6, 6.0, 6.8, 7.5, 42.0]


def fonte(tamanho, negrito=False):
    nome = "DejaVuSans-Bold.ttf" if negrito else "DejaVuSans.ttf"
    caminho = "/usr/share/fonts/truetype/dejavu/" + nome
    if os.path.exists(caminho):
        return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def fmt(n):
    return f"{n:.2f}".replace(".", ",").rstrip("0").rstrip(",")


def percentil(ord_, p):
    pos = (len(ord_) - 1) * p
    base = int(pos)
    return ord_[base] + (pos - base) * (ord_[min(base + 1, len(ord_) - 1)] - ord_[base])


def gradiente(dr, caixa, cor1, cor2, raio=24):
    x0, y0, x1, y1 = caixa
    for x in range(x0, x1):
        t = (x - x0) / max(1, x1 - x0)
        cor = tuple(int(cor1[i] + (cor2[i] - cor1[i]) * t) for i in range(3))
        dr.line([(x, y0), (x, y1)], fill=cor)
    # recorta os cantos arredondados com o fundo
    mascara = Image.new("L", (x1 - x0, y1 - y0), 0)
    ImageDraw.Draw(mascara).rounded_rectangle([0, 0, x1 - x0, y1 - y0], raio, fill=255)
    return mascara


def cena(valores, destaque_outlier=True):
    img = Image.new("RGB", (L, A), FUNDO)
    dr = ImageDraw.Draw(img, "RGBA")
    dr.ellipse([760, -320, 1420, 300], fill=(18, 58, 110, 90))
    dr.ellipse([-260, 520, 420, 980], fill=(10, 44, 82, 80))
    # cabeçalho
    mascara = gradiente(dr, (48, 40, 118, 110), (29, 111, 224), (77, 208, 255), 18)
    img.paste(Image.new("RGB", (70, 70), FUNDO), (48, 40), Image.eval(mascara, lambda v: 255 - v))
    dr = ImageDraw.Draw(img, "RGBA")
    dr.text((57, 60), "121", font=fonte(26, True), fill=(4, 16, 31))
    dr.text((136, 44), "Estatística Essencial", font=fonte(38, True), fill=TEXTO)
    dr.text((138, 90), "Média, mediana, gráficos — e as armadilhas", font=fonte(20), fill=SUAVE)
    for i, rotulo in enumerate(["Painel", "API demo", "Saúde"]):
        x = 900 + i * 118
        cor = LIMA if i == 0 else VIDRO
        dr.rounded_rectangle([x, 52, x + 104, 94], 21, fill=cor, outline=BORDA)
        dr.text((x + 16, 62), rotulo, font=fonte(17, i == 0), fill=(4, 16, 31) if i == 0 else SUAVE)

    ord_ = sorted(valores)
    n = len(ord_)
    media = sum(ord_) / n
    mediana = percentil(ord_, 0.5)
    q1, q3 = percentil(ord_, 0.25), percentil(ord_, 0.75)
    iqr = q3 - q1
    outliers = [v for v in ord_ if v < q1 - 1.5 * iqr or v > q3 + 1.5 * iqr] if iqr else []
    sem = [v for v in ord_ if v not in outliers]
    media_sem = sum(sem) / len(sem) if outliers and sem else None

    # cartão gradiente herói
    mascara = gradiente(dr, (48, 140, 790, 560), (20, 80, 180), (0, 179, 200))
    img.paste(Image.new("RGB", (742, 420), FUNDO), (48, 140), Image.eval(mascara, lambda v: 255 - v))
    dr = ImageDraw.Draw(img, "RGBA")
    dr.text((84, 168), "MEDIANA · O VALOR TÍPICO HONESTO", font=fonte(17, True), fill=(210, 235, 255))
    dr.text((82, 196), fmt(mediana), font=fonte(96, True), fill=(255, 255, 255))
    dr.text((84, 316), "Média (sensível a outlier)", font=fonte(18), fill=(210, 235, 255))
    dr.text((84, 342), fmt(media), font=fonte(40, True), fill=AMBAR)
    dr.text((380, 316), "Média sem outlier", font=fonte(18), fill=(210, 235, 255))
    dr.text((380, 342), fmt(media_sem) if media_sem else "—", font=fonte(40, True), fill=(255, 255, 255))
    dr.text((620, 316), "Outlier", font=fonte(18), fill=(210, 235, 255))
    dr.text((620, 342), ", ".join(fmt(v) for v in outliers) or "nenhum",
            font=fonte(40, True), fill=ROSA)
    # barras do histograma
    minimo, maximo = ord_[0], ord_[-1]
    nf = 7 if minimo != maximo else 1
    largura = (maximo - minimo) / nf or 1
    faixas = [0] * nf
    for v in ord_:
        faixas[min(nf - 1, int((v - minimo) / largura))] += 1
    maior = max(faixas)
    base_y = 530
    for i, qtd in enumerate(faixas):
        x = 84 + i * 96
        h = max(6, qtd / maior * 104)
        fora = qtd > 0 and minimo + i * largura > q3 + 1.5 * iqr
        cor = ROSA if fora else (191, 233, 255)
        dr.rounded_rectangle([x, int(base_y - h), x + 72, base_y], min(8, int(h // 2)), fill=cor)
        dr.text((x + 26, base_y - h - 30), str(qtd), font=fonte(20, True), fill=(255, 255, 255))
        dr.text((x, base_y + 8), f"{fmt(minimo + i * largura)}–", font=fonte(14), fill=(210, 235, 255))

    # cartão da rosca
    dr.rounded_rectangle([818, 140, 1232, 560], 24, fill=VIDRO, outline=BORDA, width=2)
    dr.text((850, 166), "Onde os valores moram", font=fonte(26, True), fill=TEXTO)
    cx, cy, r = 940, 308, 86
    abaixo = sum(1 for v in ord_ if v < q1) / n * 360
    acima = sum(1 for v in ord_ if v > q3 and v not in outliers) / n * 360
    fora_graus = len(outliers) / n * 360
    inicio = -90
    for graus, cor in [(abaixo, AZUL), (360 - abaixo - acima - fora_graus, LIMA),
                       (acima, AMBAR), (fora_graus, ROSA)]:
        if graus > 0:
            dr.pieslice([cx - r, cy - r, cx + r, cy + r], inicio, inicio + graus, fill=cor)
        inicio += graus
    dr.ellipse([cx - 58, cy - 58, cx + 58, cy + 58], fill=VIDRO)
    dr.text((cx - 16, cy - 26), str(n), font=fonte(40, True), fill=TEXTO)
    dr.text((cx - 34, cy + 22), "valores", font=fonte(17), fill=SUAVE)
    legenda = [(AZUL, f"Abaixo Q1 · {fmt(q1)}"), (LIMA, f"Miolo · IQR {fmt(iqr)}"),
               (AMBAR, f"Acima Q3 · {fmt(q3)}"), (ROSA, "Outlier")]
    for i, (cor, texto) in enumerate(legenda):
        y = 240 + i * 42
        dr.rounded_rectangle([1064, y, 1080, y + 16], 4, fill=cor)
        dr.text((1088, y - 3), texto, font=fonte(18), fill=SUAVE)
    # fichas de valores
    x, y = 850, 432
    for v in valores:
        rotulo = fmt(v)
        w = 26 + len(rotulo) * 13
        if x + w > 1210:
            x, y = 850, y + 42
        fora = v in outliers and destaque_outlier
        dr.rounded_rectangle([x, y, x + w, y + 34], 17,
                             fill=(80, 30, 44) if fora else (20, 50, 84),
                             outline=ROSA if fora else BORDA)
        dr.text((x + 13, y + 6), rotulo, font=fonte(18), fill=(255, 179, 191) if fora else TEXTO)
        x += w + 10

    # métricas
    desvio = math.sqrt(sum((v - media) ** 2 for v in ord_) / n)
    metricas = [("DESVIO-PADRÃO", fmt(desvio)), ("AMPLITUDE", fmt(maximo - minimo)),
                ("MODA", "4,1"), ("SOMA", fmt(sum(ord_)))]
    for i, (rotulo, valor) in enumerate(metricas):
        x = 48 + i * 302
        dr.rounded_rectangle([x, 592, x + 282, 700], 20, fill=VIDRO, outline=BORDA, width=2)
        dr.text((x + 24, 614), rotulo, font=fonte(15, True), fill=SUAVE)
        dr.text((x + 24, 640), valor, font=fonte(42, True), fill=TEXTO)
    dr.text((48, 732), "⚠ Outlier puxando a média: sem o 42, a média cai para "
            f"{fmt(media_sem) if media_sem else '—'} — a mediana nem se mexe.",
            font=fonte(21), fill=AMBAR)
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(VALORES).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = []
    # o 42 entra no fim: média salta, mediana fica
    for k in range(13):
        if k < 5:
            quadros.append(cena(VALORES[:-1]))
        elif k < 9:
            parcial = VALORES[:-1] + [7.5 + (42.0 - 7.5) * (k - 4) / 4]
            quadros.append(cena(parcial))
        else:
            quadros.append(cena(VALORES))
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("print.png e demo.gif gerados")


if __name__ == "__main__":
    main()
