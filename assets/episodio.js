"use strict";
/* Episódio do dia. A ordem segue uma aula completa, com tempo parecido para quatro coisas:
     entender (ouvir), se expressar (falar), estudar a língua (truque) e ganhar velocidade (jogar e cena).
     rever  = aquecimento com frases de outros dias, em intervalos crescentes
     ouvir  = palavras-chave, cena sem legenda, perguntas, cena com legenda
     falar  = responder antes de ver a resposta; o que falhou volta no fim da etapa
     truque = uma regra curta e frases novas feitas com ela
     jogar  = rodada contra o relógio
     cena   = a conversa toda duas vezes: corrige no meio e tenta ser mais rápido na segunda
   Carrega antes do script do index.html, então só usa S, view, render, sfx etc. dentro
   das funções, quando tudo já existe. O progresso fica em S.ep e vai junto no save(). */
const EPS=window.EPISODIOS||[];
const EP_VOICE='assets/voz/';
const EP_REC=window.SpeechRecognition||window.webkitSpeechRecognition||null;
const EP_BOX=[1,3,7,14,30];
function epFresh(){return {days:[],done:{},ph:{},cur:null};}
let E={};            // estado da tela atual (não é gravado)
let epSel=null;      // episódio escolhido na tela inicial
let epTr=false;      // tradução ligada

/* ---------- desenho: personagens e cenários ---------- */
const EP_LOOK={
  alexandre:{skin:'#a8693f',hair:'#1d1410',top:'#f2b705',style:'curly',beard:'short',extra:'phones'},
  reed:{skin:'#e3b08d',hair:'#5a4632',top:'#24446b',style:'cap',extra:'badge'},
  dana:{skin:'#f0c6a5',hair:'#a8452a',top:'#1f7a74',style:'bun'},
  rosa:{skin:'#c58a5e',hair:'#2a1a1c',top:'#b8433a',style:'long'},
  shadow:{skin:'#1b1f2c',hair:'#12151f',top:'#0d0f17',style:'hat',dark:true},
  kevin:{skin:'#f3cfae',hair:'#d9a441',top:'#6b2f4f',style:'short',extra:'tie'},
  mia:{skin:'#e7b18a',hair:'#3c2b5c',top:'#4c7a45',style:'bob'},
  ben:{skin:'#dba685',hair:'#c9c5bd',top:'#4a4238',style:'hat',beard:'full'},
  maya:{skin:'#7c4a2d',hair:'#1a1211',top:'#c23f6d',style:'afro'},
  father:{skin:'#a06340',hair:'#8d8a86',top:'#3f5d7a',style:'short',beard:'short'}
};
function epBust(look,cls){
  const c=EP_LOOK[look]||EP_LOOK.dana,h=c.hair;
  let back='',front='';
  if(c.style==='curly')front=[[38,40,13],[50,29,14],[66,26,14],[80,33,13],[86,46,10],[33,52,9]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${h}"/>`).join('');
  if(c.style==='afro')back=`<circle cx="60" cy="44" r="42" fill="${h}"/>`,front=`<path d="M34 50Q38 28 60 28T86 50Q74 38 60 39T34 50Z" fill="${h}"/>`;
  if(c.style==='short')front=`<path d="M33 54Q29 22 60 21T87 54Q84 40 72 38T46 40Q36 42 33 54Z" fill="${h}"/>`;
  if(c.style==='long')back=`<path d="M28 54Q28 17 60 17T92 54L97 112H23Z" fill="${h}"/>`,front=`<path d="M34 54Q36 30 66 29Q84 32 86 54Q72 47 64 36Q52 50 34 54Z" fill="${h}"/>`;
  if(c.style==='bob')back=`<path d="M27 54Q27 17 60 17T93 54V84H27Z" fill="${h}"/>`,front=`<path d="M33 53Q34 29 60 28T87 53Q60 42 33 53Z" fill="${h}"/>`;
  if(c.style==='bun')back=`<circle cx="60" cy="14" r="13" fill="${h}"/>`,front=`<path d="M33 54Q30 22 60 21T87 54Q78 34 60 35T33 54Z" fill="${h}"/>`;
  if(c.style==='cap')front=`<path d="M33 45Q31 18 60 17T87 45Z" fill="#1a3252"/><path d="M29 45H91L96 51H26Z" fill="#10233b"/><circle cx="60" cy="32" r="5" fill="#f2b705"/>`;
  if(c.style==='hat')front=`<path d="M37 40L42 13Q60 5 78 13L83 40Z" fill="${c.dark?'#0a0c13':'#3a2f25'}"/><path d="M39 32H81L83 40H37Z" fill="${c.dark?'#141826':'#f2b705'}"/><ellipse cx="60" cy="41" rx="42" ry="6" fill="${c.dark?'#0a0c13':'#2d241c'}"/>`;
  const beard=c.beard==='full'?`<path d="M35 64Q37 98 60 99T85 64Q78 74 60 73T35 64Z" fill="${h}"/>`:c.beard==='short'?`<path d="M36 66Q40 92 60 93T84 66Q80 80 60 79T36 66Z" fill="${h}" opacity=".6"/>`:'';
  const extra=c.extra==='phones'?'<path d="M39 104Q60 122 81 104" stroke="#111" stroke-width="7" fill="none"/><rect x="31" y="96" width="13" height="19" rx="5" fill="#222"/><rect x="76" y="96" width="13" height="19" rx="5" fill="#222"/>'
    :c.extra==='badge'?'<path d="M82 122l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#f2b705"/>'
    :c.extra==='tie'?'<path d="M55 108H65L68 140L60 150L52 140Z" fill="#f2b705"/>':'';
  const face=c.dark?'<g class="ey"><rect x="46" y="54" width="8" height="2.5" fill="#f2b705"/><rect x="66" y="54" width="8" height="2.5" fill="#f2b705"/></g>'
    :`<g class="ey"><ellipse cx="49" cy="57" rx="3.4" ry="4.2" fill="#17110d"/><ellipse cx="71" cy="57" rx="3.4" ry="4.2" fill="#17110d"/></g>
      <path d="M43 49Q49 46 54 49M66 49Q71 46 77 49" stroke="${h}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M60 58Q64 67 58 68" stroke="#000" stroke-opacity=".28" stroke-width="2" fill="none"/>`;
  return `<svg class="ep-who ${cls}" viewBox="0 0 120 150" aria-hidden="true"><path d="M8 152Q9 110 44 104H76Q111 110 112 152Z" fill="${c.top}"/><rect x="50" y="84" width="20" height="26" fill="${c.skin}"/><path d="M50 97Q60 104 70 97V101Q60 109 50 101Z" fill="#000" opacity=".18"/>${extra}
    <g class="hd">${back}<ellipse cx="33" cy="60" rx="5" ry="8" fill="${c.skin}"/><ellipse cx="87" cy="60" rx="5" ry="8" fill="${c.skin}"/><path d="M34 50Q34 27 60 27T86 50V64Q84 94 60 95T34 64Z" fill="${c.skin}"/>${beard}${face}<ellipse class="mo" cx="60" cy="78" rx="8" ry="5.5" fill="${c.dark?'#f2b705':'#6b1f1b'}"/>${front}</g></svg>`;
}
const epRep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const EP_SCENE={
  airport:()=>`<rect width="360" height="220" fill="#1c3550"/><rect y="24" width="360" height="118" fill="#e98b4e"/><circle cx="250" cy="110" r="30" fill="#ffd98a"/><g class="ep-bg-move"><path d="M60 84l80-10 34-26h12l-14 28 44 2q14 4 0 9l-150 8Z" fill="#f6efe2"/><path d="M112 82l-22 30h12l42-32Z" fill="#c9bda8"/></g><path d="M0 142H360V220H0Z" fill="#13263b"/>${epRep(5,i=>`<rect x="${i*90-4}" y="24" width="8" height="118" fill="#1c3550"/>`)}<rect x="0" y="158" width="360" height="7" fill="#f2b705"/>`,
  baggage:()=>`<rect width="360" height="220" fill="#1d4a4c"/><rect x="96" y="18" width="168" height="44" fill="#0b1c1d"/>${epRep(3,i=>`<rect x="108" y="${27+i*11}" width="${[96,120,70][i]}" height="5" fill="#f2b705"/>`)}<rect y="150" width="360" height="30" fill="#0f2526"/><g class="ep-bg-move"><rect x="70" y="114" width="46" height="38" rx="4" fill="#c4503c"/><rect x="136" y="104" width="34" height="48" rx="4" fill="#d9a441"/><rect x="206" y="118" width="58" height="34" rx="4" fill="#3b6f9c"/><path d="M84 114v-9h18v9M146 104v-9h14v9M224 118v-8h22v8" stroke="#0b1c1d" stroke-width="4" fill="none"/></g>${epRep(12,i=>`<rect x="${i*32}" y="158" width="18" height="5" fill="#1d4a4c"/>`)}`,
  taxi:()=>`<rect width="360" height="220" fill="#d9573f"/><rect y="60" width="360" height="60" fill="#f08c4a"/><circle cx="180" cy="104" r="42" fill="#ffd36b"/><rect y="112" width="360" height="110" fill="#38203a"/><g class="ep-bg-move">${[24,92,276,334].map((x,i)=>`<path d="M${x} 124q-3-40 4-${i%2?66:54}" stroke="#1d1020" stroke-width="5" fill="none"/>${[-24,-10,8,22].map(d=>`<path d="M${x+4} ${i%2?58:70}q${d/2}-14 ${d} 6" stroke="#1d1020" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}`).join('')}</g><path d="M150 112h60l70 108H80Z" fill="#251427"/><path d="M178 120h4l3 20h-10ZM173 152h14l5 40h-24Z" fill="#f2b705"/>`,
  hotel:()=>`<rect width="360" height="220" fill="#5a2436"/>${epRep(9,i=>`<rect x="${i*44}" width="20" height="150" fill="#662b3f"/>`)}<rect x="110" y="26" width="140" height="84" fill="#2c1019"/>${epRep(15,i=>`<rect x="${120+(i%5)*26}" y="${36+Math.floor(i/5)*24}" width="16" height="16" fill="#7d3a50"/><circle cx="${128+(i%5)*26}" cy="${44+Math.floor(i/5)*24}" r="${i===7?5:3}" fill="#f2b705"/>`)}<rect y="146" width="360" height="74" fill="#33121d"/><rect y="146" width="360" height="8" fill="#c98f2c"/><circle cx="40" cy="58" r="20" fill="#ffd98a"/><circle cx="320" cy="58" r="20" fill="#ffd98a"/>`,
  cafe:()=>`<rect width="360" height="220" fill="#27513f"/><rect x="60" y="20" width="240" height="110" fill="#a9d6d9"/><path d="M60 130V96l40-18 50 22 60-30 90 34v26Z" fill="#6ba38f"/><path d="M176 20h8v110h-8Z" fill="#183429"/><path d="M46 14H314V36${epRep(8,i=>`q-17 18-33.5 0`)}Z" fill="#e8dcc0"/><rect y="150" width="360" height="70" fill="#3b2517"/><rect y="150" width="360" height="7" fill="#7a4d2b"/><g class="ep-bg-move"><path d="M160 128h36v16q-2 8-18 8t-18-8Z" fill="#fff6e3"/><path d="M196 132q14 0 10 10t-13 4" stroke="#fff6e3" stroke-width="4" fill="none"/><path d="M170 120q-6-8 0-15t0-15M184 120q-6-8 0-15t0-15" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/></g>`,
  beach:()=>`<rect width="360" height="220" fill="#3aa0a8"/><rect width="360" height="92" fill="#f7c873"/><circle cx="180" cy="86" r="34" fill="#fff0b8"/><rect y="90" width="360" height="54" fill="#1f7f8d"/><g class="ep-bg-move">${epRep(3,i=>`<path d="M-20 ${102+i*15}${epRep(10,()=>'q20-8 40 0')}" stroke="#bfe9e4" stroke-width="3" fill="none"/>`)}</g><path d="M0 146Q180 130 360 146V220H0Z" fill="#e2b06a"/><path d="M150 90h60M160 90v40M200 90v40" stroke="#5d3a22" stroke-width="5"/>`,
  stage:()=>`<rect width="360" height="220" fill="#1a0f2b"/><g class="ep-bg-move"><path d="M60 0L10 200H150Z" fill="#e0467c" opacity=".5"/><path d="M180 0L110 210H250Z" fill="#f2b705" opacity=".55"/><path d="M300 0L220 200H350Z" fill="#3d8fe0" opacity=".5"/></g><rect width="360" height="12" fill="#08040f"/>${[60,120,180,240,300].map(x=>`<circle cx="${x}" cy="13" r="8" fill="#ffe9a8"/>`).join('')}<rect x="8" y="96" width="50" height="80" fill="#08040f"/><rect x="302" y="96" width="50" height="80" fill="#08040f"/>${[33,327].map(x=>`<circle cx="${x}" cy="116" r="12" fill="#2b2140"/><circle cx="${x}" cy="150" r="18" fill="#2b2140"/>`).join('')}<rect y="176" width="360" height="44" fill="#08040f"/>${epRep(16,i=>`<circle cx="${i*24+6}" cy="${206+(i%3)*4}" r="13" fill="#000"/>`)}`
};
function epCast(ep,w){return w==='a'?{name:'Alexandre',look:'alexandre'}:ep.cast[w];}
function epStage(ep,w,talker){
  const o=w||'o',r=epCast(ep,o);
  return `<div class="ep-stage"><svg class="bg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(EP_SCENE[ep.scene]||EP_SCENE.airport)()}</svg>
    ${epBust('alexandre','l '+(talker&&talker!=='a'?'quiet':''))}${epBust(r.look,'r '+(talker==='a'?'quiet':''))}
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
  epAudio.src=EP_VOICE+id+'.mp3';epAudio.playbackRate=opt.rate||1;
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
  if(S.ep.cur&&S.ep.cur.v!==2)S.ep.cur=null;   // episódio aberto numa versão anterior: recomeça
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
  let card;
  if(ep){
    const going=c&&c.n===n,did=d.done[n];
    card=`<div class="ep-card">${epStage(ep,'o','')}<div class="ep-body">
      <div class="muted small">Episódio ${n+1}. ${esc(ep.pt)}. Cerca de 10 min</div><h1>${esc(ep.title)}</h1><p class="rc">${esc(ep.recap)}</p>
      <div class="ep-steps">${(epDue(n).length?[`Rever ${Math.min(4,epDue(n).length)}`]:[]).concat(['Ouvir','Falar','Truque','Jogar','Cena']).map((t,k)=>`<span><i>${k+1}</i>${t}</span>`).join('')}</div>
      <button class="btn" data-act="epStart" data-arg="${n}">${going?'Continuar episódio':did?'Ver de novo':'Começar episódio'}</button></div></div>`;
  }else{
    card=`<div class="ep-card">${epStage(EPS[EPS.length-1],'o','')}<div class="ep-body"><h1>Temporada 1 completa</h1><p class="rc">Você viu os ${EPS.length} episódios. ${due?`Tem ${due} ${due===1?'frase esperando':'frases esperando'} revisão hoje.`:'As frases voltam para revisão nos próximos dias. Toque num número para ver de novo.'}</p>
      ${due?'<button class="btn" data-act="epReview">Rever frases</button>':'<button class="btn" data-act="goMap">Jogar no mapa</button>'}</div></div>`;
  }
  return `<div class="epv">
    <div class="ep-top"><b>${goal}</b><span class="flame"><span class="${streak?'f':''}">🔥</span> ${streak}</span></div>
    <div class="ep-week" aria-label="Dias desta semana">${week}</div>
    ${card}
    <div class="ep-season" aria-label="Episódios da temporada">${EPS.map((e,i)=>{const open=nx<0||i<=nx||d.done[i];return `<button class="${i===n?'sel':d.done[i]?'done':open?'':'off'}" data-act="epPick" data-arg="${i}" ${open?'':'disabled'} aria-label="Episódio ${i+1}${open?'':' (bloqueado)'}">${i+1}</button>`;}).join('')}</div>
    <div class="ep-links"><span><strong>${epSpoken()}</strong>${epSpoken()===1?'frase falada':'frases faladas'}</span><button class="btn link" data-act="goMap">${S.session?'Mapa: partida aberta':'Mapa de fases'}</button></div>
  </div>`;
}

/* ---------- episódio ---------- */
function epEnter(){epStopAudio();epRecStop();clearTimeout(E.timer);clearTimeout(E.go);E={};}
function epSteps(c){return c.n<0?['rever']:(c.rv&&c.rv.length?['rever']:[]).concat(['ouvir','falar','truque','jogar','cena']);}
// Partes do ouvir: 0 palavras, 1 cena sem legenda, 2 e 3 perguntas, da 4 em diante uma fala por vez.
const EP_L0=4;
function epLen(c,s){
  if(s==='ouvir')return EP_L0+EPS[c.n].lines.length;
  if(s==='falar')return (c.q||EPS[c.n].speak).length;
  if(s==='truque')return EPS[c.n].build.length;
  if(s==='jogar')return c.gt||6;
  if(s==='cena')return EPS[c.n].speak.length*2;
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
    return `<div class="epv">${epBar(c)}${epStage(ep,epOther(L,k),l.w).replace('ep-stage','ep-stage big')}
      <div class="ep-say"><div class="muted small">Só ouça, sem legenda. Tente descobrir:</div><p><strong>${esc(ep.quiz[0].q)}</strong></p></div>
      <div class="ep-dots">${L.map((_,i)=>`<i class="${i<=k?'on':''}"></i>`).join('')}</div>
      <div class="ep-end">${E.blEnd?'<button class="btn" data-act="epAdvance">Responder</button><button class="btn link" data-act="epBlindAgain">Ouvir a cena de novo</button>':'<button class="btn ghost" data-act="epAdvance">Já entendi</button>'}</div></div>`;
  }
  if(c.i>=EP_L0){
    const at=c.i-EP_L0,l=L[at],o=epOther(L,at);E.talker=l.w;
    return `<div class="epv">${epBar(c)}${epStage(ep,o,l.w).replace('ep-stage','ep-stage big')}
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
const EP_NUM={zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',twenty:'20',thirty:'30'};
// Palavras de som igual ou quase igual não contam como erro: o microfone escolhe uma delas ao acaso.
const EP_SAME={too:'2',to:'2',for:'4',hear:'here',their:'there',by:'buy',bye:'buy',dad:'dad',wifi:'wifi',okay:'ok',favourite:'favorite'};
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
  return `<div class="epv">${epBar(c)}${epStage(p.ep,it.w||'o',E.talker)}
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
    d.cur={v:2,n,step:rv.length?'rever':'ouvir',i:0,xp:0,ok:0,tot:0,rv};
  }
  epEnter();epTr=false;view='ep';touch();save();render();window.scrollTo(0,0);epAuto();
}
const EP_ACT={
  epFirst:()=>{if(!S.level){S.level='A1';if(S.topicIdx.A1==null)S.topicIdx.A1=0;}epBegin(0);},
  epStart:a=>epBegin(+a),
  epReview:()=>epBegin(-1),
  epPick:a=>{epSel=+a;render();},
  epExit:()=>{epEnter();epSel=null;view='home';render();},
  epClose:()=>{epEnter();S.ep.cur=null;epSel=null;touch();save();view='home';render();window.scrollTo(0,0);},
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
