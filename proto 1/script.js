{
const $=s=>document.querySelector(s);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- audio ---------- */
let ac=null,master,dry,wet,lp,on=false;
const P={edit:.35,dist:.3};
function initAudio(){
 if(ac)return;
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.gain.value=.8;
 lp=ac.createBiquadFilter();lp.type="lowpass";
 dry=ac.createGain();wet=ac.createGain();
 const cv=ac.createConvolver(),len=ac.sampleRate*2.2,ir=ac.createBuffer(2,len,ac.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
 cv.buffer=ir;
 master.connect(lp);lp.connect(dry);lp.connect(cv);cv.connect(wet);dry.connect(ac.destination);wet.connect(ac.destination);
 setSpace();
}
function setSpace(){if(!ac)return;const d=P.dist;lp.frequency.value=18000*Math.pow(1-d,2.2)+500;wet.gain.value=d*.9;dry.gain.value=1-d*.6}
let nb=null;
function noise(){if(nb)return nb;const n=ac.sampleRate;nb=ac.createBuffer(1,n,n);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return nb}
function env(g,t,a,dec,peak){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function nz(t,type,f,q,dec,peak,a=.002){const s=ac.createBufferSource();s.buffer=noise();const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();env(g,t,a,dec,peak);s.connect(b);b.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+a+dec+.05)}
function tone(t,type,f0,f1,dec,peak){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dec*.8);const g=ac.createGain();env(g,t,.003,dec,peak);o.connect(g);g.connect(master);o.start(t);o.stop(t+dec+.05)}
const PENT=[220,247,294,330,392,440,494,587];
const V=[
 {n:"Chair bump",s:"kick",f:(t,k)=>{tone(t,"sine",130,42,.32*k,.9);nz(t,"lowpass",300,1,.06*k,.5)}},
 {n:"Paper pages",s:"snare",f:(t,k)=>{nz(t,"bandpass",2400,.8,.16*k,.7);for(let i=1;i<4;i++)nz(t+i*.011,"highpass",4000,1,.02,.25)}},
 {n:"Jar lid",s:"clink",f:(t,k)=>{tone(t,"sine",2100,2050,.18*k,.18);tone(t,"sine",3320,3300,.12*k,.12);nz(t,"highpass",6000,1,.01,.3)}},
 {n:"Footstep",s:"low tap",f:(t,k)=>{nz(t,"lowpass",650,2,.12*k,.8,.006)}},
 {n:"Candy wrapper",s:"hi-hat",f:(t,k)=>{nz(t,"highpass",7500,.7,.045*k,.35);if(Math.random()<.5)nz(t+.018,"highpass",9000,1,.02,.15)}},
 {n:"Humming",s:"tone",f:(t,k,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.value=PENT[(i*3)%8];env(g,t,.04,.5*k,.16);o.connect(g);g.connect(master);o.start(t);o.stop(t+.6*k+.1)}}
];
const editK=()=>.3+P.edit*1.6;

const snd=$("#snd");
if(!snd)addEventListener("pointerdown",()=>{try{initAudio();ac.resume();on=true}catch(e){}},{once:true,capture:true});
if(snd)snd.addEventListener("click",async()=>{
 try{initAudio();await ac.resume()}catch(e){snd.textContent="No audio";return}
 on=!on;snd.setAttribute("aria-pressed",on);snd.textContent=on?"Sound on":"Sound off";
});


/* ---------- objects: text in the shape of things ---------- */
const Rc=(x,y,a,b,c,d)=>x>=a&&x<=c&&y>=b&&y<=d,El=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const SFX={
 bottle:t=>{tone(t,"sine",620,300,.14,.5);nz(t,"bandpass",900,3,.08,.4)},
 plane:t=>{nz(t,"lowpass",260,1,1.6,.6,.5);tone(t,"sawtooth",92,80,1.8,.04)}
};
const OBJ=[
{place:"in",who:"A chair",file:"sounds/chair.wav",t:"Bumping into the ordinary",sub:"Happy accidents",h:122,v:t=>V[0].f(t,1.2),
 s:(x,y)=>Rc(x,y,58,0,74,68)||Rc(x,y,14,54,74,68)||Rc(x,y,16,68,28,122)||Rc(x,y,62,68,74,122)||Rc(x,y,16,94,74,100),
 x:"A chair is the most average object in an indoor room, which is exactly why the book begins with one. Bumping into it is an accident you did not plan, yet once you hear it you recognise its use: the thud is a kick drum, the scrape is a texture, the creak is a hook. Happy accidents are not luck alone. They come to people who are listening when they happen, and who keep the recorder running long enough for the ordinary to slip and become music."},
{place:"in",who:"A plastic bottle",file:"sounds/plastic bottle.flac", t:"An original source",sub:"Bricolage",h:150,v:t=>SFX.bottle(t),
 s:(x,y)=>Rc(x,y,40,0,60,10)||Rc(x,y,43,10,57,30)||(y>=30&&y<50&&Math.abs(x-50)<=7+(y-30)*.95)||Rc(x,y,24,50,76,132)||El(x,y,50,132,26,16),
 x:"Drop a plastic bottle from five feet and you get a sound that has never existed before and never will again. No one else can play it and no record holds it. Trim the start and the end, keep only the hollow knock, and it can stand in for a snare. The bottle is not original; the way you use it is. That is bricolage: building something new from whatever is close at hand, owned by no one and free at your fingertips."},
{place:"in",who:"A jar",file:"sounds/glass jar.wav", t:"Where you cut",sub:"Editing",h:114,v:t=>V[2].f(t,1),
 s:(x,y)=>Rc(x,y,20,0,80,12)||Rc(x,y,26,12,74,18)||Rc(x,y,14,32,86,98)||Rc(x,y,28,18,72,112)||El(x,y,28,32,14,14)||El(x,y,72,32,14,14)||El(x,y,28,98,14,14)||El(x,y,72,98,14,14),
 x:"The closing of a jar is a small domestic click most people stop hearing years before they stop making it. Recorded close, it is bright and metallic. Move the edit point a fraction to the left or right and its rhythm changes completely. Leave the ring and it becomes a bell; clip it hard and it becomes a tick. Every choice at the waveform narrows the next one, until a track begins to have an identity of its own."},
{place:"in",who:"A stack of pages",file:"sounds/fliiping pages.wav", t:"The weight of a source",sub:"Personal association",h:92,v:t=>V[1].f(t,1.3),
 s:(x,y)=>{const L=x>=2&&x<=48,R=x>=52&&x<=98;if(!L&&!R)return false;const u=L?(x-2)/46:(x-52)/46,k=Math.sin((L?u:1-u)*Math.PI/2);return y>=4+14*(1-k)&&y<=88-8*(1-k)},
 x:"Pages can carry more than paper. Honig made percussion from a book review his father had written, ruffling the sheets, rubbing them together, dropping the stack on a shelf. To a listener it was only paper. To him it bent the melodies and the mood. Over time the sounds became themselves, pieces to be arranged, while their origin stayed at the back of his mind. Holding both, where a sound came from and where you take it, is part of the craft."},
{place:"in",who:"A candy wrapper",file:"sounds/candywrapper.wav", t:"Balance",sub:"Drums and tones",h:84,v:t=>V[4].f(t,1.4),
 s:(x,y)=>El(x,y,50,42,22,22)||Rc(x,y,30,24,70,60)||(x>=2&&x<30&&Math.abs(y-42)<=3+(30-x)*.95)||(x>70&&x<=98&&Math.abs(y-42)<=3+(x-70)*.95),
 x:"A candy wrapper can give you a hi-hat and a snare in the same crinkle. Put it beside a piano or a trumpet and two worlds start talking: the handmade and the tried and tested, the accidental and the composed. There is no need to abandon tradition to be modern. The best results tend to come from balance, an object never meant to be an instrument sitting next to one that always was."},
{place:"out",who:"Footsteps",file:"sounds/footsteps.wav", t:"Patterns we can't help hearing",sub:"Rhythm",h:146,v:t=>{V[3].f(t,1);V[3].f(t+.32,1)},
 s:(x,y)=>El(x,y,27,40,18,28)||El(x,y,27,96,13,15)||El(x,y,73,70,18,28)||El(x,y,73,126,13,15),
 x:"Walk down a flight of stairs and you are already making a rhythm. Our brains want everything to become music, to fall into a pattern, the same way we want our lives to become a story. Footsteps on one particular street, with a bag of groceries jostling, can combine into a new object you could never have planned. You only find these moments by sifting a recording several times, with a perspective built over years."},
{place:"out",who:"A plane overhead", file:"sounds/plane.wav", t:"Sounds from a distance",sub:"Space",h:128,v:t=>SFX.plane(t),
 s:(x,y)=>{const d=Math.abs(x-50);return El(x,y,50,62,8,62)||(d<=48&&y>=42+d*.22&&y<=64+d*.1)||(d<=18&&y>=106+d*.3&&y<=120)},
 x:"A plane sounds different over an open field than over a crowded city. Distance adds layers: the sound arrives changed by everything it crossed, so you begin to imagine where it came from and why. The tail of the hum as it veers away is a natural effect no plug-in quite matches. Distance outlines a space without giving away its secrets, and it can open up a track even when everything else is tight and close."},
{place:"in",who:"A microphone", file:"sounds/microphone.wav" , t:"Listen",sub:"Attention",h:150,v:t=>V[5].f(t,1.6,2),
 s:(x,y)=>El(x,y,50,24,22,24)||Rc(x,y,40,47,60,54)||Rc(x,y,44,54,56,118)||Rc(x,y,46,118,54,138)||Rc(x,y,20,138,80,150),
 x:"Listening is the whole request. We worry so much about what is in front of us that we forget what is around us. Ears report a larger world than eyes: we hear the ocean and the highway before we see them. Reinvent how you listen and it changes how you move, observe and react, and those changes spread outward. Point the microphone at the room, step back, step closer, and let the space become the effect."}
];
const COLS=40,CELL=16/7.8*100/COLS,AMT=.5;
function shape(o){const rows=Math.ceil(o.h/CELL),m=[];for(let r=0;r<rows;r++){let l="";for(let c=0;c<COLS;c++)l+=o.s((c+.5)*100/COLS,(r+.5)*CELL)?"#":" ";m.push(l)}return m}
function pour(o,amt,seed){const src=(o.x.toUpperCase()+" / ").replace(/\s+/g," ");let k=0,r0=seed,prev="";
 const rnd=()=>(r0=(r0*9301+49297)%233280)/233280,n=o.m.length;
 return o.m.map((l,r)=>[...l].map(c=>{if(c===" ")return" ";let ch=src[k++%src.length];const p=Math.pow(r/n,1.8)*amt,q=rnd();
  if(ch!==" "&&q<p)ch=q<p*.35?" ":q<p*.7&&prev.trim()?prev:"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(rnd()*26)];prev=ch;return ch}).join("")).join("\n")}
const objs=$("#objs");
if(objs){
OBJ.forEach(o=>o.m=shape(o));
objs.innerHTML=OBJ.map((o,i)=>`<article class="obj${i?"":" open"}" data-i="${i}" data-place="${o.place}">
 <button aria-expanded="${!i}" aria-controls="ob${i}"><span class="vt">${o.who}</span><span class="pl">${o.place==="in"?"Indoors":"Outdoors"}</span></button>
 <div class="body" id="ob${i}">
 <pre tabindex="0" aria-label="${o.who}. ${o.x}">${pour(o,reduce?0:AMT,i+3)}</pre></div></article>`).join("");
function resolve(el,to){const i=+el.dataset.i,o=OBJ[i],pre=el.querySelector("pre");if(reduce)return;
 cancelAnimationFrame(el._a);let a=el._v??AMT;
 const step=()=>{a+=(to-a)*.16;if(Math.abs(to-a)<.01)a=to;el._v=a;pre.textContent=pour(o,a,i+3);if(a!==to)el._a=requestAnimationFrame(step)};step()}
function openObj(el){for(const s of objs.children){const o=s===el;s.classList.toggle("open",o);s.querySelector("button").setAttribute("aria-expanded",o);if(!o)resolve(s,AMT)}}
let nowPlaying=null;
const play=i=>{const o=OBJ[i];
 if(o.file){if(nowPlaying)nowPlaying.pause();nowPlaying=new Audio(o.file);nowPlaying.play().catch(()=>{});return}
 if(on&&ac&&ac.state=="running")o.v(ac.currentTime+.01)};
for(const el of objs.children){
 el.querySelector("button").addEventListener("click",()=>{openObj(el);play(el.dataset.i)});
 const pre=el.querySelector("pre"),lean=()=>{resolve(el,0);play(el.dataset.i)};
 pre.addEventListener("pointerenter",lean);pre.addEventListener("focus",lean);
 pre.addEventListener("pointerleave",()=>resolve(el,AMT));pre.addEventListener("blur",()=>resolve(el,AMT))}
const fb=[...document.querySelectorAll(".filters button")];
fb.forEach(b=>b.addEventListener("click",()=>{fb.forEach(x=>x.setAttribute("aria-pressed",x===b));
 for(const el of objs.children)el.hidden=b.dataset.f!=="all"&&el.dataset.place!==b.dataset.f;
 if(objs.querySelector(".obj.open[hidden]")||!objs.querySelector(".obj.open"))openObj(objs.querySelector(".obj:not([hidden])"))}));

}

/* ---------- sequencer ---------- */
const N=16,grid=$("#grid");
if(grid){
let pat=[
"1000001010000010","0000100000001000","0010000000100001","1010101010101010","0110011001100110","1000000010000000"
].map(r=>[...r].map(Number)),hist=[];
function draw(){grid.innerHTML=V.map((v,r)=>`<div class="lab">${v.n}<small>${v.s}</small></div>`+pat[r].map((x,c)=>`<button class="step" data-r="${r}" data-c="${c}" aria-pressed="${!!x}" aria-label="${v.n}, step ${c+1}"></button>`).join("")).join("")}
draw();
grid.addEventListener("click",e=>{const b=e.target.closest(".step");if(!b)return;const r=+b.dataset.r,c=+b.dataset.c;
 save();pat[r][c]^=1;b.setAttribute("aria-pressed",!!pat[r][c]);if(pat[r][c]&&on&&ac)V[r].f(ac.currentTime+.01,editK(),c)});
function save(){hist.push(pat.map(r=>r.slice()));if(hist.length>30)hist.shift();$("#undo").disabled=false}
$("#undo").addEventListener("click",()=>{if(!hist.length)return;pat=hist.pop();draw();$("#undo").disabled=!hist.length});
$("#clear").addEventListener("click",()=>{save();pat=pat.map(r=>r.map(()=>0));draw()});
$("#rand").addEventListener("click",()=>{save();const dens=[.22,.15,.12,.4,.5,.14];pat=pat.map((r,i)=>r.map(x=>Math.random()<.35?(Math.random()<dens[i]?1:0):x));draw()});
let bpm=96,playing=false,cur=0,next=0,timer=null;
const lbl={edit:["clipped","tight","natural","let it ring"],dist:["close to the mic","across the room","down the hallway","two blocks away"]};
function setLbl(k,v){$("#"+k+"O").textContent=lbl[k][Math.min(3,Math.floor(v*4))]}
$("#tempo").addEventListener("input",e=>{bpm=+e.target.value;$("#tempoO").textContent=bpm});
$("#edit").addEventListener("input",e=>{P.edit=e.target.value/100;setLbl("edit",P.edit)});
$("#dist").addEventListener("input",e=>{P.dist=e.target.value/100;setLbl("dist",P.dist);setSpace()});
setLbl("edit",P.edit);setLbl("dist",P.dist);
function sched(){while(next<ac.currentTime+.12){const c=cur,t=next;
 pat.forEach((r,i)=>{if(r[c])V[i].f(t,editK(),c)});
 setTimeout(()=>mark(c),Math.max(0,(t-ac.currentTime)*1000));
 next+=60/bpm/4;cur=(cur+1)%N}}
function mark(c){if(!playing)return;for(const b of grid.querySelectorAll(".step.now"))b.classList.remove("now");for(const b of grid.querySelectorAll(`.step[data-c="${c}"]`))b.classList.add("now")}
$("#play").addEventListener("click",async()=>{
 try{initAudio();await ac.resume()}catch(e){return}
 on=true;if(snd){snd.setAttribute("aria-pressed",true);snd.textContent="Sound on"}
 playing=!playing;$("#play").textContent=playing?"Stop":"Play";
 if(playing){cur=0;next=ac.currentTime+.05;timer=setInterval(sched,25);sched()}
 else{clearInterval(timer);for(const b of grid.querySelectorAll(".step.now"))b.classList.remove("now")}});

}

/* ---------- nav state ---------- */
const links=[...document.querySelectorAll("nav .links a[data-sec]")];
const secs=["objects"].map(id=>document.getElementById(id)).filter(Boolean);
if(secs.length&&links.length){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.dataset.sec===e.target.id))},{rootMargin:"-40% 0px -55% 0px"});secs.forEach(s=>io.observe(s))}
}
