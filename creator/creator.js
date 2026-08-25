(function(){
"use strict";
const $=id=>document.getElementById(id);
const KEY="whisperpost-v11";
const defaults={recipient:"",sender:"",greeting:"Dear",signature:"With love,",message:"",envelope:"aurora",envelopeDesign:"celestial",waxSeal:"heart",waxColor:"ruby",stamp:"rose",ornament:"none",paper:"ivory",border:"gold",watermark:"heart",texture:"paper",corner:"none",bodyFont:"'Playfair Display',serif",signatureFont:"'Great Vibes',cursive",ink:"#4f4038",sound:"none",volume:1,effect:"none",effectIntensity:3,protected:false,passcode:""};
const palettes={aurora:{front:["#8c72ff","#1c1547"],flap:["#e7dcff","#7359cf"],back:["#2b205e","#765ed1"],glow:"#b8a7ff"},moonlit:{front:["#3c66aa","#09182f"],flap:["#b9cff7","#34548f"],back:["#182f5b","#587ebd"],glow:"#9cc4ff"},rose:{front:["#f7abc4","#641f3e"],flap:["#ffe1eb","#b94f77"],back:["#7b294d","#dc7da1"],glow:"#ffb9d1"},sakura:{front:["#ffc6dc","#8e3765"],flap:["#fff0f6","#d77ba4"],back:["#a84977","#f4bfd6"],glow:"#ffd4e4"},champagne:{front:["#f6e5b9","#75501b"],flap:["#fff7dc","#c89f4d"],back:["#795622","#d9b568"],glow:"#ffe9ae"},amethyst:{front:["#c8b0ff","#3d2164"],flap:["#f2e9ff","#956ecf"],back:["#4e2b78","#a581dd"],glow:"#ddc5ff"},emerald:{front:["#55c89b","#103d35"],flap:["#c6f5df","#3f9d7d"],back:["#185344","#4aa884"],glow:"#98f4ca"},ruby:{front:["#ef6177","#45091f"],flap:["#ffc0c9","#ad304f"],back:["#5d112d","#bd3d5d"],glow:"#ff8ea1"},obsidian:{front:["#4a4857","#08080d"],flap:["#b5acc4","#393542"],back:["#15151c","#514c5e"],glow:"#d6c8ff"},twilight:{front:["#6676c8","#181445"],flap:["#c9d0ff","#5a5fc0"],back:["#262052","#6e75c4"],glow:"#aeb9ff"}};
const wax={ruby:"radial-gradient(circle at 30% 25%,#ff7d91,#b9103a 55%,#5b061b)",rose:"radial-gradient(circle at 30% 25%,#ffd0dd,#dc4e7b 55%,#841d45)",gold:"radial-gradient(circle at 30% 25%,#fff5bd,#d5a43c 55%,#775615)",amethyst:"radial-gradient(circle at 30% 25%,#ead8ff,#8c56d3 55%,#492379)",emerald:"radial-gradient(circle at 30% 25%,#c4f7da,#39a97a 55%,#155b43)",obsidian:"radial-gradient(circle at 30% 25%,#777,#25252b 55%,#08080b)"};
const seals={heart:"❤️",rose:"🌹",butterfly:"🦋",moon:"🌙",star:"⭐",crown:"👑",diamond:"💎",dove:"🕊️"};
const stamps={rose:"🌹",moon:"🌙",bird:"🕊️",butterfly:"🦋",star:"✦",crown:"♛",post:"✉",none:""};
const sounds={rain:"rain.mp3",fireplace:"fireplace.mp3",piano:"piano.mp3",ocean:"ocean.mp3",cafe:"cafe.mp3",birds:"birds.mp3",thunder:"thunder.mp3",vinyl:"vinyl.mp3"};
const effects={petals:"🌸",sparkles:"✦",snow:"❄",hearts:"♡",dust:"·",fireflies:"•",constellation:"✧",aurora:"◌",embers:"•",moonmotes:"✦"};
const papers={ivory:["#fffdf8","#f0e0cf"],blush:["#fff6f9","#f1d2df"],moon:["#f6f9ff","#d8e3f4"],garden:["#f7fff8","#d6eadb"],midnight:["#17151b","#34291e"],parchment:["#f3e1b8","#caa36a"]};
const borders={gold:"2px solid #c89a4b",double:"6px double #b58a3d",rose:"4px solid #d58da4",vine:"4px solid #759b70",lace:"6px dotted #b38a72",none:"none"};
let state=load(); let audio=new Audio(); audio.loop=true; let audioPlaying=false;
function load(){
  try{
    const current=JSON.parse(localStorage.getItem(KEY)||"null");
    if(current) return Object.assign({},defaults,current);
    const old=JSON.parse(localStorage.getItem("whisperpost-v10")||localStorage.getItem("whisperpost-v9")||localStorage.getItem("whisperpost-v7")||"null");
    if(old) return Object.assign({},defaults,old);
  }catch(e){}
  return Object.assign({},defaults);
}
function save(silent=true){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{};$("saveState").textContent="Saved · "+new Date().toLocaleTimeString();if(!silent)toast("Draft saved 💾")}
function toast(t){$("toast").textContent=t;$("toast").classList.remove("hidden");clearTimeout(toast._t);toast._t=setTimeout(()=>$("toast").classList.add("hidden"),1600)}
function update(k,v){
  state[k]=v;
  if(k==="sound"){
    stopSound();
  }
  render();
  save(true);
  if(k==="sound" && v!=="none") previewSound();
}
function renderPalettes(){const g=$("paletteGrid");g.innerHTML="";Object.entries(palettes).forEach(([name,p])=>{const b=document.createElement("button");b.className="palette"+(state.envelope===name?" active":"");b.type="button";b.style.background=`linear-gradient(135deg,${p.front[0]},${p.front[1]} 58%,${p.flap[1]})`;b.innerHTML=`<span>${name}</span>`;b.onclick=()=>update("envelope",name);g.appendChild(b)})}
function renderEnvelope(){const p=palettes[state.envelope]||palettes.aurora;const frontBg=`linear-gradient(135deg,${p.front[0]},${p.front[1]})`;const backBg=`linear-gradient(135deg,${p.back[0]},${p.back[1]})`;const front=$('envFront'),back=$('envBack');
front.style.setProperty('--env-front-bg',frontBg);
back.style.setProperty('--env-back-bg',backBg);
/* The envelope faces and their paper surfaces must be opaque and must use the selected palette. */
front.style.setProperty('background',frontBg,'important');
back.style.setProperty('background',backBg,'important');
const frontPaper=front.querySelector('.front-paper');
const backPaper=back.querySelector('.back-paper');
frontPaper.style.setProperty('background',frontBg,'important');
backPaper.style.setProperty('background',backBg,'important');
frontPaper.style.setProperty('opacity','1','important');
backPaper.style.setProperty('opacity','1','important');
const stampKey=Object.prototype.hasOwnProperty.call(stamps,state.stamp)?state.stamp:'rose';
const stampMark=stamps[stampKey]||'';
$('stampFront').dataset.stamp=stampKey;
$('stampFront').textContent=stampMark;
$('stampFront').style.display=stampMark?'grid':'none';
$('stampFront').classList.toggle('empty',!stampMark);
$('wax').textContent=seals[state.waxSeal]||'❤';
$('wax').dataset.seal=state.waxSeal;
$('wax').dataset.waxColor=state.waxColor;
$('wax').style.background=wax[state.waxColor]||wax.ruby;$('designFront').className='design-layer '+state.envelopeDesign;$('designBack').className='design-layer '+state.envelopeDesign;$('ornamentFront').className='ornament front-ornament '+(state.ornament==='none'?'':state.ornament);$('ornamentBack').className='ornament back-ornament '+(state.ornament==='none'?'':state.ornament);$('toPreview').textContent=state.recipient||'Recipient';$('fromPreview').textContent=state.sender||'Sender'}
function renderPaper(){
  const p=papers[state.paper]||papers.ivory;
  const textures={
    paper:"linear-gradient(rgba(120,82,58,.035) 1px,transparent 1px)",
    linen:"repeating-linear-gradient(0deg,rgba(70,45,30,.075) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(70,45,30,.035) 0 1px,transparent 1px 5px)",
    grain:"radial-gradient(rgba(70,50,30,.15) .8px,transparent 1px) 0 0/5px 5px",
    silk:"linear-gradient(115deg,rgba(255,255,255,.45),transparent 24%,rgba(255,255,255,.12) 48%,transparent 72%,rgba(255,255,255,.3))",
    none:""
  };
  const texture=textures[state.texture]||"";
  $("letterPreview").className="letter-paper theme-"+state.paper;
  $("letterPreview").style.backgroundImage=texture?`${texture},linear-gradient(135deg,${p[0]},${p[1]})`:`linear-gradient(135deg,${p[0]},${p[1]})`;
  $("letterPreview").style.border=borders[state.border]||borders.gold;
  $("letterPreview").style.setProperty("--ink",state.ink);
  $("letterPreview").style.color=state.ink;
  $("wm").textContent={heart:"♥",rose:"🌹",butterfly:"🦋",moon:"🌙",stars:"✦",cloud:"☁"}[state.watermark]||"♥";
  $("paperCorners").className="paper-corners "+(state.corner==="none"?"":state.corner);
  $("messagePreview").style.fontFamily=state.bodyFont;
  $("signaturePreview").style.fontFamily=state.signatureFont;
  $("greetingPreview").style.fontFamily="'Dancing Script',cursive";
}
function renderFX(){const layer=$("fx");layer.innerHTML="";layer.dataset.effect=state.effect;const icon=effects[state.effect];if(!icon)return;for(let i=0;i<state.effectIntensity*8;i++){const p=document.createElement("span");p.className="particle";p.textContent=icon;p.style.left=Math.random()*100+"%";p.style.animationDuration=(5+Math.random()*8)+"s";p.style.animationDelay=(-Math.random()*10)+"s";p.style.fontSize=(11+Math.random()*14)+"px";layer.appendChild(p)}}
function syncInputs(){const ids=["recipient","sender","greeting","signature","message","envelopeDesign","waxSeal","waxColor","stamp","ornament","paperTheme","border","watermark","texture","corner","bodyFont","signatureFont","sound","effect","effectIntensity"];ids.forEach(id=>{const el=$(id);if(el)el.value=(id==="paperTheme"?state.paper:state[id])});$("ink").value=state.ink;$("ambientVolume").value=state.volume;$("protected").checked=state.protected;$("passcode").value=state.passcode;$("passWrap").classList.toggle("hidden",!state.protected)}
function render(){syncInputs();renderPalettes();renderEnvelope();renderPaper();renderFX();$("previewTitle").textContent=state.recipient?`For ${state.recipient}`:"A letter for you";$("dateLine").textContent=new Date().toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"});$("greetingPreview").textContent=`${state.greeting||"Dear"} ${state.recipient||"Recipient"},`;$("messagePreview").textContent=state.message||"Your message will appear here...";$("signaturePreview").textContent=state.signature||"With love,";$("senderPreview").textContent=state.sender||"Sender"}
function stopSound(){audio.pause();audio.currentTime=0;audioPlaying=false;$("soundBtn").textContent="▶ Preview"}
function previewSound(){stopSound();if(state.sound==="none")return;audio=new Audio(`../assets/audio/${sounds[state.sound]}`);audio.loop=true;audio.volume=Math.max(.2,Math.min(1,Number(state.volume)||1));audio.play().then(()=>{audioPlaying=true;$("soundBtn").textContent="⏸ Stop"}).catch(()=>toast("Press Preview again to allow audio 🔊"))}
function randomize(){const pick=a=>a[Math.floor(Math.random()*a.length)];state.envelope=pick(Object.keys(palettes));state.envelopeDesign=pick(["botanical","celestial","royal","lace","ribbon","minimal"]);state.waxSeal=pick(Object.keys(seals));state.waxColor=pick(Object.keys(wax));state.stamp=pick(Object.keys(stamps));state.ornament=pick(["none","pearls","lace","stars","vines","goldchain","corners"]);state.paper=pick(Object.keys(papers));state.border=pick(Object.keys(borders));state.watermark=pick(["heart","rose","butterfly","moon","stars","cloud"]);state.texture=pick(["paper","linen","grain","silk","none"]);state.corner=pick(["none","ornate","leaves","stars"]);state.effect=pick(["none",...Object.keys(effects)]);state.sound=pick(["none",...Object.keys(sounds)]);state.volume=.8+Math.random()*.2;render();save(true);previewSound();toast("A new magical mood ✨")}
function pack(){return {v:7,r:state.recipient,f:state.sender,g:state.greeting,sg:state.signature,m:state.message,ep:state.envelope,ed:state.envelopeDesign,ws:state.waxSeal,wc:state.waxColor,st:state.stamp,eo:state.ornament,pt:state.paper,bd:state.border,wm:state.watermark,tx:state.texture,cd:state.corner,bf:state.bodyFont,sf:state.signatureFont,ink:state.ink,snd:state.sound,vol:state.volume,fx:state.effect,fi:state.effectIntensity,lock:state.protected,pc:state.passcode}}
function b64(bytes){let s="";for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}
async function encode(){const raw=new TextEncoder().encode(JSON.stringify(pack()));if("CompressionStream" in window){try{const cs=new CompressionStream("deflate-raw");const w=cs.writable.getWriter();w.write(raw);w.close();return "d."+b64(new Uint8Array(await new Response(cs.readable).arrayBuffer()))}catch{}}return "j."+b64(raw)}
async function openShare(){const data=await encode();const u=new URL("../viewer/view.html",location.href);u.searchParams.set("l",data);
/* Redundant explicit envelope identity parameters make critical visual choices independently recoverable. */
u.searchParams.set("v","14");
u.searchParams.set("ep",state.envelope);
u.searchParams.set("st",state.stamp);
u.searchParams.set("ws",state.waxSeal);
u.searchParams.set("wc",state.waxColor);
$("shareUrl").value=u.href;$("shareRecipient").textContent=state.recipient||"Someone special";$("shareSender").textContent=state.sender||"Someone who cares";$("shareModal").classList.remove("hidden")}
$("saveBtn").onclick=()=>save(false);$("randomBtn").onclick=randomize;$("resetBtn").onclick=()=>{if(confirm("Reset this letter and its design?")){state=Object.assign({},defaults);stopSound();render();save(false)}};$("shareBtn").onclick=openShare;$("closeShare").onclick=()=>$("shareModal").classList.add("hidden");$("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText($("shareUrl").value);toast("Letter link copied 🔗")}catch{const el=$("shareUrl");el.select();document.execCommand("copy");toast("Letter link copied 🔗")}};$("nativeBtn").onclick=async()=>{if(!navigator.share)return toast("Native sharing is unavailable here");try{await navigator.share({title:"A WhisperPost letter 💌",text:"Someone made a letter for you.",url:$("shareUrl").value})}catch{}};$("waBtn").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent("A WhisperPost letter 💌 "+$("shareUrl").value),"_blank");$("tgBtn").onclick=()=>window.open("https://t.me/share/url?url="+encodeURIComponent($("shareUrl").value)+"&text="+encodeURIComponent("A WhisperPost letter 💌"),"_blank");$("mailBtn").onclick=()=>location.href="mailto:?subject="+encodeURIComponent("A letter for you 💌")+"&body="+encodeURIComponent("Open your WhisperPost letter: "+$("shareUrl").value);$("flipBtn").onclick=()=>$("envelope").classList.toggle("flipped");$("soundBtn").onclick=()=>audioPlaying?stopSound():previewSound();
["recipient","sender","greeting","signature","message","envelopeDesign","waxSeal","waxColor","stamp","ornament","paperTheme","border","watermark","texture","corner","bodyFont","signatureFont","sound","effect","effectIntensity"].forEach(id=>$(id).addEventListener("input",e=>update(id==="paperTheme"?"paper":id,e.target.value)));
["envelopeDesign","waxSeal","waxColor","stamp","ornament","paperTheme","border","watermark","texture","corner","bodyFont","signatureFont","sound","effect","effectIntensity"].forEach(id=>$(id).addEventListener("change",e=>update(id==="paperTheme"?"paper":id,e.target.value)));
$("ambientVolume").addEventListener("input",e=>{state.volume=Number(e.target.value);if(audioPlaying)audio.volume=state.volume;save(true)});$("ink").addEventListener("input",e=>update("ink",e.target.value));$("ink").addEventListener("change",e=>update("ink",e.target.value));$("protected").addEventListener("change",e=>{state.protected=e.target.checked;$("passWrap").classList.toggle("hidden",!state.protected);save(true)});$("passcode").addEventListener("input",e=>{state.passcode=e.target.value;save(true)});
render();
})();
