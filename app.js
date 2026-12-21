
'use strict';
let ac,muted=false;
function A(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d,o={}){const a=A();if(!a||muted)return;const t=a.currentTime+(o.at||0),os=a.createOscillator(),g=a.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(g);g.connect(a.destination);os.start(t);os.stop(t+d+.03)}
function nz(at,d,o={}){const a=A();if(!a||muted)return;const t=a.currentTime+at,n=Math.max(1,Math.floor(a.sampleRate*d)),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,o.p||4);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type=o.type||'bandpass';f.frequency.value=o.f||3000;f.Q.value=o.q||1;g.gain.value=o.v||.5;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t)}
function chirp(at,o={}){const a=A();if(!a||muted)return;const t=a.currentTime+at,d=o.d||.16,f0=(o.f||1100)*(1+(Math.random()-.5)*.08),os=a.createOscillator(),lfo=a.createOscillator(),lg=a.createGain(),bp=a.createBiquadFilter(),g=a.createGain();os.type='triangle';os.frequency.setValueAtTime(f0,t);os.frequency.exponentialRampToValueAtTime(f0*(o.up||1.6),t+d*.45);os.frequency.exponentialRampToValueAtTime(f0*(o.end||1.15),t+d);lfo.frequency.value=o.vib||26;lg.gain.value=f0*.035;lfo.connect(lg);lg.connect(os.frequency);bp.type='bandpass';bp.frequency.value=f0*1.8;bp.Q.value=.8;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.28,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(bp);bp.connect(g);g.connect(a.destination);os.start(t);lfo.start(t);os.stop(t+d+.03);lfo.stop(t+d+.03)}
function nom(at,k=0){const a=A();if(!a||muted)return;const t=a.currentTime+at,d=.12,os=a.createOscillator(),bp=a.createBiquadFilter(),g=a.createGain(),f0=430+k*35+Math.random()*25;os.type='sawtooth';os.frequency.setValueAtTime(f0,t);os.frequency.linearRampToValueAtTime(f0*1.18,t+d*.4);os.frequency.linearRampToValueAtTime(f0*.95,t+d);bp.type='bandpass';bp.Q.value=5;bp.frequency.setValueAtTime(650,t);bp.frequency.linearRampToValueAtTime(1500,t+d*.4);bp.frequency.linearRampToValueAtTime(520,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.7,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(bp);bp.connect(g);g.connect(a.destination);os.start(t);os.stop(t+d+.03)}
function crunch(n,span,v){for(let i=0;i<n;i++)nz(Math.random()*span,.01+Math.random()*.02,{f:2200+Math.random()*3800,q:3+Math.random()*4,v:v*(.6+Math.random()*.4)})}

const SFX={
 crack(n){crunch(3+n*2,.06+n*.03,.7);nz(0,.05,{f:900,q:1.2,v:.35});tone(190+Math.random()*50,.07,{to:90,v:.22})},
 hatch(){crunch(16,.28,.75);nz(0,.12,{f:700,q:1,v:.4});tone(150,.16,{to:60,v:.4});tone(420,.09,{to:160,v:.14,at:.26});chirp(.36,{f:1200,up:1.5,d:.14});chirp(.54,{f:1500,up:1.7,d:.22})},
 start(){chirp(0,{f:1000,up:1.8,d:.2})},
 feed(){crunch(7,.2,.8);nz(0,.04,{f:1400,q:1,v:.25})},
 pet(){chirp(0,{f:620,up:1.25,end:1.05,d:.35,vib:9,v:.16})},
 hug(){chirp(0,{f:700,up:1.3,end:1.1,d:.45,vib:6,v:.22});chirp(.5,{f:850,up:1.4,end:1.2,d:.42,vib:7,v:.22});[523,659,784].forEach(f=>tone(f,.9,{v:.04}))},
 chat(){chirp(0,{f:1100,d:.12});chirp(.15,{f:1350,up:1.5,d:.15})},
 gift(){[0,1,2,3,4].forEach(i=>chirp(i*.12,{f:900+i*170,up:1.5,d:.13}));[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,{type:'triangle',v:.1,at:.1+i*.1}))}
};

const C=window.LOVE_CONFIG,$=id=>document.getElementById(id);
const fresh=()=>({started:false,name:'Pingu',fed:[],hugged:0,chats:[],gift:false});
let s=fresh(),taps=0,timer;
const points=()=>Math.min(100,s.fed.length*10+s.hugged*15+s.chats.length*10);

function render(){
 const p=points();
 $('opening').hidden=s.started;
 $('game').hidden=!s.started;
 $('percent').textContent=p+'%';
 $('progress').value=p;
 $('level').textContent=p===100?'Forever Love':p>=75?'Happy Love':p>=50?'Growing Love':p>=25?'Little Love':'Baby Love';
 $('count').textContent=`${s.fed.length+s.hugged+s.chats.length}/9 activities`;
 $('petLabel').textContent=s.name;
 $('lock').textContent=p===100?'':'🔒';
 $('penguin').classList.toggle('royal',p===100);
 $('hint').textContent=p===100?'Your surprise is unlocked! ♡':'Try every activity first to unlock the surprise!'
}

function react(message,icon){
 $('speech').textContent=message;
 $('penguin').classList.add('happy');
 const e=$('effect');
 e.textContent=icon;
 e.classList.remove('pop');
 void e.offsetWidth;
 e.classList.add('pop');
 clearTimeout(timer);
 timer=setTimeout(()=>{$('penguin').classList.remove('happy');e.textContent=''},1600)
}

function el(tag,cls,text){
 let n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;
 return n
}

function btn(text,fn,disabled=false,cls='choice'){
 let b=el('button',cls,text);
 b.disabled=disabled;
 b.onclick=fn;
 return b
}

const modal=$('modal'),body=$('modalBody');

function show(title){
 $('modalTitle').textContent=title;
 body.replaceChildren();
 if(!modal.open)modal.showModal()
}

function feed(){
 show('🍵 Snack time');
 body.append(el('p','','What should we feed '+s.name+'? Each new treat gives +10 love points.'));
 const list=el('div','choices');
 C.foods.forEach((f,i)=>list.append(btn(`${f.icon} ${f.name}${s.fed.includes(i)?' • tried':' +10 ♡'}`,()=>{
  if(!s.fed.includes(i))s.fed.push(i);
  SFX.feed();
  render();
  modal.close();
  react(f.reply,f.icon)
 })));
 body.append(list)
}

function hug(){
 show('🫂 A little hug');
 body.append(el('p','','Give '+s.name+' two special hugs. Each hug gives +15 love points.'));
 body.append(el('div','giftbox','🫂'));
 body.append(btn(s.hugged<2?'Hug tight (+15)':'Hug again ♡',()=>{
  s.hugged=Math.min(2,s.hugged+1);
  SFX.hug();
  render();
  modal.close();
  react('That hug is so warm, '+C.nickname+'!','💙')
 },false,'primary'))
}

function chat(){
 show('💬 Talk to '+s.name);
 const log=el('div','chatlog');
 log.setAttribute('aria-live','polite');
 log.append(el('div','bubble','Hiii, '+C.nickname+'! What do you want to talk about?'));
 const list=el('div','choices');
 C.chats.forEach((c,i)=>list.append(btn(c.q+(s.chats.includes(i)?'':' +10 ♡'),()=>{
  if(!s.chats.includes(i))s.chats.push(i);
  SFX.chat();
  render();
  log.append(el('div','bubble mine',c.q),el('div','bubble',c.a));
  log.scrollTop=log.scrollHeight;
  react(c.a,'💬')
 })));
 body.append(log,list)
}

function confetti(){
 const layer=el('div','celebration');
 for(let i=0;i<65;i++){
  const a=el('i','confetti');
  a.style.left=Math.random()*100+'%';
  a.style.background=['#8bc4ec','#f5c987','#f5afc4','#b6b4e8'][i%4];
  a.style.animationDelay=Math.random()*.7+'s';
  a.style.setProperty('--drift',(Math.random()*200-100)+'px');
  layer.append(a)
 }
 document.body.append(layer);
 setTimeout(()=>layer.remove(),3500)
}

function gift(){
 show('🎁 Special delivery');
 body.append(el('div','giftbox',s.gift?'💌':'🎁'));

 if(points()<100){
  body.append(el('p','',`The gift is still locked. Your love meter is only at ${points()}%. Try 3 treats, 2 hugs, and 4 chats.`));
  return
 }

 if(!s.gift){
  body.append(btn('Open gift',()=>{
   s.gift=true;
   SFX.gift();
   render();
   gift();
   confetti();
   react('My Dearest, '+C.nickname+'!')
  },false,'primary'));
  return
 }

 const parts=C.letter.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 const paper=el('div','letter');
 if(parts.length>2){
  paper.append(el('p','greet',parts[0]));
  parts.slice(1,-1).forEach(t=>paper.append(el('p','lbody',t)));
  paper.append(el('div','divider','♡'));
  paper.append(el('p','sign',parts[parts.length-1]));
  paper.append(el('div','end','♡'))
 }else parts.forEach(t=>paper.append(el('p','lbody',t)));
 
 body.append(paper)
}

const EGG='<svg viewBox="0 0 120 140" width="110" height="128" aria-hidden="true"><path d="M60 8C30 8 12 62 12 92c0 28 21 42 48 42s48-14 48-42C108 62 90 8 60 8Z" fill="#fffaf2" stroke="#ecd9b8" stroke-width="3"/><circle cx="38" cy="96" r="7" fill="#cfe6f5"/><circle cx="84" cy="104" r="9" fill="#cfe6f5"/><circle cx="72" cy="62" r="5" fill="#f9d6e0"/><circle cx="44" cy="68" r="4" fill="#cfe6f5"/><ellipse cx="42" cy="44" rx="7" ry="13" fill="#fff" opacity=".8" transform="rotate(18 42 44)"/><g fill="none" stroke="#5f8199" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path class="c c1" d="M62 26L52 44L64 54L54 72"/><path class="c c2" d="M54 72L72 80L64 94L84 102M72 80L90 74"/><path class="c c3" d="M64 54L44 62L50 78L30 86M50 78L46 100"/></g></svg>';

function setEgg(){
 const e=$('egg');
 e.className='egg';
 e.innerHTML=EGG
}

function hatch(e){
 setTimeout(()=>{
  e.classList.remove('shake');
  e.classList.add('burst');
  SFX.hatch();
  for(let i=0;i<9;i++){
   const p=el('i','eggshard'),a=i/9*Math.PI*2;
   p.style.setProperty('--dx',Math.cos(a)*(70+i%3*18)+'px');
   p.style.setProperty('--dy',Math.sin(a)*(60+i%2*25)-20+'px');
   p.style.setProperty('--r',(i*57-120)+'deg');
   e.append(p);
   setTimeout(()=>p.remove(),900)
  }
  setTimeout(()=>{
   const c=el('span','chick','🐧'),v=e.querySelector('svg');
   if(v)v.replaceWith(c);
   e.classList.add('hatched');
   $('naming').hidden=false
  },280)
 },450)
}

$('mute').onclick=()=>{
 muted=!muted;
 $('mute').textContent=muted?'🔇':'🔊';
 $('mute').setAttribute('aria-label',muted?'Turn sound on':'Turn sound off')
};

setEgg();
$('partner').textContent=C.partner;

$('egg').onclick=()=>{
 if(taps>=3)return;
 taps++;
 const e=$('egg');
 e.classList.remove('shake');
 void e.offsetWidth;
 e.classList.add('shake','crack'+taps);
 $('eggText').textContent=taps===1?'Crack! A tiny crack... (1/3)':taps===2?'Crack crack! Almost there (2/3)':'Hello! I’m your little penguin.';
 SFX.crack(taps);
 if(taps===3)hatch(e)
};

$('start').onclick=()=>{
 s.name=$('petName').value.trim()||'Pingu';
 s.started=true;
 SFX.start();
 render();
 react('Hello, '+C.nickname+'!','💙')
};

function resetGame(){
 s=fresh();
 taps=0;
 setEgg();
 $('eggText').textContent='Tap the egg 3 times to hatch your little friend!';
 $('naming').hidden=true;
 $('petName').value='Pingu';
 $('speech').textContent='Hello, '+C.nickname+'!';
 render()
}

$('reset').onclick=()=>{
 show('↻ Start over?');
 body.append(el('p','','Start over from the beginning? All your progress will be erased.'));
 const row=el('div','choices');
 row.append(
  btn('Yes, restart from the egg',()=>{
   modal.close();
   resetGame()
  },false,'primary'),
  btn('Cancel',()=>modal.close())
 );
 body.append(row)
};

$('close').onclick=()=>modal.close();

const handlers={feed,hug,chat,gift};
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=handlers[b.dataset.open]);

// Pet/tap the penguin for a cute reaction (no points).
const petLines=['Hehe, that tickles...','This feels so nice~','More, more!','Your hands are so warm ♡','I’m so happy!'];
let petAt=0,petN=0,down=false;
function petIt(){
 const n=Date.now();
 if(n-petAt<900||!s.started)return;
 petAt=n;
 SFX.pet();
 react(petLines[petN++%petLines.length],'💗')
}
const pg=$('penguin');
pg.addEventListener('pointerdown',e=>{down=true;petIt()});
pg.addEventListener('pointermove',()=>{if(down)petIt()});
['pointerup','pointercancel','pointerleave'].forEach(t=>pg.addEventListener(t,()=>down=false));
pg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();petIt()}});
pg.tabIndex=0;

// The penguin occasionally asks for something until every activity is tried.
const asks=()=>{
 const o=[];
 if(s.fed.length<C.foods.length)o.push([s.name+' is hungry... a snack, please? 🍵','🍵']);
 if(s.hugged<2)o.push(['Can I have a hug, '+C.nickname+'?','🫂']);
 if(s.chats.length<C.chats.length)o.push(['Talk to me, '+C.nickname+'!','💬']);
 o.push(['Pet me, I want some cuddles~','💗']);
 return o
};
let askN=0;
setInterval(()=>{
 if(!s.started||modal.open||points()>=100)return;
 const o=asks(),[m,i]=o[askN++%o.length];
 $('speech').textContent=m;
 const e=$('effect');e.textContent=i;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');
 setTimeout(()=>{if(!$('penguin').classList.contains('happy'))e.textContent=''},1600)
},18000);

render();
