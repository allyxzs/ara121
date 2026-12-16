// pagina.ts — UI do ARA 121: terminal financeiro escuro azul,
// vidro fosco, cartão gradiente de destaque, barras do histograma e
// rosca de quartis. Interação: adicionar/remover valores e ver
// média, mediana e outlier recalcularem ao vivo (JS local, sem rede).

import type { Demo } from "./demo.ts";

export function paginaHtml(demo: Demo): string {
  const valoresJson = JSON.stringify(demo.valores);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 121 · Estatística Essencial</title>
<style>
  :root{--fundo:#050f1e;--vidro:rgba(120,180,255,.08);--borda:rgba(120,180,255,.22);
    --texto:#eaf4ff;--suave:#8fb6dd;--azul:#4dd0ff;--lima:#7cfc9a;--ambar:#ffd166;--rosa:#ff5d73}
  *{box-sizing:border-box} body{margin:0;font-family:"Segoe UI",system-ui,sans-serif;color:var(--texto);
    background:radial-gradient(900px 500px at 85% -10%,#123a6e 0,transparent 60%),
               radial-gradient(700px 420px at -10% 110%,#0a2c52 0,transparent 55%),var(--fundo);min-height:100vh}
  .wrap{max-width:1180px;margin:0 auto;padding:28px 22px 48px}
  header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
  .marca{display:flex;gap:14px;align-items:center}
  .logo{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font-weight:800;font-size:20px;
    background:linear-gradient(135deg,#1d6fe0,#4dd0ff);color:#04101f;box-shadow:0 0 28px rgba(77,208,255,.45)}
  h1{margin:0;font-size:30px;letter-spacing:.2px} h1 span{color:var(--azul)}
  .sub{color:var(--suave);margin-top:3px}
  nav{display:flex;gap:8px} nav a{color:var(--suave);text-decoration:none;padding:8px 16px;border-radius:999px;
    border:1px solid var(--borda);background:var(--vidro);font-size:14px}
  nav a.ativo{color:#04101f;background:linear-gradient(90deg,#4dd0ff,#7cfc9a);font-weight:700;border-color:transparent}
  .grade{display:grid;grid-template-columns:1.55fr 1fr;gap:18px;margin-top:22px}
  @media(max-width:860px){.grade{grid-template-columns:1fr}}
  .cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:22px;padding:22px;
    backdrop-filter:blur(14px);box-shadow:0 18px 40px rgba(0,0,0,.35)}
  .destaque{background:linear-gradient(130deg,#1450b4,#1d6fe0 45%,#00b3c8);border:none;color:#fff}
  .destaque .rotulo{opacity:.85;font-size:13px;text-transform:uppercase;letter-spacing:1.4px}
  .numero-grande{font-size:64px;font-weight:800;line-height:1.05;margin:6px 0}
  .comparativo{display:flex;gap:26px;flex-wrap:wrap;margin-top:10px}
  .comparativo b{font-size:26px;display:block}
  .comparativo small{opacity:.85}
  .barras{display:flex;align-items:flex-end;gap:10px;height:210px;margin-top:18px}
  .coluna{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}
  .barra{width:100%;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,#4dd0ff,#1d6fe0);
    min-height:6px;transition:height .35s ease}
  .barra.fora{background:linear-gradient(180deg,#ff8fa0,#ff5d73)}
  .coluna small{color:var(--suave);font-size:11px;text-align:center}
  .coluna .qtd{font-weight:700}
  .rosca-linha{display:flex;gap:20px;align-items:center}
  .rosca{width:158px;height:158px;border-radius:50%;flex:none;display:grid;place-items:center;position:relative}
  .rosca::after{content:"";position:absolute;inset:22px;border-radius:50%;background:#0a1c33}
  .rosca-centro{position:relative;z-index:1;text-align:center}
  .rosca-centro b{font-size:26px;display:block}
  .legenda{list-style:none;margin:0;padding:0;display:grid;gap:9px;color:var(--suave);font-size:14px}
  .ponto{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:8px}
  .metricas{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px}
  @media(max-width:860px){.metricas{grid-template-columns:repeat(2,1fr)}}
  .metrica{background:var(--vidro);border:1px solid var(--borda);border-radius:18px;padding:16px}
  .metrica small{color:var(--suave);text-transform:uppercase;letter-spacing:1px;font-size:11px}
  .metrica b{display:block;font-size:30px;margin-top:4px}
  .entrada{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
  input[type=number]{flex:1;min-width:140px;background:rgba(4,16,31,.7);border:1px solid var(--borda);
    color:var(--texto);border-radius:999px;padding:12px 18px;font-size:16px}
  button{border:none;cursor:pointer;border-radius:999px;padding:12px 22px;font-weight:700;font-size:15px;
    background:linear-gradient(90deg,#4dd0ff,#7cfc9a);color:#04101f}
  button.secundario{background:transparent;color:var(--suave);border:1px solid var(--borda)}
  .fichas{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
  .ficha{padding:6px 12px;border-radius:999px;background:rgba(77,208,255,.14);border:1px solid var(--borda);
    font-size:14px;cursor:pointer}
  .ficha.fora{background:rgba(255,93,115,.18);border-color:rgba(255,93,115,.55);color:#ffb3bf}
  .ficha:hover{text-decoration:line-through}
  .armadilha{border-left:4px solid var(--ambar);background:rgba(255,209,102,.08);
    padding:12px 16px;border-radius:0 14px 14px 0;margin-top:12px;line-height:1.5}
  footer{color:var(--suave);margin-top:26px;font-size:13px;text-align:center}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="marca"><div class="logo">121</div>
      <div><h1>Estatística <span>Essencial</span></h1>
      <div class="sub">Média, mediana, gráficos — e as armadilhas que fazem número mentir</div></div>
    </div>
    <nav><a class="ativo" href="#">Painel</a><a href="/api/demo">API demo</a><a href="/api/health">Saúde</a></nav>
  </header>

  <div class="grade">
    <section class="cartao destaque">
      <div class="rotulo">Mediana · o valor típico honesto</div>
      <div class="numero-grande" id="mediana">–</div>
      <div class="comparativo">
        <div><small>Média (sensível a outlier)</small><b id="media">–</b></div>
        <div><small>Média sem outlier</small><b id="media-sem">–</b></div>
        <div><small>Outliers</small><b id="outliers">–</b></div>
      </div>
      <div class="barras" id="barras"></div>
    </section>

    <section class="cartao">
      <h2 style="margin-top:0">Onde os valores moram</h2>
      <div class="rosca-linha">
        <div class="rosca" id="rosca"><div class="rosca-centro"><b id="n">–</b><small>valores</small></div></div>
        <ul class="legenda">
          <li><span class="ponto" style="background:#4dd0ff"></span>Abaixo de Q1 · <b id="q1">–</b></li>
          <li><span class="ponto" style="background:#7cfc9a"></span>Miolo Q1–Q3 (IQR <b id="iqr">–</b>)</li>
          <li><span class="ponto" style="background:#ffd166"></span>Acima de Q3 · <b id="q3">–</b></li>
          <li><span class="ponto" style="background:#ff5d73"></span>Outlier (cerca de Tukey)</li>
        </ul>
      </div>
      <div class="entrada">
        <input type="number" id="novo" step="any" placeholder="Adicionar valor… (ex.: 42)">
        <button id="adicionar">Adicionar</button>
        <button class="secundario" id="restaurar">Restaurar demo</button>
      </div>
      <div class="fichas" id="fichas"></div>
      <p style="color:var(--suave);font-size:13px">Clique numa ficha para remover o valor e veja a média despencar sem a mediana quase se mexer.</p>
    </section>
  </div>

  <div class="metricas">
    <div class="metrica"><small>Desvio-padrão</small><b id="desvio">–</b></div>
    <div class="metrica"><small>Amplitude</small><b id="amplitude">–</b></div>
    <div class="metrica"><small>Moda</small><b id="moda">–</b></div>
    <div class="metrica"><small>Soma</small><b id="soma">–</b></div>
  </div>

  <section class="cartao" style="margin-top:18px">
    <h2 style="margin-top:0">⚠ Armadilhas neste conjunto</h2>
    <div id="armadilhas"></div>
  </section>

  <footer>ARA 121 · roda só em 127.0.0.1:${1210} · nenhum dado sai desta máquina · demo: ${demo.rotulo} (${demo.dataReferencia})</footer>
</div>
<script>
const DEMO = ${valoresJson};
let valores = [...DEMO];
const fmt = n => n.toLocaleString("pt-BR",{maximumFractionDigits:2});
function percentil(ord,p){const pos=(ord.length-1)*p,b=Math.floor(pos),r=pos-b;
  return ord[b]+r*((ord[Math.min(b+1,ord.length-1)])-ord[b]);}
function analisar(v){
  const ord=[...v].sort((a,b)=>a-b), n=ord.length;
  const soma=ord.reduce((s,x)=>s+x,0), media=soma/n, mediana=percentil(ord,.5);
  const q1=percentil(ord,.25), q3=percentil(ord,.75), iqr=q3-q1;
  const desvio=Math.sqrt(ord.reduce((s,x)=>s+(x-media)**2,0)/n);
  const outliers=iqr>0?ord.filter(x=>x<q1-1.5*iqr||x>q3+1.5*iqr):[];
  const sem=ord.filter(x=>!outliers.includes(x));
  const freq={}; ord.forEach(x=>freq[x]=(freq[x]||0)+1);
  const mf=Math.max(...Object.values(freq));
  const modas=mf>1?Object.keys(freq).filter(k=>freq[k]===mf).map(Number):[];
  return {ord,n,soma,media,mediana,q1,q3,iqr,desvio,outliers,modas,
    mediaSem:outliers.length&&sem.length?sem.reduce((s,x)=>s+x,0)/sem.length:null};
}
function desenhar(){
  const a=analisar(valores);
  document.getElementById("mediana").textContent=fmt(a.mediana);
  document.getElementById("media").textContent=fmt(a.media);
  document.getElementById("media-sem").textContent=a.mediaSem===null?"—":fmt(a.mediaSem);
  document.getElementById("outliers").textContent=a.outliers.length?a.outliers.map(fmt).join(", "):"nenhum";
  document.getElementById("n").textContent=a.n;
  document.getElementById("q1").textContent=fmt(a.q1);
  document.getElementById("q3").textContent=fmt(a.q3);
  document.getElementById("iqr").textContent=fmt(a.iqr);
  document.getElementById("desvio").textContent=fmt(a.desvio);
  document.getElementById("amplitude").textContent=fmt(a.ord[a.n-1]-a.ord[0]);
  document.getElementById("moda").textContent=a.modas.length?a.modas.map(fmt).join(", "):"—";
  document.getElementById("soma").textContent=fmt(a.soma);
  // rosca: frações abaixo de Q1 / miolo / acima de Q3 / outlier
  const abaixo=a.ord.filter(x=>x<a.q1).length/a.n*360;
  const acima=a.ord.filter(x=>x>a.q3&&!a.outliers.includes(x)).length/a.n*360;
  const fora=a.outliers.length/a.n*360;
  document.getElementById("rosca").style.background=
    "conic-gradient(#4dd0ff 0 "+abaixo+"deg,#7cfc9a "+abaixo+"deg "+(360-acima-fora)+"deg,"+
    "#ffd166 "+(360-acima-fora)+"deg "+(360-fora)+"deg,#ff5d73 "+(360-fora)+"deg 360deg)";
  // barras do histograma (7 faixas)
  const min=a.ord[0], max=a.ord[a.n-1], nf=min===max?1:Math.min(7,a.n), larg=(max-min)/nf||1;
  const faixas=Array.from({length:nf},(_,i)=>({inicio:min+i*larg,fim:min+(i+1)*larg,qtd:0}));
  a.ord.forEach(x=>{faixas[Math.min(nf-1,Math.floor((x-min)/larg))].qtd++;});
  const maior=Math.max(...faixas.map(f=>f.qtd));
  document.getElementById("barras").innerHTML=faixas.map(f=>{
    const foraF=f.inicio>a.q3+1.5*a.iqr||f.fim<a.q1-1.5*a.iqr;
    return '<div class="coluna"><span class="qtd">'+f.qtd+'</span>'+
      '<div class="barra'+(foraF?" fora":"")+'" style="height:'+Math.max(4,f.qtd/maior*150)+'px"></div>'+
      '<small>'+fmt(f.inicio)+"–"+fmt(f.fim)+'</small></div>';}).join("");
  document.getElementById("fichas").innerHTML=valores.map((v,i)=>
    '<span class="ficha'+(a.outliers.includes(v)?" fora":"")+'" data-i="'+i+'" title="remover">'+fmt(v)+'</span>').join("");
  document.querySelectorAll(".ficha").forEach(el=>el.onclick=()=>{
    if(valores.length>1){valores.splice(Number(el.dataset.i),1);desenhar();}});
  const avisos=[];
  if(a.outliers.length)avisos.push("Outlier puxando a média: "+a.outliers.map(fmt).join(", ")+
    ". Sem ele a média vai de "+fmt(a.media)+" para "+fmt(a.mediaSem)+
    " — a mediana ("+fmt(a.mediana)+") quase não se mexe. Quem anuncia só a média está vendendo o outlier como se fosse a equipe.");
  if(a.mediana!==0&&Math.abs(a.media-a.mediana)/Math.abs(a.mediana)>0.15)
    avisos.push("Média e mediana longe uma da outra = distribuição torta. Para salário, preço e espera, o típico honesto é a mediana.");
  if(a.n<8)avisos.push("Amostra pequena (n="+a.n+"): não generalize para uma população inteira.");
  if(!avisos.length)avisos.push("Nenhuma armadilha óbvia — mesmo assim, média sem n e sem dispersão é meia verdade.");
  document.getElementById("armadilhas").innerHTML=avisos.map(t=>'<div class="armadilha">'+t+'</div>').join("");
}
document.getElementById("adicionar").onclick=()=>{
  const campo=document.getElementById("novo"), v=Number(campo.value.replace(",","."));
  if(campo.value!==""&&Number.isFinite(v)){valores.push(v);campo.value="";desenhar();}};
document.getElementById("novo").addEventListener("keydown",e=>{
  if(e.key==="Enter")document.getElementById("adicionar").click();});
document.getElementById("restaurar").onclick=()=>{valores=[...DEMO];desenhar();};
desenhar();
</script>
</body>
</html>
`;
}
