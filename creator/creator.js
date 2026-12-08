(function(){
"use strict";
const $=id=>document.getElementById(id);
const KEY="whisperpost-v11";
const defaults={recipient:"",sender:"",greeting:"Dear",signature:"With love,",message:"",envelope:"aurora",envelopeDesign:"botanical",waxSeal:"heart",waxColor:"ruby",stamp:"rose",ornament:"none",ribbonColor:"ivory",paper:"ivory",border:"gold",watermark:"heart",texture:"paper",corner:"none",bodyFont:"'Playfair Display',serif",signatureFont:"'Great Vibes',cursive",ink:"#4f4038",sound:"none",volume:1.5,effect:"none",effectIntensity:3,protected:false,passcode:"",createdDate:"",placements:{},layers:[]};
const palettes={aurora:{front:["#8c72ff","#1c1547"],flap:["#e7dcff","#7359cf"],back:["#2b205e","#765ed1"],glow:"#b8a7ff"},moonlit:{front:["#3c66aa","#09182f"],flap:["#b9cff7","#34548f"],back:["#182f5b","#587ebd"],glow:"#9cc4ff"},rose:{front:["#f7abc4","#641f3e"],flap:["#ffe1eb","#b94f77"],back:["#7b294d","#dc7da1"],glow:"#ffb9d1"},sakura:{front:["#ffc6dc","#8e3765"],flap:["#fff0f6","#d77ba4"],back:["#a84977","#f4bfd6"],glow:"#ffd4e4"},champagne:{front:["#f6e5b9","#75501b"],flap:["#fff7dc","#c89f4d"],back:["#795622","#d9b568"],glow:"#ffe9ae"},amethyst:{front:["#c8b0ff","#3d2164"],flap:["#f2e9ff","#956ecf"],back:["#4e2b78","#a581dd"],glow:"#ddc5ff"},emerald:{front:["#55c89b","#103d35"],flap:["#c6f5df","#3f9d7d"],back:["#185344","#4aa884"],glow:"#98f4ca"},ruby:{front:["#ef6177","#45091f"],flap:["#ffc0c9","#ad304f"],back:["#5d112d","#bd3d5d"],glow:"#ff8ea1"},obsidian:{front:["#4a4857","#08080d"],flap:["#b5acc4","#393542"],back:["#15151c","#514c5e"],glow:"#d6c8ff"},twilight:{front:["#6676c8","#181445"],flap:["#c9d0ff","#5a5fc0"],back:["#262052","#6e75c4"],glow:"#aeb9ff"}};
const wax={ruby:"radial-gradient(circle at 30% 25%,#ff7d91,#b9103a 55%,#5b061b)",rose:"radial-gradient(circle at 30% 25%,#ffd0dd,#dc4e7b 55%,#841d45)",gold:"radial-gradient(circle at 30% 25%,#fff5bd,#d5a43c 55%,#775615)",amethyst:"radial-gradient(circle at 30% 25%,#ead8ff,#8c56d3 55%,#492379)",emerald:"radial-gradient(circle at 30% 25%,#c4f7da,#39a97a 55%,#155b43)",obsidian:"radial-gradient(circle at 30% 25%,#777,#25252b 55%,#08080b)"};
const seals={heart:"❤️",rose:"🌹",butterfly:"🦋",moon:"🌙",star:"⭐",crown:"👑",diamond:"💎",dove:"🕊️"};
const stamps={rose:"🌹",moon:"🌙",bird:"🕊️",butterfly:"🦋",star:"✦",crown:"♛",post:"✉",none:""};
const sounds={rain:"rain.mp3",fireplace:"fireplace.mp3",piano:"piano.mp3",ocean:"ocean.mp3",cafe:"cafe.mp3",birds:"birds.mp3",thunder:"thunder.mp3",vinyl:"vinyl.mp3",celesta:"letter-celesta.wav",guitar:"gentle-guitar.wav",strings:"soft-strings.wav",lumenPiano:"lumen-piano.mp3",princessJewels:"princess-jewels.mp3",horror:"horror-theme.mp3",heroEntry:"hero-entry.mp3",medievalFestive:"medieval-festive.mp3",wizardMystery:"wizard-mystery.mp3",birthdaySparkle:"birthday-sparkle.mp3",christmasCelebration:"christmas-celebration.mp3",partyCelebration:"party-celebration.mp3"};
const effects={petals:"🌸",sparkles:"✦",snow:"❄",hearts:"♡",dust:"·",fireflies:"•",constellation:"✧",aurora:"◌",embers:"•",moonmotes:"✦"};
const featuredStickerIds=new Set(["ruby-satin-bow-art","ivory-pearl-bow-art","lace-corner-art","rose-garden-art","ruby-botanical-seal-art","fox-postal-art","owl-letter-art","butterfly-garden-art","hedgehog-postal-art"]);const stickerLibraryState={view:"featured",category:"",source:"all",query:""};
const papers={ivory:["#fffdf8","#f0e0cf"],blush:["#fff6f9","#f1d2df"],moon:["#f6f9ff","#d8e3f4"],garden:["#f7fff8","#d6eadb"],midnight:["#17151b","#34291e"],parchment:["#f3e1b8","#caa36a"],lavender:["#fbf6ff","#ded1f0"],seafoam:["#f2fff9","#bfdfd4"],terracotta:["#fff5ee","#e7c1ad"]};
const borders={gold:"2px solid #c89a4b",double:"6px double #b58a3d",rose:"4px solid #d58da4",vine:"4px solid #759b70",lace:"6px dotted #b38a72",silver:"2px solid #a7b5c8",inked:"2px solid #5e4138",none:"none"};
let state=load(); let audio=new Audio(); audio.loop=true; let audioPlaying=false; let canvasEditor=null;
function load(){
  try{
    const current=JSON.parse(localStorage.getItem(KEY)||"null");
    if(current) return normalizeLoaded(current);
    const old=JSON.parse(localStorage.getItem("whisperpost-v10")||localStorage.getItem("whisperpost-v9")||localStorage.getItem("whisperpost-v7")||"null");
    if(old) return normalizeLoaded(old);
  }catch(e){}
  return normalizeLoaded({});
}
function normalizeLoaded(value){const next=Object.assign({},defaults,value);if(!next.createdDate){const now=new Date();next.createdDate=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`}const migrated=window.WhisperPostCanvas.migrateLegacyCenteredStamp(next.placements,!!value.stampPositionMigrated);next.placements=migrated.placements;next.stampPositionMigrated=migrated.migrated;Object.assign(next,window.WhisperPostCanvas.normalizeArtwork(next.placements,next.layers));return next}
function save(silent=true){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{};$("saveState").textContent="Saved · "+new Date().toLocaleTimeString();if(!silent)toast("Draft saved 💾")}
window.addEventListener("storage",event=>{if(event.key!==KEY||!event.newValue)return;try{state=normalizeLoaded(JSON.parse(event.newValue));render();if(!$('shareModal').classList.contains('hidden'))refreshShareUrl();$('saveState').textContent="Updated from another Creator tab"}catch(error){console.warn("Could not sync the saved WhisperPost draft",error)}});
function toast(t){$("toast").textContent=t;$("toast").classList.remove("hidden");clearTimeout(toast._t);toast._t=setTimeout(()=>$("toast").classList.add("hidden"),1600)}
let shareRevision=0;
const shareActionIds=["copyBtn","nativeBtn","waBtn","tgBtn","mailBtn"];
let shareReady=false;
function setSharePending(){shareReady=false;$("shareUrl").value="";shareActionIds.forEach(id=>{const button=$(id);if(button)button.disabled=true});$("shareUrl").placeholder="Preparing the latest letter…"}
function setShareReady(){shareReady=true;shareActionIds.forEach(id=>{const button=$(id);if(button)button.disabled=false});$("shareUrl").placeholder=""}
function requireShareReady(){if(shareReady)return true;toast("Preparing the latest letter. Please wait a moment.");return false}
function update(k,v){
  state[k]=v;
  if(k==="sound"){
    stopSound();
  }
  render();
  save(true);
  if(!$("shareModal").classList.contains("hidden")) refreshShareUrl();
  if(k==="sound" && v!=="none") previewSound();
}
function getStickerViewItems(view=stickerLibraryState.view){const items=window.WhisperPostStickers.all(undefined,stickerLibraryState.source);if(view==="featured")return stickerLibraryState.source==="uploads"?items.slice(0,18):items.filter(item=>featuredStickerIds.has(item.id));if(view==="favorites"){const ids=new Set(window.WhisperPostStickerLibrary.readFavorites());return items.filter(item=>ids.has(item.id))}if(view==="recent"){const byId=new Map(items.map(item=>[item.id,item]));return window.WhisperPostStickerLibrary.readRecent().map(id=>byId.get(id)).filter(Boolean)}return items}
function renderStickerLibrary(){const tabs=$("stickerViewTabs"),categoryList=$("stickerCategories");if(!tabs||!categoryList)return;tabs.querySelectorAll("[data-sticker-view]").forEach(button=>button.setAttribute("aria-selected",String(button.dataset.stickerView===stickerLibraryState.view)));tabs.querySelectorAll("[data-view-count]").forEach(badge=>{badge.textContent=String(getStickerViewItems(badge.dataset.viewCount).length)});let items=getStickerViewItems();if(stickerLibraryState.category&&!items.some(item=>item.category===stickerLibraryState.category))stickerLibraryState.category="";const counts=window.WhisperPostStickerLibrary.categoryCounts(items);categoryList.replaceChildren();const addCategory=(value,label,count)=>{const button=document.createElement("button");button.type="button";button.className="sticker-category-chip"+(stickerLibraryState.category===value?" active":"");button.dataset.stickerCategory=value;button.setAttribute("aria-pressed",String(stickerLibraryState.category===value));button.textContent=`${label} ${count}`;categoryList.appendChild(button)};addCategory("","All",items.length);Object.keys(counts).sort((a,b)=>a.localeCompare(b)).forEach(category=>addCategory(category,category,counts[category]));renderStickerTray()}
function renderStickerTray(category,query){const tray=$("stickerTray");if(!tray)return;if(category!==undefined)stickerLibraryState.category=category;if(query!==undefined)stickerLibraryState.query=query;tray.replaceChildren();const viewItems=getStickerViewItems();const term=String(stickerLibraryState.query||"").trim().toLocaleLowerCase();const matches=viewItems.filter(item=>(!stickerLibraryState.category||item.category===stickerLibraryState.category)&&(!term||`${item.name} ${item.id} ${item.category} ${item.sourceName||""}`.toLocaleLowerCase().includes(term)));const count=$("stickerCounts");if(count)count.textContent=`Showing ${matches.length} of ${viewItems.length} stickers`;if(!matches.length){const empty=document.createElement("p");empty.className="sticker-empty";empty.textContent="No stickers here yet. Try another view, category, or search.";tray.appendChild(empty);return}const favorites=new Set(window.WhisperPostStickerLibrary.readFavorites());for(const item of matches){const card=document.createElement("article");card.className="sticker-card";const add=document.createElement("button");add.type="button";add.className="sticker-add";add.dataset.stickerId=item.id;add.setAttribute("aria-label",`Add ${item.name}`);add.title=`Add ${item.name} to the selected surface`;const preview=document.createElement("span");preview.className="sticker-preview";const image=document.createElement("img");image.src=item.src;image.alt="";image.loading="lazy";image.decoding="async";const label=document.createElement("span");label.className="sticker-name";label.textContent=item.name;preview.appendChild(image);add.append(preview,label);const favorite=document.createElement("button");favorite.type="button";favorite.className="sticker-favorite";favorite.dataset.favoriteId=item.id;favorite.setAttribute("aria-pressed",String(favorites.has(item.id)));favorite.setAttribute("aria-label",favorites.has(item.id)?`Remove ${item.name} from favorites`:`Add ${item.name} to favorites`);favorite.title=favorite.getAttribute("aria-label");favorite.textContent=favorites.has(item.id)?"★":"☆";card.append(add,favorite);tray.appendChild(card)}}function renderPalettes(){const g=$("paletteGrid");g.innerHTML="";Object.entries(palettes).forEach(([name,p])=>{const b=document.createElement("button");b.className="palette"+(state.envelope===name?" active":"");b.type="button";b.style.background=`linear-gradient(135deg,${p.front[0]},${p.front[1]} 58%,${p.flap[1]})`;b.innerHTML=`<span>${name}</span>`;b.onclick=()=>update("envelope",name);g.appendChild(b)})}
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
$('wax').dataset.waxColor=state.waxColor;$('wax').style.display=state.waxSeal==='none'?'none':'grid';
$('wax').style.background=wax[state.waxColor]||wax.ruby;const design=window.WhisperPost.normalizeEnvelopeDesign(state.envelopeDesign);state.envelopeDesign=design;const ribbon=design==='ribbon';$('designFront').className='design-layer motif-layer';$('designBack').className='design-layer motif-layer';$('designFront').innerHTML=window.WhisperPost.envelopeDesignSvg(design,'front');$('designBack').innerHTML=window.WhisperPost.envelopeDesignSvg(design,'back');const ribbonColor=state.ribbonColor==='ruby'?'#a81432':'#eee9df';$('designFront').style.setProperty('--ribbon-color',ribbonColor);$('designBack').style.setProperty('--ribbon-color',ribbonColor);$('ornamentFront').className='ornament front-ornament '+(state.ornament==='none'||state.ornament==='silkbow'?'':state.ornament);$('ornamentBack').className='ornament back-ornament '+(state.ornament==='none'||state.ornament==='silkbow'?'':state.ornament);$('ornamentFront').innerHTML=state.ornament==='pearls'?window.WhisperPost.pearlGarlandSvg():state.ornament==='stars'?window.WhisperPost.starOrnamentSvg():'';$('ornamentBack').innerHTML=state.ornament==='pearls'?window.WhisperPost.pearlGarlandSvg():state.ornament==='stars'?window.WhisperPost.starOrnamentSvg():'';$('bowBack').innerHTML=(ribbon||state.ornament==='silkbow')?window.WhisperPost.ribbonBowSvg(state.ribbonColor):'';$('toPreview').textContent=state.recipient||'Recipient';$('fromPreview').textContent=state.sender||'Sender'}
function renderPaper(){
  const paper=$("letterPreview");
  window.WhisperPost.renderLetter(paper,state);
}
function renderFX(){const layer=$("fx");layer.innerHTML="";layer.dataset.effect=state.effect;const icon=effects[state.effect];if(!icon)return;for(let i=0,count=Math.min(24,Math.max(3,state.effectIntensity*4));i<count;i++){const p=document.createElement("span");p.className="particle";p.textContent=icon;p.style.left=Math.random()*100+"%";p.style.animationDuration=(5+Math.random()*8)+"s";p.style.animationDelay=(-Math.random()*10)+"s";p.style.fontSize=(11+Math.random()*14)+"px";layer.appendChild(p)}}
function syncInputs(){const ids=["recipient","sender","greeting","signature","message","envelopeDesign","waxSeal","waxColor","stamp","ornament","ribbonColor","paperTheme","border","watermark","texture","corner","bodyFont","signatureFont","sound","effect","effectIntensity"];ids.forEach(id=>{const el=$(id);if(el)el.value=(id==="paperTheme"?state.paper:state[id]||"")});$("ink").value=state.ink;$("ambientVolume").value=state.volume;$("protected").checked=state.protected;$("passcode").value=state.passcode;$("passWrap").classList.toggle("hidden",!state.protected)}
function render(){state.envelopeDesign=window.WhisperPost.normalizeEnvelopeDesign(state.envelopeDesign);syncInputs();renderPalettes();renderEnvelope();renderPaper();window.WhisperPostCanvas.renderSurface($("envFront"),state,"envelope.front");window.WhisperPostCanvas.renderSurface($("envBack"),state,"envelope.back");window.WhisperPostCanvas.renderSurface($("letterPreview"),state,"paper");if(canvasEditor)canvasEditor.refresh();renderFX();$("previewTitle").textContent=state.recipient?`For ${state.recipient}`:"A letter for you"}
function stopSound(){audio.pause();audio.currentTime=0;audioPlaying=false;$("soundBtn").textContent="▶ Preview"}
function previewSound(){stopSound();if(state.sound==="none")return;audio=new Audio(`../assets/audio/${sounds[state.sound]}`);audio.loop=true;window.WhisperPostAudio.setLevel(audio,state.volume);audio.play().then(()=>{audioPlaying=true;$("soundBtn").textContent="⏸ Stop"}).catch(()=>toast("Press Preview again to allow audio 🔊"))}
function randomize(){const pick=a=>a[Math.floor(Math.random()*a.length)];state.envelope=pick(Object.keys(palettes));state.envelopeDesign=pick(["botanical","celestial","royal","lace","ribbon","artnouveau","damask","agate","engraved","embossed"]);state.waxSeal=pick(Object.keys(seals));state.waxColor=pick(Object.keys(wax));state.stamp=pick(Object.keys(stamps));state.ornament=pick(["none","pearls","lace","stars","vines","goldchain","corners","foil","silkbow"]);state.paper=pick(Object.keys(papers));state.border=pick(Object.keys(borders));state.watermark=pick(["heart","rose","butterfly","moon","stars","cloud"]);state.texture=pick(["paper","linen","grain","silk","cotton","marble","none"]);state.corner=pick(["none","ornate","leaves","stars"]);state.effect=pick(["none","petals","snow","hearts","dust","fireflies","embers"]);state.sound=pick(["none",...Object.keys(sounds)]);state.volume=1.2+Math.random()*.6;render();save(true);previewSound();toast("A new magical mood ✨")}
async function refreshShareUrl(){
  const revision=++shareRevision;
  setSharePending();
  const snapshot=JSON.parse(JSON.stringify(state));
  let data;
  try{data=await window.WhisperPost.encodeLetter(snapshot)}catch(error){if(revision===shareRevision)toast("The latest letter link could not be prepared. Please try again.");return}
  if(revision!==shareRevision)return;
  const u=new URL("../viewer/view.html",location.href);
  u.searchParams.delete("l");
  u.hash="l="+encodeURIComponent(data);
  $("shareUrl").value=u.href;
  $("shareRecipient").textContent=snapshot.recipient||"Someone special";
  $("shareSender").textContent=snapshot.sender||"Someone who cares";
  setShareReady();
}
async function openShare(){$("shareModal").classList.remove("hidden");await refreshShareUrl()}
$("saveBtn").onclick=()=>save(false);$("randomBtn").onclick=randomize;$("resetBtn").onclick=()=>{if(confirm("Reset this letter and its design?")){state=Object.assign({},defaults);stopSound();render();save(false)}};$("shareBtn").onclick=openShare;$("closeShare").onclick=()=>$("shareModal").classList.add("hidden");$("copyBtn").onclick=async()=>{if(!requireShareReady())return;try{await navigator.clipboard.writeText($("shareUrl").value);toast("Letter link copied 🔗")}catch{const el=$("shareUrl");el.select();document.execCommand("copy");toast("Letter link copied 🔗")}};$("nativeBtn").onclick=async()=>{if(!requireShareReady())return;if(!navigator.share)return toast("Native sharing is unavailable here");try{await navigator.share({title:"A WhisperPost letter 💌",text:"Someone made a letter for you.",url:$("shareUrl").value})}catch{}};$("waBtn").onclick=()=>{if(!requireShareReady())return;window.open("https://wa.me/?text="+encodeURIComponent("A WhisperPost letter 💌 "+$("shareUrl").value),"_blank")};$("tgBtn").onclick=()=>{if(!requireShareReady())return;window.open("https://t.me/share/url?url="+encodeURIComponent($("shareUrl").value)+"&text="+encodeURIComponent("A WhisperPost letter 💌"),"_blank")};$("mailBtn").onclick=()=>{if(!requireShareReady())return;location.href="mailto:?subject="+encodeURIComponent("A letter for you 💌")+"&body="+encodeURIComponent("Open your WhisperPost letter: "+$("shareUrl").value)};$("flipBtn").onclick=()=>$("envelope").classList.toggle("flipped");$("soundBtn").onclick=()=>audioPlaying?stopSound():previewSound();
const inputIds=["recipient","sender","greeting","signature","message","effectIntensity"];
const selectIds=["envelopeDesign","waxSeal","waxColor","stamp","ornament","ribbonColor","paperTheme","border","watermark","texture","corner","bodyFont","signatureFont","sound","effect"];
inputIds.forEach(id=>$(id).addEventListener("input",e=>update(id,e.target.value)));
selectIds.forEach(id=>$(id).addEventListener("change",e=>update(id==="paperTheme"?"paper":id,e.target.value)));
$("ambientVolume").addEventListener("input",e=>{state.volume=Number(e.target.value);if(audioPlaying)window.WhisperPostAudio.setLevel(audio,state.volume);save(true)});$("ink").addEventListener("input",e=>update("ink",e.target.value));$("ink").addEventListener("change",e=>update("ink",e.target.value));$("protected").addEventListener("change",e=>{state.protected=e.target.checked;$("passWrap").classList.toggle("hidden",!state.protected);save(true)});$("passcode").addEventListener("input",e=>{state.passcode=e.target.value;save(true)});
$("stickerViewTabs").addEventListener("click",e=>{const button=e.target.closest("[data-sticker-view]");if(!button)return;stickerLibraryState.view=button.dataset.stickerView;stickerLibraryState.category="";renderStickerLibrary()});
$("canvasStickerSource").addEventListener("change",e=>{stickerLibraryState.source=e.target.value;stickerLibraryState.category="";renderStickerLibrary()});
$("stickerCategories").addEventListener("click",e=>{const button=e.target.closest("[data-sticker-category]");if(!button)return;stickerLibraryState.category=button.dataset.stickerCategory;renderStickerLibrary()});
$("canvasStickerSearch").addEventListener("input",e=>{stickerLibraryState.query=e.target.value;renderStickerTray()});
$("stickerTray").addEventListener("click",e=>{const button=e.target.closest("[data-favorite-id]");if(!button)return;e.preventDefault();e.stopPropagation();window.WhisperPostStickerLibrary.toggleFavorite(button.dataset.favoriteId);renderStickerLibrary()});
window.addEventListener("whisperpost:sticker-added",e=>{const id=e.detail?.stickerId;if(!id)return;window.WhisperPostStickerLibrary.recordRecent(id);renderStickerLibrary()});
renderStickerLibrary();
render();
canvasEditor=window.WhisperPostCanvasEditor.mount({roots:{"envelope.front":$("envFront"),"envelope.back":$("envBack"),paper:$("letterPreview")},readState:()=>state,commitState:artwork=>{Object.assign(state,window.WhisperPostCanvas.normalizeArtwork(artwork.placements,artwork.layers));save(true);render();if(!$('shareModal').classList.contains('hidden'))refreshShareUrl()},announce:toast});
let canvasEditEnabled=false;
$("canvasEditToggle").onclick=()=>{canvasEditEnabled=!canvasEditEnabled;$("canvasEditToggle").textContent=canvasEditEnabled?"✓ Editing enabled":"✎ Edit design";canvasEditor.setEnabled(canvasEditEnabled)};
})();

