"use strict";
/* Episódio do dia. A ordem segue uma aula completa, com tempo parecido para quatro coisas:
     entender (ouvir), se expressar (falar), estudar a língua (truque) e ganhar velocidade (jogar e cena).
     rever  = aquecimento com frases de outros dias, em intervalos crescentes
     ouvir  = palavras-chave, cena sem legenda, perguntas, cena com legenda
     falar  = responder antes de ver a resposta; o que falhou volta no fim da etapa
     truque = uma regra curta e frases novas feitas com ela
     jogar  = rodada contra o relógio
     cena   = a conversa toda duas vezes: corrige no meio e tenta ser mais rápido na segunda
     banda  = Quiz 013: três perguntas em inglês sobre o Charlie Brown Jr.
   Carrega antes do script do index.html, então só usa S, view, render, sfx etc. dentro
   das funções, quando tudo já existe. O progresso fica em S.ep e vai junto no save(). */
const EPS=window.EPISODIOS||[];
const EP_VOICE='assets/voz/';
const EP_VOZ_V='?v=2';   // aumenta quando os áudios são regravados, para o navegador não tocar os antigos
const EP_SEASON=2;       // aumenta quando os textos dos episódios mudam por completo
const EP_REC=window.SpeechRecognition||window.webkitSpeechRecognition||null;
const EP_BOX=[1,3,7,14,30];
function epFresh(){return {v:EP_SEASON,days:[],done:{},ph:{},cur:null};}
let E={};            // estado da tela atual (não é gravado)
let epSel=null;      // episódio escolhido na tela inicial
let epSea=null;     // temporada mostrada na tela inicial
const EP_PER=7;     // episódios por temporada
let epTr=false;      // tradução ligada

/* ---------- cenários e palco (os personagens estão em personagens.js) ---------- */
const epRep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// Céu de fim de tarde e sol baixo com brilho. O sol fica pequeno e a linha do horizonte, desenhada depois, cobre a base dele.
const epSky=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
const epSun=(x,y,r)=>`<radialGradient id="epglow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd98c" stop-opacity=".6"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient><linearGradient id="epdisc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffc561"/></linearGradient>
  <circle cx="${x}" cy="${y}" r="${r*5}" fill="url(#epglow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#epdisc)"/>`;
const epCloud=(x,y,k,c,l)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 12C-3 5 6 1 12 4C15 -4 28 -5 33 2C39 -2 49 1 50 7C58 6 62 11 58 14C40 17 16 17 0 12Z" fill="${c}"/><path d="M6 6C10 4 14 5 16 7C19 0 28 -1 32 5C38 2 45 4 47 9" stroke="${l}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
// Avião de passageiros visto de lado, com 112 de comprimento.
const epPlane=()=>`<linearGradient id="epfus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#eef1f5"/><stop offset="1" stop-color="#8f9bb0"/></linearGradient>
  <g stroke="#1a1216" stroke-width="1.1" stroke-linejoin="round"><path d="M64 7L51 -7H56.500L80 7Z" fill="#9aa5b8"/><path d="M7 9L0 -13H8.500L25 6.500Z" fill="#f2b705"/>
  <path d="M0 11.500C8 7 22 6 38 6H90C100 6 109 10 112 15C109 19.500 100 21.500 90 21.500H40C24 21.500 9 17.500 0 11.500Z" fill="url(#epfus)"/><path d="M8 11L-7 15.500L-4 17.500L16 14.500Z" fill="#c9d0dc"/></g>
  <path d="M10 15.800C22 18.600 32 19 42 19H94C100 19 105 18 108.500 16.800" stroke="#f2b705" stroke-width="1.6" fill="none"/>
  ${epRep(17,i=>`<rect x="${27+i*4}" y="10.400" width="1.900" height="2.800" rx=".8" fill="#2b3a55"/>`)}<path d="M99.500 9.500L105 11.600L104 13.300L98 12.800Z" fill="#1c2940"/><path d="M95 9v9M24 9v8" stroke="#7d8aa1" stroke-width=".7"/>
  <g stroke="#1a1216" stroke-width="1.1" stroke-linejoin="round"><path d="M55 21C55 19.500 57 19 60 19H69C71.500 19 72.500 20.500 72.500 23C72.500 25.500 71.500 27 69 27H60C57 26.500 55 24 55 21Z" fill="#dfe4ec"/><path d="M69 19C71.500 19 72.500 20.500 72.500 23C72.500 25.500 71.500 27 69 27Z" fill="#46536b"/><path d="M80 17.500L60 16.500L28 33L26 29.500L25 34.500L35 35.500Z" fill="#b4bdcc"/></g><path d="M74 18L38 33.500" stroke="#eef1f5" stroke-width="1.300"/>`;
// Mala com volume: x,y é o canto de cima, w e h o tamanho, a e b as cores de sombra e luz.
const epBag=(x,y,w,h,a,b)=>`<g stroke="#1a1216" stroke-width="1.500" stroke-linejoin="round"><path d="M${x+w*.32} ${y}v-7h${w*.36}v7" fill="none" stroke="#1a1216" stroke-width="3"/><rect x="${x+3}" y="${y+h-1}" width="5" height="4" rx="2" fill="#1a1216"/><rect x="${x+w-8}" y="${y+h-1}" width="5" height="4" rx="2" fill="#1a1216"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${a}"/></g><rect x="${x+w*.16}" y="${y+1.5}" width="${w*.78}" height="${h-5}" rx="4" fill="${b}"/>${epRep(3,i=>`<path d="M${x+w*(.3+i*.2)} ${y+5}v${h-12}" stroke="${a}" stroke-width="1.800" stroke-linecap="round"/>`)}<path d="M${x+w*.22} ${y+4}h${w*.3}" stroke="#fff" stroke-opacity=".5" stroke-width="1.500" stroke-linecap="round"/>`;
// Luminária pendente com o brilho em volta.
const epLamp=(x,y,c)=>`<path d="M${x} 0V${y-8}" stroke="#1a1216" stroke-width="1.500"/><circle cx="${x}" cy="${y+5}" r="34" fill="url(#eplamp)"/><path d="M${x-12} ${y+3}C${x-11} ${y-7} ${x+11} ${y-7} ${x+12} ${y+3}Z" fill="${c}" stroke="#1a1216" stroke-width="1.400" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y+4}" rx="7" ry="3" fill="#fff3c4"/>`;
const epLampDef='<radialGradient id="eplamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>';
const EP_SCENE={
  airport:()=>`${epSky('epsk1',['#34406f','#8a5a86','#e08063','#f8b56c','#ffe0a0'])}<rect width="360" height="126" fill="url(#epsk1)"/>${epSun(214,112,9)}
    <g class="ep-bg-move">${epCloud(112,84,.8,'#d9826f','#ffd0a0')}${epCloud(206,30,.7,'#7d5a86','#d99a9a')}${epCloud(20,50,.9,'#a5688a','#eab09c')}${epCloud(290,66,.9,'#c4766f','#ffc89a')}</g>
    <path d="M0 118L40 113L86 116L130 112L176 116L230 112L286 116L330 112L360 115V146H0Z" fill="#5d4363"/><path d="M150 116V101H147L149 94H161L163 101H160V116Z" fill="#33284a"/><rect x="149.500" y="95.500" width="11" height="4" fill="#ffd98c"/><path d="M155 94V87" stroke="#33284a" stroke-width="1.200"/><path d="M168 118V110H226V106H244V118Z" fill="#3f3154"/>${epRep(9,i=>`<rect x="${172+i*6}" y="112" width="3" height="2" fill="#ffcf7a"/>`)}
    <path d="M0 119H360V146H0Z" fill="#3a3350"/><path d="M0 131H360" stroke="#8b7f9c" stroke-width="1" stroke-dasharray="14 10"/>${epRep(18,i=>`<circle cx="${i*21+4}" cy="124" r="1.100" fill="${i%2?'#8fd0ff':'#ffd98c'}"/>`)}
    <g class="ep-fly"><g transform="translate(126 58) rotate(-11) scale(.92)">${epPlane()}</g></g>
    <path d="M118 22L86 142H64L96 22ZM330 22L298 142H290L322 22Z" fill="#fff" opacity=".07"/>
    <rect width="360" height="22" fill="#16243a"/><rect y="20" width="360" height="3" fill="#33506f"/>${epRep(5,i=>`<rect x="${20+i*72}" y="8" width="34" height="4" rx="2" fill="#ffe9b0"/>`)}
    ${[30,104,256,330].map(x=>`<rect x="${x-3}" y="22" width="6" height="120" fill="#1f3350"/><rect x="${x-3}" y="22" width="1.800" height="120" fill="#4c6f96"/>`).join('')}<path d="M0 142H360V220H0Z" fill="#14202f"/><rect y="140" width="360" height="5" fill="#33506f"/>
    <path d="M190 145H238L262 220H166Z" fill="#f0a35f" opacity=".13"/><rect y="164" width="360" height="5" fill="#f2b705"/>`,
  baggage:()=>`${epSky('epbg2',['#1b4347','#2f7073','#4a8f8c'])}<rect width="360" height="150" fill="url(#epbg2)"/>
    <path d="M0 0H360V10L300 24H60L0 10Z" fill="#12302f"/>${epRep(4,i=>`<path d="M${66+i*62} 6h42l-4 9h-34Z" fill="#fff4cf"/>`)}
    ${[36,324].map(x=>`<rect x="${x-9}" y="14" width="18" height="126" fill="#245a5c"/><rect x="${x-9}" y="14" width="5" height="126" fill="#5aa3a0"/>`).join('')}
    <path d="M134 24v8M226 24v8" stroke="#1a1216" stroke-width="2"/><rect x="112" y="31" width="136" height="39" rx="3" fill="#0b1a1e" stroke="#1a1216" stroke-width="1.500"/><rect x="112" y="31" width="136" height="12" rx="3" fill="#f2b705"/><text x="133" y="40" font-family="Arial,sans-serif" font-size="8" font-weight="700" fill="#120e02">Baggage claim</text><path d="M118 36h9v5h-9ZM121 36v-2h3v2" fill="none" stroke="#120e02" stroke-width="1.300"/>
    ${[['LA 8064','4','#9ff0b5'],['UA 0860','2','#ffd98c']].map((r,i)=>`<g font-family="Arial,sans-serif" font-size="7.500" font-weight="700" fill="${r[2]}"><text x="118" y="${53+i*11}">${r[0]}</text><text x="236" y="${53+i*11}">${r[1]}</text></g><circle cx="222" cy="${50.5+i*11}" r="2" fill="${r[2]}"/>`).join('')}
    <rect x="66" y="76" width="42" height="44" rx="2" fill="#0d2426"/>${epRep(6,i=>`<rect x="${67.5+i*6.8}" y="77" width="5.400" height="42" fill="#1c4346"/>`)}<rect x="252" y="76" width="42" height="44" rx="2" fill="#0d2426"/>${epRep(6,i=>`<rect x="${253.5+i*6.8}" y="77" width="5.400" height="42" fill="#1c4346"/>`)}
    <g class="ep-bg-move">${epBag(118,87,26,31,'#8f2f27','#d1543f')}${epBag(160,81,34,37,'#8f6c00','#f2b705')}${epBag(212,91,30,27,'#234f7d','#4486c4')}${epBag(18,86,30,32,'#5b2a5c','#9a4f98')}${epBag(306,88,34,30,'#2f5d2f','#5b9a52')}</g>
    <path d="M0 118H360V132H0Z" fill="#23282e"/><path d="M0 118H360V121H0Z" fill="#59626c"/>${epRep(19,i=>`<path d="M${i*20-4} 121l-5 11" stroke="#111518" stroke-width="1.600"/>`)}<path d="M0 132H360V148H0Z" fill="#9fb0b5"/><path d="M0 132H360V135H0Z" fill="#dfe9ea"/><path d="M0 140H360" stroke="#6f8389" stroke-width="1"/>
    <path d="M0 148H360V220H0Z" fill="#173a3d"/><path d="M130 148H230L262 220H98Z" fill="#8fd0c8" opacity=".12"/><path d="M0 158H360" stroke="#f2b705" stroke-width="4"/>`,
  taxi:()=>`${epSky('epsk3',['#5b3268','#b9495c','#ea7348','#ffbe6b'])}<rect width="360" height="114" fill="url(#epsk3)"/>${epSun(180,107,11)}<g class="ep-bg-move">${epCloud(112,52,.9,'#a44560','#f0906a')}${epCloud(204,74,.7,'#d9654f','#ffc07f')}${epCloud(30,30,.9,'#7c3c66','#cf6a68')}${epCloud(290,46,.8,'#a44560','#f0906a')}</g><path d="M0 112C40 100 70 108 110 106C140 104 150 111 176 110C216 106 250 104 280 108C320 100 340 106 360 104V120H0Z" fill="#5d2c4c"/><rect y="112" width="360" height="110" fill="#38203a"/><g class="ep-bg-move">${[24,92,276,334].map((x,i)=>`<path d="M${x} 124q-3-40 4-${i%2?66:54}" stroke="#1d1020" stroke-width="5" fill="none"/>${[-24,-10,8,22].map(d=>`<path d="M${x+4} ${i%2?58:70}q${d/2}-14 ${d} 6" stroke="#1d1020" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}`).join('')}</g><path d="M150 112h60l70 108H80Z" fill="#251427"/><path d="M178 120h4l3 20h-10ZM173 152h14l5 40h-24Z" fill="#f2b705"/>`,
  hotel:()=>`${epLampDef}${epSky('epbg4',['#4a1a2a','#7a3145','#5a2234'])}<rect width="360" height="150" fill="url(#epbg4)"/>
    ${epRep(10,i=>`<rect x="${i*38-6}" y="0" width="30" height="148" rx="1" fill="#6d2a3d" stroke="#3b1220" stroke-width="1.200"/><path d="M${i*38-3} 3v142" stroke="#a3526a" stroke-width="1"/>`)}<rect y="0" width="360" height="9" fill="#2a0d16"/><rect y="9" width="360" height="2.500" fill="#c98f2c"/>
    <text x="180" y="29" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#f2b705" stroke="#2a0d16" stroke-width="2.500" paint-order="stroke">Ocean Hotel</text>
    <rect x="116" y="37" width="128" height="72" rx="3" fill="#3a1c12" stroke="#1a1216" stroke-width="2"/><rect x="119" y="40" width="122" height="66" fill="#5f3320"/>
    ${epRep(15,i=>{const x=122+(i%5)*23.6,y=43+Math.floor(i/5)*21;return `<rect x="${x}" y="${y}" width="20" height="17.500" fill="#2a120b"/><path d="M${x} ${y+17.5}h20" stroke="#a5683f" stroke-width="1.500"/>${i===7?`<rect x="${x+3}" y="${y+6}" width="14" height="9.500" fill="#fff6e3" stroke="#1a1216" stroke-width=".9"/><path d="M${x+3} ${y+6}l7 5 7-5" fill="none" stroke="#1a1216" stroke-width=".9"/><circle cx="${x+10}" cy="${y+11.5}" r="1.700" fill="#b8302c"/>`:i%4===1?'':`<path d="M${x+10} ${y+1}v4" stroke="#c98f2c" stroke-width="1"/><circle cx="${x+10}" cy="${y+7}" r="2.300" fill="none" stroke="#f2b705" stroke-width="1.600"/><path d="M${x+10} ${y+9.5}v5.500M${x+10} ${y+13}h2.200M${x+10} ${y+15}h2.200" stroke="#f2b705" stroke-width="1.400"/>`}`;})}
    ${epLamp(76,46,'#c98f2c')}${epLamp(284,46,'#c98f2c')}
    ${[14,346].map((x,k)=>`<path d="M${x-10} 126h20l-3 20h-14Z" fill="#c98f2c" stroke="#1a1216" stroke-width="1.500"/>${[-26,-14,0,14,26].map(d=>`<path d="M${x} 126C${x+d*.3} ${108-Math.abs(d)*.2} ${x+d*.8} 96 ${x+d} ${88+Math.abs(d)*.7}C${x+d*.9+4} 104 ${x+d*.4+3} 114 ${x} 126Z" fill="${d%28?'#3f7a48':'#2b5a35'}" stroke="#1a1216" stroke-width="1.200"/>`).join('')}`).join('')}
    <path d="M0 122H360V133H0Z" fill="#f0dfc8"/><path d="M0 122H360V125H0Z" fill="#fff8ea"/><path d="M40 131l22-7M128 131l30-6M236 131l18-6M300 131l24-7" stroke="#cdb594" stroke-width="1"/>
    <g stroke="#1a1216" stroke-width="1.300"><path d="M168 121C168 111 190 111 190 121Z" fill="#f2b705"/><rect x="165" y="120" width="28" height="3.500" rx="1.500" fill="#8f6c00"/><circle cx="179" cy="112" r="2" fill="#f2b705"/></g><path d="M173 118c1-3 3-4 5-4" stroke="#fff3c4" stroke-width="1.400" fill="none" stroke-linecap="round"/>
    <path d="M0 133H360V220H0Z" fill="#4a1f16"/>${epRep(7,i=>`<rect x="${i*54-8}" y="140" width="46" height="66" rx="2" fill="#5f2b1d" stroke="#2e110b" stroke-width="1.500"/>`)}`,
  cafe:()=>`${epLampDef}<rect width="360" height="150" fill="#8a4a35"/>${epRep(11,r=>epRep(14,i=>`<rect x="${i*28-(r%2?14:0)}" y="${r*13}" width="26" height="11" fill="${['#9c5740','#a5624a','#934f3a'][(i*2+r)%3]}"/>`))}
    <rect x="112" y="20" width="62" height="70" rx="2" fill="#2a1a12" stroke="#1a1216" stroke-width="1.500"/>${epSky('epwin',['#9fd4e4','#dff0e6'])}<rect x="116" y="24" width="54" height="62" fill="url(#epwin)"/><path d="M116 86V58h12V50h14v12h10V46h18v40Z" fill="#7fa3a8"/>${[[131,54],[136,54],[131,60],[156,51],[162,51],[156,58],[162,58],[156,65]].map(a=>`<rect x="${a[0]}" y="${a[1]}" width="3" height="4" fill="#fff0bd"/>`).join('')}<circle cx="125" cy="72" r="9" fill="#5c9a62"/><circle cx="118" cy="76" r="8" fill="#4a8553"/><path d="M143 24V86M116 52H170" stroke="#2a1a12" stroke-width="2.500"/><path d="M118 26l10 0-10 26ZM146 54h10l-10 26Z" fill="#fff" opacity=".25"/>
    <g><circle cx="222" cy="36" r="30" fill="url(#eplamp)"/><rect x="186" y="22" width="74" height="26" rx="13" fill="#1d1412" stroke="#1a1216" stroke-width="1.500"/><path d="M204 28a8 8 0 1 0 3 13 7 7 0 0 1-3-13Z" fill="#f2b705"/><text x="212" y="33" font-family="Georgia,serif" font-size="8" fill="#fff3c4">Café</text><text x="212" y="43" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#f2b705">Luna</text></g>
    <path d="M184 68H264" stroke="#1a1216" stroke-width="6"/><path d="M184 67.500H264" stroke="#c08a55" stroke-width="3.500"/>${[['#fff6e3',190],['#d1543f',204],['#fff6e3',218],['#4486c4',232],['#fff6e3',246]].map(c=>`<path d="M${c[1]} 56h9v6q0 3-3 3h-3q-3 0-3-3Z" fill="${c[0]}" stroke="#1a1216" stroke-width="1.200"/><path d="M${c[1]+9} 58q4 0 3 3t-3 2" fill="none" stroke="#1a1216" stroke-width="1.200"/>`).join('')}
    <g stroke="#1a1216" stroke-width="1.500" stroke-linejoin="round"><rect x="150" y="84" width="60" height="36" rx="4" fill="#8b98a3"/><rect x="154" y="84" width="56" height="30" rx="4" fill="#d7e0e6"/><rect x="156" y="96" width="48" height="20" fill="#36424c"/><path d="M168 98v6h8v-6M186 98v6h8v-6" fill="#aab6bf"/></g><circle cx="163" cy="90" r="2.500" fill="#d1543f"/><circle cx="171" cy="90" r="2.500" fill="#f2b705"/><path d="M182 90h18" stroke="#8b98a3" stroke-width="2.500" stroke-linecap="round"/><path d="M168 109h8v4q0 2-4 2t-4-2ZM186 109h8v4q0 2-4 2t-4-2Z" fill="#fff6e3"/>
    <g class="ep-bg-move"><path d="M172 80q-5-6 0-12t0-10M184 80q-5-6 0-12t0-12" stroke="#fff" stroke-opacity=".55" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>
    <rect x="276" y="22" width="70" height="66" rx="2" fill="#22302b" stroke="#b07a48" stroke-width="4"/>${epRep(4,i=>`<path d="M286 ${34+i*13}h${[30,24,33,27][i]}M330 ${34+i*13}h7" stroke="#e9efe6" stroke-width="2.200" stroke-linecap="round"/>`)}<rect x="14" y="22" width="70" height="66" rx="2" fill="#2a1a12"/><rect x="18" y="26" width="62" height="58" fill="url(#epwin)"/><path d="M18 84V62h20V54h18v14h24v16Z" fill="#7fa3a8"/><path d="M49 26V84M18 54H80" stroke="#2a1a12" stroke-width="2.500"/>
    ${epLamp(98,30,'#3f7d49')}${epLamp(268,30,'#3f7d49')}
    <path d="M0 119H360V130H0Z" fill="#c08a55"/><path d="M0 119H360V122H0Z" fill="#e8b985"/><path d="M0 130H360V220H0Z" fill="#24493a"/>${epRep(18,i=>`<path d="M${i*21} 130V220" stroke="#183429" stroke-width="2"/>`)}`,
  beach:()=>`<rect width="360" height="220" fill="#3aa0a8"/>${epSky('epsk6',['#6fb3c4','#f3c58d','#ffd98f','#fff0c0'])}<rect width="360" height="92" fill="url(#epsk6)"/>${epSun(238,82,9)}<g class="ep-bg-move">${epCloud(108,34,.9,'#f6d9b4','#ffffff')}${epCloud(206,52,.6,'#f8cf9c','#fff6df')}${epCloud(20,48,.9,'#f0cfae','#ffffff')}${epCloud(290,28,.9,'#e8d3bd','#ffffff')}</g><rect y="90" width="360" height="54" fill="#1f7f8d"/><g class="ep-bg-move">${epRep(3,i=>`<path d="M-20 ${102+i*15}${epRep(10,()=>'q20-8 40 0')}" stroke="#bfe9e4" stroke-width="3" fill="none"/>`)}</g>${epRep(6,i=>`<rect x="${238-(11-i)*1.1}" y="${93+i*7}" width="${(11-i)*2.2}" height="2" rx="1" fill="#fff0c0" opacity="${.85-i*.1}"/>`)}<path d="M0 146Q180 130 360 146V220H0Z" fill="#e2b06a"/><path d="M150 90h60M160 90v40M200 90v40" stroke="#5d3a22" stroke-width="5"/>`,
  stage:()=>`<linearGradient id="epb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5b9a" stop-opacity=".75"/><stop offset="1" stop-color="#ff5b9a" stop-opacity="0"/></linearGradient><linearGradient id="epb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#f2b705" stop-opacity="0"/></linearGradient><linearGradient id="epb3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6bb6ff" stop-opacity=".75"/><stop offset="1" stop-color="#3d8fe0" stop-opacity="0"/></linearGradient>${epSky('epbg7',['#120a22','#2d1747','#4b2160'])}<rect width="360" height="140" fill="url(#epbg7)"/>
    <path d="M150 84l22-30h16l-9 20h20l-34 40 8-24h-20Z" transform="translate(5 -10)" fill="#f2b705" opacity=".28"/>
    <g class="ep-bg-move"><path d="M60 20L-10 170H110Z" fill="url(#epb1)"/><path d="M120 20L70 170H190Z" fill="url(#epb3)"/><path d="M180 20L128 170H232Z" fill="url(#epb2)"/><path d="M240 20L170 170H290Z" fill="url(#epb1)"/><path d="M300 20L250 170H370Z" fill="url(#epb3)"/></g>
    <path d="M0 6H360M0 18H360" stroke="#8d86a3" stroke-width="2.500"/><path d="M0 18${epRep(30,i=>`L${i*12+6} ${i%2?18:6}`)}" stroke="#6c6584" stroke-width="1.500" fill="none"/>${[60,120,180,240,300].map((x,i)=>`<path d="M${x-7} 18h14l3 9h-20Z" fill="#17121f" stroke="#0a0710" stroke-width="1.200"/><ellipse cx="${x}" cy="27" rx="8.500" ry="3" fill="${['#ffb3d2','#bfe0ff','#fff3c4'][[0,1,2,0,1][i]]}"/>`).join('')}
    ${[[22,1],[292,1],[104,0],[232,0]].map(a=>{const w=a[1]?48:26,h=a[1]?62:30,y=a[1]?72:98;return `<rect x="${a[0]}" y="${y}" width="${w}" height="${h}" rx="3" fill="#15101d" stroke="#07050b" stroke-width="1.800"/><rect x="${a[0]+3}" y="${y+3}" width="${w-6}" height="7" rx="1" fill="#f2b705"/>${a[1]?[[13,27],[35,27],[13,48],[35,48]].map(c=>`<circle cx="${a[0]+c[0]}" cy="${y+c[1]}" r="9" fill="#2c2338" stroke="#4b3f5e" stroke-width="1.500"/><circle cx="${a[0]+c[0]}" cy="${y+c[1]}" r="3" fill="#0e0a14"/>`).join(''):`<circle cx="${a[0]+13}" cy="${y+20}" r="7.500" fill="#2c2338" stroke="#4b3f5e" stroke-width="1.500"/>`}`;}).join('')}
    <g stroke="#0e0a14" stroke-width="1.500"><path d="M148 82v46M212 82v46" stroke="#a9a3ba" stroke-width="1.800"/><ellipse cx="148" cy="82" rx="15" ry="3" fill="#f2c84a"/><ellipse cx="212" cy="82" rx="15" ry="3" fill="#f2c84a"/><path d="M155 90h22v14h-22ZM183 90h22v14h-22Z" fill="#b3273d"/><ellipse cx="166" cy="90" rx="11" ry="3.500" fill="#f7efe2"/><ellipse cx="194" cy="90" rx="11" ry="3.500" fill="#f7efe2"/><circle cx="180" cy="114" r="18" fill="#b3273d"/><circle cx="180" cy="114" r="14.500" fill="#f7efe2"/><path d="M142 108h16v12h-16ZM202 106h18v18h-18Z" fill="#b3273d"/><ellipse cx="150" cy="108" rx="8" ry="2.800" fill="#f7efe2"/><ellipse cx="211" cy="106" rx="9" ry="3" fill="#f7efe2"/></g><path d="M183 104l-9 12h6l-3 9 10-13h-6l4-8Z" fill="#f2b705" stroke="#0e0a14" stroke-width="1"/>
    <path d="M0 130H360V152H0Z" fill="#2a1c3b"/><path d="M0 130H360V133H0Z" fill="#6d4b8c"/><path d="M0 152H360V220H0Z" fill="#08050d"/>${epRep(8,i=>`<path d="M${24+i*46} 150v5h14v-5q-7-5-14 0Z" fill="#17121f"/>`)}
    ${epRep(17,i=>`<path d="M${i*23-8} 222c0-22 6-24 7-32c-4-5-3-17 7-17s11 12 7 17c1 8 8 10 8 32Z" transform="translate(0 ${(i*7)%11})" fill="#120b1c" stroke="#3b2555" stroke-width="1"/>`)}`,
  santos:()=>`${epSky('epbg8',['#4f9fc9','#9ccfe0','#e9efd8'])}<rect width="360" height="104" fill="url(#epbg8)"/>${epSun(232,40,9)}<g class="ep-bg-move">${epCloud(104,24,.9,'#dcecf2','#ffffff')}${epCloud(20,44,.8,'#dcecf2','#ffffff')}${epCloud(290,30,.9,'#dcecf2','#ffffff')}</g>
    <path d="M0 96C30 74 60 70 92 82C120 66 150 72 176 88C200 80 214 84 232 94L240 104H0Z" fill="#5c9a7b"/><path d="M0 100C40 86 80 90 120 98L150 104H0Z" fill="#41785f"/>
    <path d="M0 102H360V134H0Z" fill="#2c8fa6"/>${epRep(3,i=>`<path d="M${i*24-10} ${111+i*8}${epRep(10,()=>'q18-5 38 0')}" stroke="#a9dde2" stroke-width="1.800" fill="none"/>`)}
    <g class="ep-fly"><g transform="translate(150 78)" stroke="#1a1216" stroke-width="1.200" stroke-linejoin="round"><path d="M0 18H84L76 29H10Z" fill="#a8322b"/><path d="M2 21H82" stroke="#e8685c" stroke-width="2"/><path d="M60 18V5H76V18Z" fill="#f4efe4"/><path d="M66 5V-2H72V5Z" fill="#f2b705"/>${[[8,'#3f7db5'],[20,'#e0a02c'],[32,'#4c9a62'],[44,'#c9573f']].map(b=>`<rect x="${b[0]}" y="10" width="11" height="8" fill="${b[1]}"/>`).join('')}<rect x="14" y="3" width="11" height="7" fill="#e8e2d4"/><rect x="26" y="3" width="11" height="7" fill="#8a4f98"/></g></g>
    <path d="M0 132H360V152H0Z" fill="#ecd3a0"/>${[34,326].map((x,k)=>`<path d="M${x-3} 150C${x-6} 112 ${x+2} 80 ${x+(k?-6:6)} 52" stroke="#1a1216" stroke-width="9" fill="none"/><path d="M${x-3} 150C${x-6} 112 ${x+2} 80 ${x+(k?-6:6)} 52" stroke="#8a5a34" stroke-width="6" fill="none"/>${[-40,-26,-8,12,28,42].map(d=>`<path d="M${x+(k?-6:6)} 52Q${x+(k?-6:6)+d*.6} ${32+Math.abs(d)*.15} ${x+(k?-6:6)+d} ${50+Math.abs(d)*.5}Q${x+(k?-6:6)+d*.45} ${44+Math.abs(d)*.2} ${x+(k?-6:6)} 52Z" fill="${d%4?'#3f8a50':'#2d6b3d'}" stroke="#1a1216" stroke-width="1.200"/>`).join('')}`).join('')}
    <path d="M0 150H360V220H0Z" fill="#d9d4c7"/><path d="M0 150H360V153H0Z" fill="#8f897b"/>${epRep(7,i=>`<path d="M${i*60-20} 176q15-14 30 0t30 0v10q-15 14-30 0t-30 0Z" fill="#3a3a40"/>`)}`,
  shop:()=>`${epLampDef}${epSky('epbg9',['#3a2350','#5a3473'])}<rect width="360" height="150" fill="url(#epbg9)"/>
    ${epRep(4,i=>{const x=[16,64,252,300][i];return `<rect x="${x}" y="28" width="42" height="42" fill="${['#c9573f','#2f7f86','#e0a02c','#7fa85a'][i]}" stroke="#1a1216" stroke-width="1.800"/><circle cx="${x+21}" cy="49" r="13" fill="#17131c"/><circle cx="${x+21}" cy="49" r="4.500" fill="${['#f2d9a0','#e8685c','#2f5f8f','#f2b705'][i]}"/>`;})}
    <rect x="116" y="14" width="128" height="26" rx="4" fill="#17101f" stroke="#1a1216" stroke-width="1.500"/><rect x="119" y="17" width="122" height="20" rx="3" fill="none" stroke="#ff7aa8" stroke-width="1.400"/><text x="180" y="32" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#ffd9e6">Record shop</text>
    <g transform="translate(180 74)"><circle r="30" fill="#0f0c14" stroke="#1a1216" stroke-width="1.500"/>${[26,22,18,14].map(r=>`<circle r="${r}" fill="none" stroke="#332b40" stroke-width="1.100"/>`).join('')}<path d="M-22-14A26 26 0 0 1-6-25M22 14A26 26 0 0 1 6 25" stroke="#8a7fa0" stroke-width="2" fill="none" stroke-linecap="round"/><circle r="10" fill="#f2b705"/><circle r="2" fill="#0f0c14"/><path d="M34-28L38-22L16 4" stroke="#1a1216" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M34-28L38-22L16 4" stroke="#d7dce4" stroke-width="2.800" fill="none" stroke-linejoin="round"/></g>
    ${epLamp(104,24,'#d1543f')}${epLamp(256,24,'#d1543f')}
    <path d="M0 112H360V126H0Z" fill="#a8703f"/><path d="M0 112H360V115H0Z" fill="#d79a60"/>${epRep(40,i=>`<rect x="${i*9.2}" y="${100+(i*5)%4}" width="7" height="14" fill="${['#c9573f','#f0e3c8','#2f7f86','#e0a02c','#5c4a8f','#7fa85a'][(i*5)%6]}" stroke="#1a1216" stroke-width=".7"/>`)}
    <path d="M0 126H360V220H0Z" fill="#5f3a22"/>${epRep(6,i=>`<rect x="${i*62-6}" y="134" width="54" height="70" rx="2" fill="#754a2c" stroke="#3a2114" stroke-width="1.500"/>`)}`,
  studio:()=>`${epSky('epbg10',['#1d2c3f','#2f4a63'])}<rect width="360" height="150" fill="url(#epbg10)"/>${epRep(3,r=>epRep(13,i=>`<path d="M${i*28+2} ${r*30+4}h24v24h-24Z" fill="${(i+r)%2?'#263a50':'#2c435c'}"/><path d="M${i*28+2} ${r*30+4}l12 12 12-12M${i*28+14} ${r*30+16}v12" stroke="#1b2a3b" stroke-width="1.200" fill="none"/>`))}
    <rect x="104" y="22" width="152" height="68" rx="3" fill="#12100f" stroke="#1a1216" stroke-width="2"/><rect x="108" y="26" width="144" height="60" fill="#6b4630"/><path d="M108 26H252V86H108Z" fill="#ffcf7a" opacity=".16"/>${epRep(8,i=>`<path d="M${112+i*19} 26v60" stroke="#573722" stroke-width="1.500"/>`)}
    <g stroke="#1a1216" stroke-width="1.400"><path d="M180 86V60" stroke="#c4c9d2" stroke-width="2.200"/><rect x="172" y="38" width="16" height="24" rx="8" fill="#aeb6c2"/><path d="M172 48h16" /><path d="M168 46v8a12 12 0 0 0 24 0v-8" fill="none" stroke="#59626e" stroke-width="2"/></g><path d="M175 42v5M179 41v6M183 41v6" stroke="#6f7986" stroke-width="1.200"/><circle cx="196" cy="50" r="11" fill="#17131c" opacity=".55" stroke="#1a1216" stroke-width="1.500"/>
    <g transform="translate(222 40) rotate(12)" stroke="#1a1216" stroke-width="1.300"><path d="M0 22C-6 24-7 36 0 40C5 44 14 43 16 37C19 30 13 25 11 20C8 17 4 18 0 22Z" fill="#d1543f"/><path d="M6 24L3-12h4l3 34Z" fill="#c99a62"/><rect x="1" y="-18" width="8" height="8" rx="2" fill="#3a2114"/></g>
    <g><rect x="122" y="6" width="40" height="13" rx="3" fill="#d6342a" stroke="#1a1216" stroke-width="1.500"/><text x="142" y="15.500" text-anchor="middle" font-family="Arial,sans-serif" font-size="8" font-weight="700" fill="#fff">On air</text></g>
    ${[60,276].map(x=>`<rect x="${x}" y="62" width="26" height="42" rx="2" fill="#17141a" stroke="#0a090c" stroke-width="1.500"/><circle cx="${x+13}" cy="74" r="5" fill="#8b93a0"/><circle cx="${x+13}" cy="91" r="9" fill="#f2b705"/><circle cx="${x+13}" cy="91" r="4" fill="#17141a"/>`).join('')}
    <path d="M30 104H330L352 134H8Z" fill="#39414d" stroke="#1a1216" stroke-width="1.800" stroke-linejoin="round"/>${epRep(22,i=>`<path d="M${50+i*12} 110v16" stroke="#1c2129" stroke-width="2"/><rect x="${47.5+i*12}" y="${112+(i*7)%10}" width="5" height="4" rx="1" fill="${i%5===0?'#f2b705':'#d7dce4'}"/><circle cx="${50+i*12}" cy="107.500" r="1.200" fill="${['#5fd08a','#ffcf5a','#ff6a5a'][i%3]}"/>`)}<path d="M0 134H360V220H0Z" fill="#191d24"/><path d="M0 134H360V138H0Z" fill="#754a2c"/>`,
  bar:()=>`${epLampDef}<rect width="360" height="150" fill="#3f2a22"/>${epRep(11,r=>epRep(14,i=>`<rect x="${i*28-(r%2?14:0)}" y="${r*13}" width="26" height="11" fill="${['#4d3329','#56392d','#472f26'][(i*2+r)%3]}"/>`))}
    <path d="M100 36H260V104H100Z" fill="#1a1012"/>${epRep(9,i=>`<path d="M${100+i*18} 36q9 34 0 68h12q8-34 0-68Z" fill="#8f2430"/><path d="M${102+i*18} 38q7 32 0 64" stroke="#c94a50" stroke-width="1.500" fill="none"/>`)}<path d="M96 30H264V40H96Z" fill="#5a1520"/>
    <path d="M150 20L118 104H242L210 20Z" fill="#ffe08a" opacity=".22"/><rect x="142" y="12" width="76" height="10" rx="2" fill="#17131c"/>${[152,172,190,208].map((x,i)=>`<circle cx="${x}" cy="22" r="4.500" fill="${['#ff8f6a','#ffe9a8','#ffe9a8','#ff8f6a'][i]}"/>`).join('')}
    <g stroke="#1a1216" stroke-width="1.300"><path d="M180 104V64" stroke="#c4c9d2" stroke-width="2"/><path d="M172 104h16" stroke="#c4c9d2" stroke-width="3"/><path d="M175 54h10l-2 12h-6Z" fill="#3c434e"/><circle cx="180" cy="53" r="6" fill="#aeb6c2"/><path d="M196 92h26v14h-26Z" fill="#17131c"/><circle cx="209" cy="99" r="5" fill="#3b3248"/><g transform="translate(140 74) rotate(-10)"><path d="M0 14C-6 16-7 28 0 32C5 35 14 34 16 29C18 23 13 18 11 13C8 10 4 10 0 14Z" fill="#e0a02c"/><path d="M6 16L4-14h3l3 30Z" fill="#8a5a34"/><rect x="2" y="-19" width="7" height="7" rx="1.500" fill="#2a1a12"/></g></g>
    ${epLamp(72,34,'#2f7f56')}${epLamp(288,34,'#2f7f56')}
    <g><rect x="14" y="50" width="62" height="32" rx="4" fill="#140d12" stroke="#1a1216"/><path d="M22 58h10l-5 8v8M22 58l5 8M24 75h7" stroke="#ff7aa8" stroke-width="2" fill="none" stroke-linecap="round"/><text x="40" y="72" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#8fe0ff">Bar</text></g>
    <rect x="286" y="52" width="62" height="5" fill="#8a5a34" stroke="#1a1216"/>${epRep(5,i=>`<path d="M${290+i*12} 52V38l2-4v-6h4v6l2 4v14Z" fill="${['#3f7a48','#b8622c','#8f2430','#c9a13f','#2f6f86'][i]}" stroke="#1a1216" stroke-width="1"/>`)}<rect x="286" y="82" width="62" height="5" fill="#8a5a34" stroke="#1a1216"/>
    <path d="M86 104H274L284 118H76Z" fill="#8a5a34"/><path d="M76 118H284V128H76Z" fill="#5f3a22"/><path d="M0 128H360V220H0Z" fill="#2a1a14"/><path d="M0 128H360V131H0Z" fill="#6b4630"/>${epRep(8,i=>`<path d="M${i*52-10} 131L${i*66-60} 220" stroke="#1d110d" stroke-width="2"/>`)}`,
  tv:()=>`<radialGradient id="epcand"><stop offset="0" stop-color="#ffdf96" stop-opacity=".9"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>${epSky('epbg12',['#241038','#4a1f4f','#7a3350'])}<rect width="360" height="150" fill="url(#epbg12)"/>
    ${epRep(10,i=>`<path d="M${i*40-10} 0q14 60 0 126h26q12-64 0-126Z" fill="#5a1c3c"/><path d="M${i*40-4} 0q12 60 0 126" stroke="#8f3a5c" stroke-width="1.600" fill="none"/>`)}
    <path d="M180 128C112 128 98 60 118 14H242C262 60 248 128 180 128Z" fill="#1c0f2a" stroke="#f2b705" stroke-width="2.500"/><g class="ep-bg-move"><path d="M160 14L130 124H190Z" fill="#ffe08a" opacity=".16"/><path d="M204 14L176 124H236Z" fill="#ff9ab8" opacity=".14"/></g>${epRep(18,i=>`<circle cx="${122+(i*37)%116}" cy="${20+(i*23)%60}" r="${i%3?1:1.700}" fill="#ffe9a8"/>`)}
    ${[[128,72,0],[222,72,1]].map(a=>`<g transform="translate(${a[0]} ${a[1]}) rotate(${a[2]?14:-14}) scale(.95)" stroke="#1a1216" stroke-width="1.500"><path d="M2 20C-8 22-10 38 2 44C10 48 20 44 20 35C20 29 15 28 16 22C18 12 6 10 2 20Z" fill="#d79a4a"/><circle cx="8" cy="27" r="4.500" fill="#2a1710"/><path d="M6 24L4-18h5l2 42Z" fill="#5f3a22"/><rect x="2" y="-26" width="9" height="10" rx="2" fill="#2a1710"/><path d="M3 37h11" stroke="#2a1710" stroke-width="2.500"/></g>`).join('')}
    <g stroke="#1a1216" stroke-width="1.400"><path d="M180 112V62" stroke="#c4c9d2" stroke-width="2.200"/><path d="M170 112h20" stroke="#c4c9d2" stroke-width="3"/><path d="M175 52h10l-2 12h-6Z" fill="#3c434e"/><circle cx="180" cy="51" r="6.500" fill="#c4c9d2"/><path d="M166 116h28M170 98h20v5h-20Z" fill="#8a5a34"/></g>
    ${[[106,112],[118,117],[242,117],[254,112],[70,114],[290,114],[84,118],[276,118]].map((c,i)=>`<circle cx="${c[0]}" cy="${c[1]-13}" r="13" fill="url(#epcand)"/><rect x="${c[0]-3}" y="${c[1]-9}" width="6" height="${13+i%3}" fill="#fff3dc" stroke="#1a1216" stroke-width=".9"/><path d="M${c[0]} ${c[1]-18}q4 5 0 8q-4-3 0-8Z" fill="#ffb63d"/>`).join('')}
    <path d="M0 124H360V134H0Z" fill="#a8703f"/><path d="M0 124H360V127H0Z" fill="#e0a868"/><path d="M0 134H360V220H0Z" fill="#170b1c"/>${epRep(17,i=>`<path d="M${i*23-8} 222c0-22 6-24 7-32c-4-5-3-17 7-17s11 12 7 17c1 8 8 10 8 32Z" transform="translate(0 ${(i*7)%11})" fill="#0f0714" stroke="#4a2450" stroke-width="1"/>`)}`,
  skatepark:()=>`${epSky('epbg14',['#3b4f8f','#9a6aa0','#f08f6a','#ffd08a'])}<rect width="360" height="112" fill="url(#epbg14)"/>${epSun(196,92,10)}<g class="ep-bg-move">${epCloud(108,34,.9,'#b8708f','#ffc0a0')}${epCloud(216,22,.8,'#8a5f9a','#e0a0b0')}${epCloud(20,26,.9,'#8a5f9a','#e0a0b0')}${epCloud(290,50,.9,'#d9826f','#ffd0a0')}</g>
    <path d="M0 98H360V114H0Z" fill="#3f6f94"/><path d="M168 102h56M178 107h36" stroke="#ffd9a0" stroke-width="1.800" stroke-linecap="round"/>${[[36,62,30],[300,54,34],[264,74,22],[78,76,20]].map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${100-b[1]}" fill="#4a3a63"/>${epRep(8,i=>`<rect x="${b[0]+4+(i%3)*(b[2]/3.4)}" y="${b[1]+5+Math.floor(i/3)*9}" width="3.500" height="4" fill="${i%3?'#ffcf7a':'#6b5a86'}"/>`)}`).join('')}
    <path d="M0 112H360V220H0Z" fill="#b9b3b0"/><path d="M0 104C40 106 70 112 92 134C112 152 250 152 270 134C290 112 320 106 360 104V152H0Z" fill="#d8d2cc" stroke="#1a1216" stroke-width="1.800"/><path d="M92 134C112 152 250 152 270 134C284 150 270 172 180 172S76 150 92 134Z" fill="#9a94a0"/><path d="M0 104C40 106 70 112 92 134M360 104C320 106 290 112 270 134" stroke="#f2b705" stroke-width="3.500" fill="none"/>
    <path d="M14 118l16-6 6 14 14-8 4 16-24 6Z" fill="#d6437a"/><path d="M310 114l20 2-6 10 18 4-14 12-18-8Z" fill="#2fa0a0"/><path d="M296 128q8-10 14 0t14 0" stroke="#f2b705" stroke-width="3" fill="none"/>
    <g class="ep-fly"><g transform="translate(158 40) rotate(-16)" stroke="#1a1216" stroke-width="1.300" stroke-linejoin="round" stroke-linecap="round"><path d="M-2 45C6 49 36 49 46 44" stroke="#1a1216" stroke-width="6" fill="none"/><path d="M-2 45C6 49 36 49 46 44" stroke="#d1543f" stroke-width="3.500" fill="none"/><circle cx="8" cy="51" r="3.200" fill="#fff3dc"/><circle cx="35" cy="51" r="3.200" fill="#fff3dc"/><path d="M12 45L10 33L20 25L26 27L19 35L20 45Z" fill="#2f4a78"/><path d="M34 45L36 34L27 26L22 30L29 37L28 45Z" fill="#3d5f96"/><path d="M17 28L20 10L31 10L30 28Z" fill="#f2b705"/><path d="M21 13L6 6L2 10M30 13L43 4L47 7" stroke="#1a1216" stroke-width="5.500" fill="none"/><path d="M21 13L6 6L2 10M30 13L43 4L47 7" stroke="#b4714a" stroke-width="3.200" fill="none"/><circle cx="26" cy="3" r="6.500" fill="#b4714a"/><path d="M19 2C18-7 34-7 33 2L37 3H19Z" fill="#a8322b"/></g></g>`
};
function epCast(ep,w){return w==='a'?{name:'Alexandre',look:'alexandre'}:ep.cast[w];}
// mood = expressão de quem está em destaque: n normal, h contente, w preocupado, a bravo, s surpreso
function epStage(ep,w,talker,mood){
  const o=w||'o',r=epCast(ep,o);
  return `<div class="ep-stage"><svg class="bg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(EP_SCENE[ep.scene]||EP_SCENE.airport)()}</svg>
    ${chrDraw('alexandre','l '+(talker&&talker!=='a'?'quiet':''),false,talker==='a'?mood:'n')}${chrDraw(r.look,'r '+(talker==='a'?'quiet':''),true,talker&&talker!=='a'?mood:'n')}
    ${talker?(talker==='a'?'<span class="ep-name l">Alexandre</span>':`<span class="ep-name r">${esc(r.name)}</span>`):''}</div>`;
}

/* ---------- áudio ---------- */
const epAudio=new Audio();epAudio.preload='auto';
let epEnd=null,epRaf=0,epPlayId=0;
function epTalk(on){
  document.querySelectorAll('.ep-who').forEach(n=>n.classList.toggle('talk',on&&!!E.talker&&n.classList.contains(E.talker==='a'?'l':'r')));
  const b=document.querySelector('.ep-big');if(b)b.classList.toggle('talk',on);
}
function epStopAudio(){
  epPlayId++;cancelAnimationFrame(epRaf);epEnd=null;
  try{epAudio.pause();}catch(e){}
  if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();
  radioDuck(false);epTalk(false);
}
function epPlay(id,text,opt){
  opt=opt||{};epStopAudio();
  const me=epPlayId;
  const words=()=>opt.lit?document.querySelectorAll('.ep-en span'):[];
  const finish=()=>{if(me!==epPlayId)return;cancelAnimationFrame(epRaf);words().forEach(w=>w.classList.add('lit'));radioDuck(false);epTalk(false);if(opt.end)opt.end();};
  epAudio.src=EP_VOICE+id+'.mp3'+EP_VOZ_V;epAudio.playbackRate=opt.rate||1;
  epAudio.onended=finish;
  // Se o arquivo não carregar, cai na voz do próprio navegador.
  epAudio.onerror=()=>{if(me!==epPlayId)return;if(hasSpeech)speak(text,opt.rate||1);finish();};
  epAudio.onplaying=()=>{
    if(me!==epPlayId)return;
    radioDuck(true);epTalk(true);
    const ws=[...words()],len=ws.map(w=>w.textContent.length+2),tot=len.reduce((a,b)=>a+b,0);
    ws.forEach(w=>w.classList.remove('lit'));
    const f=()=>{
      if(me!==epPlayId)return;
      const k=epAudio.duration?epAudio.currentTime/epAudio.duration:0;let acc=0;
      ws.forEach((w,i)=>{if(k*1.08>=acc/tot)w.classList.add('lit');acc+=len[i];});
      epRaf=requestAnimationFrame(f);
    };
    if(ws.length)f();
  };
  const p=epAudio.play();
  // O navegador pode bloquear som antes do primeiro toque: a frase aparece e o botão Ouvir resolve.
  if(p)p.catch(()=>{if(me===epPlayId)finish();});
}

/* ---------- progresso ---------- */
function epS(){if(!S.ep||typeof S.ep!=='object')S.ep=epFresh();
  // Os episódios foram reescritos: recomeça a temporada e guarda os dias já feitos. XP e sequência não mudam.
  if(S.ep.v!==EP_SEASON)S.ep=Object.assign(epFresh(),{days:S.ep.days||[]});
  if(S.ep.cur&&S.ep.cur.v!==3)S.ep.cur=null;
  for(const k in epFresh())if(S.ep[k]===undefined)S.ep[k]=epFresh()[k];return S.ep;}
function epNextN(){const d=epS().done;for(let i=0;i<EPS.length;i++)if(!d[i])return i;return -1;}
function epDue(except){const p=epS().ph,t=ymd();return Object.keys(p).filter(k=>p[k].due<=t&&+k.split(':')[0]!==except&&EPS[+k.split(':')[0]]);}
function epSpoken(){const p=epS().ph;return Object.keys(p).filter(k=>p[k].v).length;}
function epPhrase(k){const [n,i]=k.split(':').map(Number);return {n,i,ep:EPS[n],it:EPS[n].speak[i]};}
function epGain(x){const c=S.ep.cur;c.xp+=x;S.xp=(S.xp||0)+x;}

/* ---------- tela inicial ---------- */
function vEpHome(){
  const d=epS(),nx=epNextN(),today=ymd(),streak=currentStreak();
  const n=epSel!=null?epSel:(d.cur&&d.cur.n>=0?d.cur.n:nx),ep=n>=0?EPS[n]:null,c=d.cur;
  const now=new Date(),dow=(now.getDay()+6)%7;
  const week=['S','T','Q','Q','S','S','D'].map((l,i)=>{const k=addDays(i-dow);const on=d.days.includes(k)||S.history.some(h=>h.date===k);return `<span class="${on?'on':''} ${i===dow?'now':''}">${l}</span>`;}).join('');
  const y=now.getFullYear(),cnt=d.days.filter(k=>k.startsWith('2027')).length;
  const goal=y<2027?'Aquecendo para 2027':`Meta 2027: ${cnt} ${cnt===1?'dia':'dias'}`;
  const due=epDue(-1).length;
  const seas=Math.ceil(EPS.length/EP_PER),sea=epSea!=null?epSea:Math.floor((n>=0?n:EPS.length-1)/EP_PER);
  const seaTabs=seas>1?`<div class="ep-seas">${Array.from({length:seas},(_,i)=>`<button class="${i===sea?'on':''}" data-act="epSeason" data-arg="${i}" aria-pressed="${i===sea}">Temporada ${i+1}</button>`).join('')}</div>`:'';
  let card;
  if(ep){
    const going=c&&c.n===n,did=d.done[n];
    card=`<div class="ep-card">${epStage(ep,'o','')}<div class="ep-body">
      <div class="muted small">Episódio ${n+1}: ${esc(ep.pt)}</div><h1>${esc(ep.title)}</h1><p class="rc">${esc(ep.recap)}</p>
      <div class="ep-steps">${(epDue(n).length?[`Rever ${Math.min(4,epDue(n).length)}`]:[]).concat(['Ouvir','Falar','Truque','Jogar','Cena','Quiz 013']).map((t,k)=>`<span><i>${k+1}</i>${t}</span>`).join('')}</div>
      <button class="btn" data-act="epStart" data-arg="${n}">${going?'Continuar episódio':did?'Ver de novo':'Começar episódio'}</button></div></div>`;
  }else{
    card=`<div class="ep-card">${epStage(EPS[EPS.length-1],'o','')}<div class="ep-body"><h1>Temporada ${Math.ceil(EPS.length/EP_PER)} completa</h1><p class="rc">Você viu os ${EPS.length} episódios. ${due?`Tem ${due} ${due===1?'frase esperando':'frases esperando'} revisão hoje.`:'As frases voltam para revisão nos próximos dias. Toque num número para ver de novo.'}</p>
      ${due?'<button class="btn" data-act="epReview">Rever frases</button>':'<button class="btn" data-act="goMap">Jogar no mapa</button>'}</div></div>`;
  }
  return `<div class="epv">
    <div class="ep-top"><b>${goal}</b><span class="flame"><span class="${streak?'f':''}">🔥</span> ${streak}</span></div>
    <div class="ep-week" aria-label="Dias desta semana">${week}</div>
    ${card}
    ${seaTabs}<div class="ep-season" aria-label="Episódios da temporada ${sea+1}">${EPS.slice(sea*EP_PER,(sea+1)*EP_PER).map((e,k)=>{const i=sea*EP_PER+k,open=nx<0||i<=nx||d.done[i];return `<button class="${i===n?'sel':d.done[i]?'done':open?'':'off'}" data-act="epPick" data-arg="${i}" ${open?'':'disabled'} aria-label="Episódio ${i+1}${open?'':' (bloqueado)'}">${i+1}</button>`;}).join('')}</div>
    <div class="ep-links"><span><strong>${epSpoken()}</strong>${epSpoken()===1?'frase falada':'frases faladas'}</span><button class="btn link" data-act="goMap">${S.session?'Mapa: partida aberta':'Mapa de fases'}</button></div>
  </div>`;
}

/* ---------- episódio ---------- */
function epEnter(){epStopAudio();epRecStop();clearTimeout(E.timer);clearTimeout(E.go);E={};}
function epSteps(c){return c.n<0?['rever']:(c.rv&&c.rv.length?['rever']:[]).concat(['ouvir','falar','truque','jogar','cena','banda']);}
// Partes do ouvir: 0 palavras, 1 cena sem legenda, 2 e 3 perguntas, da 4 em diante uma fala por vez.
const EP_L0=4;
function epLen(c,s){
  if(s==='ouvir')return EP_L0+EPS[c.n].lines.length;
  if(s==='falar')return (c.q||EPS[c.n].speak).length;
  if(s==='truque')return EPS[c.n].build.length;
  if(s==='jogar')return c.gt||6;
  if(s==='cena')return EPS[c.n].speak.length*2;
  if(s==='banda')return EPS[c.n].band.length;
  return c.rv.length;
}
function epBar(c){
  const st=epSteps(c),at=st.indexOf(c.step);
  return `<div class="ep-bar"><button class="ep-x" data-act="epExit" aria-label="Sair do episódio">×</button>
    <div class="ep-seg">${st.map((s,i)=>`<span><i style="width:${i<at?100:i>at?0:Math.min(100,Math.max(0,c.i)/epLen(c,s)*100)}%"></i></span>`).join('')}</div><span class="ep-xp">+${c.xp} XP</span></div>`;
}
function vEp(){
  const c=epS().cur;
  if(!c||(c.n>=0&&!EPS[c.n])){view='home';return vEpHome();}
  if(c.step==='ouvir')return epVListen(c);
  if(c.step==='cena'&&!E.on)return epVSceneIntro(c);
  if(['falar','rever','truque','cena'].includes(c.step))return epVSpeak(c);
  if(c.step==='jogar')return epVGame(c);
  if(c.step==='banda')return epVBand(c);
  return epVEnd(c);
}
function epGo(step){
  const c=S.ep.cur;epEnter();
  c.step=step;c.i=step==='falar'||step==='truque'?-1:0;
  if(step==='falar'){c.q=EPS[c.n].speak.map((_,i)=>i);c.again=[];}
  if(step==='cena'){c.tm=[0,0];c.miss=[];}
  if(step==='jogar'){epGameSetup(c);}
  if(step==='fim')epFinish(c);
  touch();save();render();window.scrollTo(0,0);epAuto();
}
function epNextStep(){const c=S.ep.cur,st=epSteps(c),k=st.indexOf(c.step)+1;epGo(st[k]||'fim');}
function epAdvance(){
  const c=S.ep.cur;epEnter();c.i++;
  if(c.i>=epLen(c,c.step)){epNextStep();return;}
  touch();save();render();epAuto();
}
// Toca sozinho o áudio da tela que acabou de abrir.
function epAuto(){
  const c=S.ep.cur;if(!c||view!=='ep')return;
  if(c.step==='ouvir'&&c.i===1)epBlind(0);
  else if(c.step==='ouvir'&&c.i>=EP_L0)epHear();
  else if(c.step==='falar'&&c.i>=0)epHearThem();
  else if(c.step==='rever')epHearThem();
  else if(c.step==='banda')epHearBand();
}

/* 1. Ouvir */
function epWords(t){return t.split(' ').map(w=>`<span>${esc(w)}</span>`).join(' ');}
function epVListen(c){
  const ep=EPS[c.n],L=ep.lines;
  if(c.i===0)return `<div class="epv">${epBar(c)}<div class="ep-mid"><div><h1 style="margin:0 0 4px">Antes da cena</h1><p class="muted">Toque para ouvir e repita em voz alta.</p></div>
    <div class="ep-words">${ep.words.map((w,k)=>`<button data-act="epWord" data-arg="${k}"><strong lang="en">${esc(w.en)}</strong><span>${esc(w.pt)}</span></button>`).join('')}</div></div>
    <div class="ep-end"><button class="btn" data-act="epAdvance">Ouvir a cena</button></div></div>`;
  if(c.i===1){
    const k=E.bl||0,l=L[k];E.talker=l.w;
    return `<div class="epv">${epBar(c)}${epStage(ep,epOther(L,k),l.w,l.m).replace('ep-stage','ep-stage big')}
      <div class="ep-say"><div class="muted small">Só ouça, sem legenda. Tente descobrir:</div><p><strong>${esc(ep.quiz[0].q)}</strong></p></div>
      <div class="ep-dots">${L.map((_,i)=>`<i class="${i<=k?'on':''}"></i>`).join('')}</div>
      <div class="ep-end">${E.blEnd?'<button class="btn" data-act="epAdvance">Responder</button><button class="btn link" data-act="epBlindAgain">Ouvir a cena de novo</button>':'<button class="btn ghost" data-act="epAdvance">Já entendi</button>'}</div></div>`;
  }
  if(c.i>=EP_L0){
    const at=c.i-EP_L0,l=L[at],o=epOther(L,at);E.talker=l.w;
    return `<div class="epv">${epBar(c)}${epStage(ep,o,l.w,l.m).replace('ep-stage','ep-stage big')}
      <div class="ep-say"><p class="ep-en" lang="en">${epWords(l.en)}</p>${epTr?`<p class="muted">${esc(l.pt)}</p>`:'<p class="muted small">Agora com legenda. Fale junto com a voz.</p>'}</div>
      <div class="ep-tools"><button data-act="epHear">Ouvir de novo</button><button data-act="epSlow">Devagar</button><button class="${epTr?'on':''}" data-act="epTrad" aria-pressed="${epTr}">Tradução</button></div>
      <div class="ep-end"><button class="btn" data-act="epAdvance">${at===L.length-1?'Entendi a cena':'Próxima fala'}</button></div></div>`;
  }
  const q=ep.quiz[c.i-2];
  if(!E.opts)E.opts=shuffle(q.o);
  return `<div class="epv">${epBar(c)}<div class="ep-mid"><div class="muted small">Você pegou a história?</div><p class="q">${esc(q.q)}</p>
    <div class="opts">${E.opts.map((o,k)=>`<button class="opt ${E.sel!=null?(o===q.o[0]?'right':k===E.sel?'wrong':''):''}" data-act="epQuiz" data-arg="${k}" ${E.sel!=null?'disabled':''}>${esc(o)}</button>`).join('')}</div></div>
    <div class="ep-end">${E.sel!=null?'<button class="btn" data-act="epAdvance">Continuar</button>':''}</div></div>`;
}
function epHear(rate){const c=S.ep.cur,l=EPS[c.n].lines[c.i-EP_L0];if(l)epPlay(`e${c.n+1}l${c.i-EP_L0}`,l.en,{lit:true,rate});}
// Quem aparece à direita: o último personagem que falou com o Alexandre.
function epOther(L,at){for(let k=at;k>=0;k--)if(L[k].w!=='a')return L[k].w;return 'o';}
// Toca a cena inteira, uma fala atrás da outra, sem mostrar o texto.
function epBlind(k){
  const c=S.ep.cur,L=EPS[c.n].lines;
  if(k>=L.length){E.blEnd=true;render();return;}
  E.bl=k;render();
  epPlay(`e${c.n+1}l${k}`,L[k].en,{end:()=>{E.timer=setTimeout(()=>epBlind(k+1),350);}});
}
function epQuiz(k){
  const c=S.ep.cur,q=EPS[c.n].quiz[c.i-2];if(E.sel!=null)return;
  E.sel=k;const ok=E.opts[k]===q.o[0];c.tot++;if(ok){c.ok++;epGain(10);}
  sfx(ok?'ok':'bad');touch();save();render();
}

/* 2. Falar (e 4. Rever) */
const EP_NUM={zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',twelve:'12',fifty:'50',thirteen:'13',twenty:'20',thirty:'30'};
// Palavras de som igual ou quase igual não contam como erro: o microfone escolhe uma delas ao acaso.
const EP_SAME={junior:'jr',too:'2',to:'2',for:'4',hear:'here',their:'there',by:'buy',bye:'buy',dad:'dad',wifi:'wifi',okay:'ok',favourite:'favorite'};
function epTok(s){return norm(String(s).replace(/wi[- ]?fi/ig,'wifi').replace(/goodnight/ig,'good night').replace(/-/g,' ')).split(' ').filter(Boolean).map(w=>EP_NUM[w]||EP_SAME[w]||w);}
// Compara o que foi dito com uma resposta aceita (maior sequência em comum).
function epMatch(said,target){
  const a=epTok(said),words=target.split(' ').map(w=>({w,t:epTok(w)})),b=words.flatMap(x=>x.t);
  const m=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)m[i][j]=a[i]===b[j]?m[i+1][j+1]+1:Math.max(m[i+1][j],m[i][j+1]);
  const hit=new Array(b.length).fill(false);let i=0,j=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){hit[j]=true;i++;j++;}else if(m[i+1][j]>=m[i][j+1])i++;else j++;}
  let p=0;words.forEach(x=>{x.ok=x.t.every((_,k)=>hit[p+k]);p+=x.t.length;});
  const n=hit.filter(Boolean).length;
  // "not", "never" e "cannot" mudam o sentido: precisam bater dos dois lados.
  const neg=l=>l.filter(w=>w==='not'||w==='cannot'||w==='never').length;
  return {score:b.length?n/b.length:0,extra:a.length-n,neg:neg(a)===neg(b),words,target};
}
function epJudge(list,it,typed){
  let best=null;
  list.forEach(said=>it.say.forEach(t=>{
    const r=epMatch(said,t);r.said=said;
    r.pass=r.neg&&(typed?r.score===1&&r.extra===0:r.score>=(r.words.length<=4?1:.8)&&r.extra<=3);
    const v=(r.pass?10:0)+r.score-r.extra*.02;if(!best||v>best.v){r.v=v;best=r;}
  }));
  return best;
}
const EP_MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4Z"/><path d="M5 11h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11Z"/></svg>';
const EP_SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z"/><path d="M15.5 8a5 5 0 0 1 0 8v-2.3a3 3 0 0 0 0-3.4ZM15.5 4a9 9 0 0 1 0 16v-2.2a7 7 0 0 0 0-11.6Z"/></svg>';
function epCurPhrase(c){
  if(c.step==='rever')return Object.assign(epPhrase(c.rv[c.i]),{a:'s'});
  if(c.step==='truque')return {n:c.n,i:c.i,ep:EPS[c.n],it:EPS[c.n].build[c.i],a:'b'};
  const i=c.step==='cena'?c.i%EPS[c.n].speak.length:c.q[c.i];
  return {n:c.n,i,ep:EPS[c.n],it:EPS[c.n].speak[i],a:'s'};
}
function epVSpeak(c){
  if(c.i<0){
    E.talker='';
    const t=c.step==='truque';
    return `<div class="epv">${epBar(c)}${epStage(EPS[c.n],'o','')}<div class="ep-mid"><h1 style="margin:0">${t?'O truque':'Agora é você'}</h1>${t?`<div class="ep-tip">${md(EPS[c.n].tip)}</div><p>Agora use o truque em três frases que você ainda não ouviu.</p>`:'<p>Você é o Alexandre. Alguém fala em inglês e você responde em voz alta, antes de ver a resposta. O que não sair volta no fim.</p>'}</div>
      <div class="ep-end"><button class="btn" data-act="epAdvance">${t?'Montar frases':'Estou pronto'}</button></div></div>`;
  }
  const p=epCurPhrase(c),it=p.it,r=E.res;
  const write=E.write||!EP_REC,scene=c.step==='cena',round2=scene&&c.i>=EPS[c.n].speak.length,them=it.them;
  E.talker=r||!them?'a':it.w;
  let mid,end='';
  if(r){
    mid=`<p class="ep-res" lang="en">${r.words.map(x=>`<span class="${x.ok||r.pass?'y':'n'}">${esc(x.w)}</span>`).join(' ')}</p>
      <p class="ep-hear" role="status">${r.pass?(r.score<1?'Deu para entender muito bem!':esc(phrase('ok'))):r.score<.4?'Entendi: "'+esc(r.said)+'". Ouça a frase e repita.':'Quase! Ouça e repita as partes em vermelho.'}</p>
      <div class="ep-tools" style="justify-content:center"><button data-act="epModel">Ouvir a frase</button><button data-act="epModelSlow">Devagar</button></div>`;
    end=scene?'':r.pass?'<button class="btn" data-act="epAdvance">Continuar</button>'
      :`<button class="btn" data-act="epRetry">${write?'Escrever':'Falar'} de novo</button><button class="btn link" data-act="epSkip">Seguir em frente</button>`;
  }else{
    mid=`<div class="ep-task"><span class="muted small">${c.step==='rever'?'De outro dia. Você lembra?':scene?(round2?'Sem ajuda agora. O que o Alexandre responde?':'Responda sem parar'):them?(c.again&&c.again.includes(c.i)?'Mais uma vez, agora vai':'Responda em inglês'):'Diga em inglês'}</span>${round2&&!E.hint?'':`<span class="pt">${esc(it.pt)}</span>`}${E.hint?`<span class="ep-en" lang="en" style="font-size:1.1rem"><span class="lit">${esc(it.say[0])}</span></span>`:''}</div>
      ${write?`<input type="text" id="epin" placeholder="Escreva em inglês" autocomplete="off" autocapitalize="off" spellcheck="false">`
        :`<button class="ep-mic" id="epmic" data-act="epMic" aria-label="Falar">${EP_MIC}</button>`}
      <p class="ep-hear" id="ephear" role="status">${esc(E.msg||(write?'':'Toque e fale'))}</p>`;
    end=`${write?'<button class="btn" data-act="epWriteOk">Verificar</button>':''}<div class="ep-tools" style="justify-content:center"><button data-act="epHint">Ver a frase</button>${EP_REC?`<button data-act="epWrite">${write?'Usar o microfone':'Escrever'}</button>`:''}</div>`;
  }
  return `<div class="epv">${epBar(c)}${epStage(p.ep,it.w||'o',E.talker,r?(r.pass?'h':'w'):'n')}
    ${them?`<div class="ep-say" style="grid-template-columns:1fr auto;align-items:center"><p lang="en"><strong>${esc(it.them)}</strong></p><button class="say" style="min-height:44px" data-act="epThem">ouvir</button></div>`:''}
    <div class="ep-mid">${mid}</div><div class="ep-end">${end}</div></div>`;
}
function epHearThem(){const c=S.ep.cur,p=epCurPhrase(c);E.talker=p.it.w;epPlay(`e${p.n+1}q${p.i}`,p.it.them,{end:()=>{if(c.step==='cena'&&!E.t0)E.t0=Date.now();}});}
function epModel(rate){const p=epCurPhrase(S.ep.cur);E.talker='a';epPlay(`e${p.n+1}${p.a}${p.i}`,p.it.say[0],{rate});}
let epRec=null,epRadioWas=false;
function epRecStop(){if(epRec){const r=epRec;epRec=null;try{r.abort();}catch(e){}epRadioBack();}}
function epRadioBack(){if(epRadioWas){epRadioWas=false;radioPlay();}}
function epMic(){
  if(epRec){try{epRec.stop();}catch(e){}return;}
  epStopAudio();E.msg='';if(!E.t0)E.t0=Date.now();
  // A rádio pausa enquanto o microfone ouve, senão ele transcreve a música.
  if(plAudio&&!plAudio.paused){epRadioWas=true;plAudio.pause();}
  const r=new EP_REC();epRec=r;
  r.lang='en-US';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
  let alts=[],live='',err='';
  const btn=document.getElementById('epmic'),hear=document.getElementById('ephear');
  const guard=setTimeout(()=>{try{r.stop();}catch(e){}},9000);
  r.onstart=()=>{if(btn)btn.classList.add('rec');if(hear)hear.textContent='Ouvindo…';};
  r.onresult=e=>{
    live='';const fin=[];
    for(let i=0;i<e.results.length;i++){live+=e.results[i][0].transcript+' ';if(e.results[i].isFinal)for(let k=0;k<e.results[i].length;k++)fin.push(e.results[i][k].transcript);}
    if(fin.length)alts=fin.concat(live.trim());
    if(hear)hear.textContent=live.trim();
  };
  r.onerror=e=>{err=e.error||'erro';};
  r.onend=()=>{
    clearTimeout(guard);
    if(epRec!==r)return;   // saiu da tela no meio
    epRec=null;epRadioBack();
    const list=alts.length?alts:live.trim()?[live.trim()]:[];
    if(list.length){epAnswer(list,false);return;}
    if(err==='not-allowed'||err==='service-not-allowed'){E.write=true;E.msg='Microfone bloqueado. Libere nas permissões do site ou escreva a resposta.';}
    else if(err==='audio-capture'){E.write=true;E.msg='Não encontrei um microfone neste aparelho. Dá para escrever.';}
    else if(err==='network'){E.write=true;E.msg='O reconhecimento de voz precisa de internet e não respondeu. Dá para escrever.';}
    else if(err==='language-not-supported'){E.write=true;E.msg='Este navegador não reconhece voz em inglês. Dá para escrever.';}
    else E.msg='Não ouvi nada. Toque e fale mais perto do microfone.';
    render();
  };
  try{r.start();}catch(e){clearTimeout(guard);epRec=null;epRadioBack();E.write=true;E.msg='O microfone não abriu ('+e.message+'). Dá para escrever.';render();}
}
function epAnswer(list,typed){
  const c=S.ep.cur,p=epCurPhrase(c),key=p.n+':'+p.i,res=epJudge(list,p.it,typed);
  E.res=res;E.typed=typed;
  if(!E.counted){E.counted=true;c.tot++;if(res.pass&&!E.hint)c.ok++;
    const ph=S.ep.ph[key];
    // No falar, o que não saiu sozinho volta uma vez, no fim da etapa.
    if(c.step==='falar'&&(!res.pass||E.hint)&&!c.again.includes(c.i)){c.again.push(c.q.length);c.q.push(p.i);}
    if(c.step==='rever'&&ph){
      if(res.pass&&!E.hint)ph.box=Math.min(EP_BOX.length-1,ph.box+1);else ph.box=0;
      ph.due=addDays(EP_BOX[ph.box]);
    }else if(!ph&&c.step==='falar')S.ep.ph[key]={box:0,due:addDays(1),v:0};
  }
  if(res.pass){if(!typed&&S.ep.ph[key]&&c.step!=='truque')S.ep.ph[key].v=1;if(!E.paid){E.paid=true;epGain(E.hint?10:typed?15:20);}}
  sfx(res.pass?'ok':'bad');touch();save();render();
  if(c.step==='cena'){epSceneNext(c,p,res);return;}
  if(!res.pass)epModel();
}

/* 5. Cena: a conversa inteira, duas vezes */
function epVSceneIntro(c){
  const n=EPS[c.n].speak.length,two=c.i>=n;E.talker='';
  const miss=two?c.miss.filter((x,k)=>c.miss.indexOf(x)===k):[];
  return `<div class="epv">${epBar(c)}${epStage(EPS[c.n],'o','')}<div class="ep-mid"><h1 style="margin:0">${two?`${c.tm[0]} segundos. Bate esse tempo?`:'A cena, sem parar'}</h1>
    ${two?(miss.length?`<div class="ep-tip"><p class="muted small">Acerte estas antes da segunda vez:</p>${miss.map(i=>`<p><button class="say" data-act="epModelN" data-arg="${i}" style="min-height:44px;text-align:left"><strong lang="en">${esc(EPS[c.n].speak[i].say[0])}</strong></button></p>`).join('')}</div>`:'<p>Nenhum erro na primeira. Agora a mesma conversa, sem a dica em português.</p>')
      :`<p>As mesmas ${n} respostas, uma atrás da outra. O relógio conta só o seu tempo. Depois você repete e tenta ser mais rápido.</p>`}</div>
    <div class="ep-end"><button class="btn" data-act="epSceneOn">${two?'Segunda vez':'Começar a cena'}</button></div></div>`;
}
function epSceneNext(c,p,res){
  const n=EPS[c.n].speak.length,r=c.i>=n?1:0;
  c.tm[r]+=Math.max(1,Math.round((Date.now()-(E.t0||Date.now()))/1000));
  if(!res.pass&&!r)c.miss.push(p.i);
  c.i++;touch();save();   // salva já na próxima fala; a tela troca depois da pausa
  E.go=setTimeout(()=>{
    const keep=E.write;epEnter();E.write=keep;
    if(c.i>=n*2){epNextStep();return;}
    if(c.i!==n)E.on=true;
    render();if(E.on)epHearThem();
  },res.pass?1200:3200);
  if(!res.pass)epPlay(`e${c.n+1}s${p.i}`,p.it.say[0]);
}

/* 3. Jogar */
function epGameSetup(c){
  const ep=EPS[c.n];
  const ear=shuffle(ep.lines.map((_,i)=>i)).slice(0,4).map(i=>'o'+i),mount=shuffle(ep.speak.map((_,i)=>i).filter(i=>ep.speak[i].say[0].split(' ').length>=3)).slice(0,2).map(i=>'m'+i);
  c.g=[];while(ear.length||mount.length){if(ear.length)c.g.push(ear.shift());if(mount.length)c.g.push(mount.shift());}
  c.gt=c.g.length;c.combo=0;c.best=0;c.on=false;
}
function epVGame(c){
  const ep=EPS[c.n];
  if(!E.on)return `<div class="epv">${epBar(c)}<div class="ep-mid" style="text-align:center"><div style="justify-self:center">${mascot('idle',110)}</div><h1 style="margin:0">Rodada valendo</h1><p>Ouça e escolha a tradução. Ou monte a frase tocando nas palavras. Tudo contra o relógio, e acertos seguidos valem mais.</p></div>
    <div class="ep-end"><button class="btn" data-act="epGameOn">${c.i>0?'Continuar':'Começar'}</button></div></div>`;
  const g=c.g[c.i],i=+g.slice(1);
  const hud=`<div class="ep-hud"><span>${c.i+1} de ${c.gt}</span><span style="color:var(--pen)">${c.combo>=2?'🔥 x'+c.combo:''}</span></div><div class="ep-clock ${E.clock&&!E.done?'run':''}"><i ${E.clock?`style="animation-duration:${E.clock}s;animation-delay:-${E.t0?(Date.now()-E.t0)/1000:0}s"`:''}></i></div>`;
  let body;
  if(g[0]==='o'){
    if(!E.opts)E.opts=shuffle([ep.lines[i].pt].concat(shuffle(ep.lines.map(l=>l.pt).filter(t=>t!==ep.lines[i].pt)).slice(0,2)));
    body=`<button class="ep-big" data-act="epGameHear" aria-label="Ouvir de novo">${EP_SPK}</button>
      ${E.done?`<p class="ep-res" lang="en" style="font-size:1.1rem">${esc(ep.lines[i].en)}</p>`:''}
      <div class="opts">${E.opts.map((o,k)=>`<button class="opt ${E.done?(o===ep.lines[i].pt?'right':k===E.sel?'wrong':''):''}" data-act="epGamePick" data-arg="${k}" ${E.done?'disabled':''}>${esc(o)}</button>`).join('')}</div>`;
  }else{
    const w=ep.speak[i].say[0].split(' ');
    if(!E.pool){let s=shuffle(w);for(let k=0;k<6&&s.join()===w.join();k++)s=shuffle(w);E.pool=s;E.ord=[];}
    body=`<div class="ep-task"><span class="muted small">Monte em inglês</span><span class="pt">${esc(ep.speak[i].pt)}</span></div>
      <div class="chips answer" style="justify-content:center;margin:0;${E.done?`border-color:var(${E.ok?'--ok':'--pen'})`:''}" lang="en">${E.done&&!E.ok?`<strong style="padding:8px">${esc(ep.speak[i].say[0])}</strong>`:E.ord.map((k,j)=>`<button class="chip" data-act="epUnchip" data-arg="${j}" ${E.done?'disabled':''}>${esc(E.pool[k])}</button>`).join('')}</div>
      <div class="chips" style="justify-content:center" lang="en">${E.pool.map((x,k)=>`<button class="chip ${E.ord.includes(k)?'used':''}" data-act="epChip" data-arg="${k}" ${E.done?'disabled':''}>${esc(x)}</button>`).join('')}</div>`;
  }
  return `<div class="epv">${epBar(c)}${hud}<div class="ep-mid">${body}</div></div>`;
}
function epGameRound(){
  const c=S.ep.cur,on=true;epEnter();E.on=on;
  if(c.i>=c.gt){epNextStep();return;}
  const g=c.g[c.i];
  if(g[0]==='o'){render();epGameHear(true);}
  else epClock(20);
}
function epClock(sec){
  if(E.clock||E.done)return;
  E.clock=sec;E.t0=Date.now();E.timer=setTimeout(()=>epGameEnd(false),sec*1000);render();
}
// O relógio só começa a correr depois que a frase termina de tocar.
function epGameHear(first){const c=S.ep.cur,i=+c.g[c.i].slice(1);epPlay(`e${c.n+1}l${i}`,EPS[c.n].lines[i].en,{end:first?()=>epClock(9):null});}
function epGameEnd(ok){
  if(E.done)return;
  const c=S.ep.cur;clearTimeout(E.timer);E.done=true;E.ok=ok;c.tot++;
  if(ok){c.ok++;c.combo++;c.best=Math.max(c.best,c.combo);epGain(c.combo>=5?20:c.combo>=3?15:10);}
  else c.combo=0;
  sfx(ok?(c.combo>=3?'combo':'ok'):'bad');render();
  const g=c.g[c.i],i=+g.slice(1);
  if(g[0]==='m')epPlay(`e${c.n+1}s${i}`,EPS[c.n].speak[i].say[0]);
  c.i++;touch();save();   // salva já na próxima rodada; a tela só troca depois da pausa
  E.go=setTimeout(epGameRound,ok?1300:2600);
}

/* 6. Quiz 013: a banda em inglês */
function epHearBand(){const c=S.ep.cur;epPlay(`e${c.n+1}k${c.i}`,EPS[c.n].band[c.i].q);}
function epVBand(c){
  const b=EPS[c.n].band[c.i],on=E.sel!=null;
  if(!E.opts)E.opts=shuffle(b.o);
  return `<div class="epv">${epBar(c)}<div class="ep-013"><span>Quiz 013</span></div><div class="ep-mid">
      <div class="ep-say"><p class="q" lang="en" style="margin:0">${esc(b.q)}</p>${epTr||on?`<p class="muted">${esc(b.pt)}</p>`:''}${on?'':'<div class="ep-tools"><button data-act="epHearBand">Ouvir</button><button data-act="epTradBand">Tradução</button></div>'}</div>
      <div class="opts ep-duo">${E.opts.map((o,k)=>`<button class="opt ${on?(o===b.o[0]?'right':k===E.sel?'wrong':''):''}" data-act="epBandPick" data-arg="${k}" ${on?'disabled':''}>${esc(o)}</button>`).join('')}</div>
      ${on?`<div class="ep-note" role="status"><p lang="en"><strong>${esc(b.en)}</strong></p><p class="muted small">${esc(b.note)}</p></div>`:''}</div>
    <div class="ep-end">${on?`<button class="btn" data-act="epAdvance">${c.i===EPS[c.n].band.length-1?'Fechar o episódio':'Próxima pergunta'}</button>`:''}</div></div>`;
}
function epBandPick(k){
  if(E.sel!=null)return;
  const c=S.ep.cur,b=EPS[c.n].band[c.i];epStopAudio();E.sel=k;c.tot++;
  const ok=E.opts[k]===b.o[0];if(ok){c.ok++;epGain(15);}
  sfx(ok?'ok':'bad');touch();save();render();
}

/* fim */
function epFinish(c){
  const d=S.ep,today=ymd();
  if(!d.days.includes(today))d.days.push(today);
  d.days=d.days.slice(-400);
  if(S.lastDone!==today){S.streak=(S.lastDone===addDays(-1))?S.streak+1:1;S.lastDone=today;}
  const score=c.tot?Math.round(c.ok/c.tot*100):0;
  if(c.n>=0)d.done[c.n]={date:today,score:Math.max(score,(d.done[c.n]||{}).score||0)};
  S.history.push({date:today,level:S.level,topic:c.n>=0?'Episódio '+(c.n+1):'Revisão de frases',score,kind:'episodio'});
  epGain(20);c.score=score;epSel=null;
  sfx('win');setTimeout(confetti,200);
}
function epVEnd(c){
  const ep=c.n>=0?EPS[c.n]:null,nx=ep?EPS[c.n+1]:null,st=currentStreak();E.talker='';
  return `<div class="epv">${ep?epStage(ep,Object.keys(ep.cast).pop(),''):`<div style="text-align:center">${mascot('cheer',110)}</div>`}
    <div class="ep-mid">${ep?`<p class="ep-hook">${ep.hook.split(/(?<=[.!?]) /).map((t,i)=>`<span style="animation-delay:${.3+i*1.1}s">${esc(t)} </span>`).join('')}</p>`:'<h1 style="margin:0">Revisão feita</h1><p>As que você acertou voltam daqui a mais dias. As outras voltam amanhã.</p>'}
      <div class="reward"><div><b>+${c.xp}</b>XP</div><div><b>${c.score||0}%</b>acertos</div><div><b>${epSpoken()}</b>${epSpoken()===1?'frase falada':'frases faladas'}</div></div>
      <p style="text-align:center"><strong>🔥 ${st} ${st===1?'dia':'dias seguidos'}</strong>${c.tm?`. Cena: ${c.tm[0]}s na primeira, ${c.tm[1]}s na segunda`:''}${nx?`. Amanhã: ${esc(nx.title)}`:''}</p></div>
    <div class="ep-end"><button class="btn" data-act="epClose">Até amanhã</button>${nx?'<button class="btn link" data-act="epOneMore">Não aguento esperar: ver o próximo agora</button>':''}</div></div>`;
}

/* ---------- ações (entram no ACT do index.html) ---------- */
function epBegin(n){
  const d=epS();
  if(!(d.cur&&d.cur.n===n&&d.cur.step!=='fim')){
    const rv=shuffle(epDue(n)).slice(0,n<0?8:4);
    d.cur={v:3,n,step:rv.length?'rever':'ouvir',i:0,xp:0,ok:0,tot:0,rv};
  }
  epEnter();epTr=false;view='ep';touch();save();render();window.scrollTo(0,0);epAuto();
}
const EP_ACT={
  epFirst:()=>{if(!S.level){S.level='A1';if(S.topicIdx.A1==null)S.topicIdx.A1=0;}epBegin(0);},
  epStart:a=>epBegin(+a),
  epReview:()=>epBegin(-1),
  epPick:a=>{epSel=+a;render();},
  epSeason:a=>{epSea=+a;render();},
  epExit:()=>{epEnter();epSel=epSea=null;view='home';render();},
  epClose:()=>{epEnter();S.ep.cur=null;epSel=epSea=null;touch();save();view='home';render();window.scrollTo(0,0);},
  epOneMore:()=>{const n=S.ep.cur.n+1;S.ep.cur=null;epBegin(n);},
  epAdvance,epQuiz:a=>epQuiz(+a),
  epHear:()=>epHear(1),epSlow:()=>epHear(.75),
  epTrad:()=>{epTr=!epTr;render();document.querySelectorAll('.ep-en span').forEach(w=>w.classList.add('lit'));},
  epThem:epHearThem,epModel:()=>epModel(1),epModelSlow:()=>epModel(.75),
  epMic,
  epHint:()=>{const el=document.getElementById('epin'),v=el?el.value:'';epRecStop();E.hint=true;render();const e2=document.getElementById('epin');if(e2)e2.value=v;epModel(1);},
  epWrite:()=>{epRecStop();E.write=!(E.write||!EP_REC);if(!E.t0)E.t0=Date.now();E.msg='';render();const el=document.getElementById('epin');if(el)el.focus();},
  epWriteOk:()=>{const el=document.getElementById('epin'),v=el?el.value.trim():'';if(!v){E.msg='Escreva a frase antes de verificar.';render();return;}epAnswer([v],true);},
  epRetry:()=>{epStopAudio();E.res=null;E.msg='';render();if(!E.write&&EP_REC)epMic();else{const el=document.getElementById('epin');if(el)el.focus();}},
  epSkip:epAdvance,
  epHearBand,epBandPick:a=>epBandPick(+a),epTradBand:()=>{epTr=true;render();},
  epWord:a=>{const c=S.ep.cur;epPlay(`e${c.n+1}w${a}`,EPS[c.n].words[+a].en);},
  epBlindAgain:()=>{E.blEnd=false;epBlind(0);},
  epSceneOn:()=>{const k=E.write;epEnter();E.write=k;E.on=true;render();epHearThem();},
  epModelN:a=>{const c=S.ep.cur;epPlay(`e${c.n+1}s${a}`,EPS[c.n].speak[+a].say[0]);},
  epGameOn:epGameRound,
  epGameHear:()=>epGameHear(!E.clock),
  epGamePick:a=>{const c=S.ep.cur,i=+c.g[c.i].slice(1);if(E.done)return;epStopAudio();E.sel=+a;epGameEnd(E.opts[+a]===EPS[c.n].lines[i].pt);},
  epChip:a=>{if(E.done||E.ord.includes(+a))return;E.ord.push(+a);
    if(E.ord.length===E.pool.length){const c=S.ep.cur,i=+c.g[c.i].slice(1);epGameEnd(E.ord.map(k=>E.pool[k]).join(' ')===EPS[c.n].speak[i].say[0]);}else render();},
  epUnchip:a=>{if(E.done)return;E.ord.splice(+a,1);render();},
  goMap:()=>{epEnter();homeScroll=true;mapSel=null;view='map';render();},
  goMain:()=>{mapSel=null;view='home';render();window.scrollTo(0,0);}
};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='epin'){e.preventDefault();EP_ACT.epWriteOk();}});
