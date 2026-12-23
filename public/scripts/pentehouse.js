/* Um só script para as duas línguas: lê <html lang> e escolhe o texto. */
const EN=(document.documentElement.lang||"").toLowerCase().startsWith("en");
const T=(pt,en)=>EN?en:pt;

const galleryImages=["/images/gallery-01.webp","/images/gallery-02.webp","/images/gallery-03.webp","/images/gallery-04.webp","/images/gallery-05.webp","/images/gallery-06.webp","/images/gallery-07.webp","/images/gallery-08.webp","/images/gallery-09.webp","/images/gallery-10.webp","/images/gallery-11.webp","/images/gallery-12.webp","/images/gallery-13.webp","/images/gallery-14.webp","/images/gallery-15.webp","/images/gallery-16.webp","/images/gallery-17.webp","/images/gallery-18.webp","/images/gallery-19.webp","/images/gallery-20.webp","/images/gallery-21.webp","/images/gallery-22.webp","/images/gallery-23.webp","/images/gallery-24.webp","/images/gallery-25.webp"];

const intro=document.getElementById("intro");
let entered=false;
const motionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
const reduceMotion=!window.gsap||motionPreference.matches;
const mobileEntry=window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
document.documentElement.classList.add("lock");
/* Antes desfocava-se a página inteira (filter: blur no <main>) durante a
   entrada: era o que mais atrasava o primeiro ecrã no telemóvel.
   A entrada mantém-se, só com opacidade. */
function unlockPage(){
  document.documentElement.classList.remove("lock");
  startHeroTitleCycle();
  document.dispatchEvent(new Event("pentehouse:ready"));
}
function enter(){
  if(entered)return;
  entered=true;
  if(reduceMotion){
    intro.remove();
    unlockPage();
    return;
  }
  const tl=gsap.timeline({onComplete:()=>{
    intro.remove();
    unlockPage();
  }});
  tl.to(".intro-word",{scale:1.035,duration:.18,ease:"power1.out"})
    .to(".intro-word",{opacity:0,scale:1.055,duration:.38,ease:"power2.inOut"},"+=.06")
    .to("#intro",{opacity:0,duration:.42,ease:"power2.out"},"-=.24");
}
if(reduceMotion){
  enter();
}else{
  ["wheel","touchstart","keydown","click"].forEach(ev=>intro.addEventListener(ev,enter,{once:true,passive:true}));
  setTimeout(enter,mobileEntry?850:1100);
}

const menu=document.getElementById("menu"),mobileNav=document.getElementById("mobileNav");
function setMobileMenu(open){
  mobileNav.classList.toggle("open",open);
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open?T("Fechar menu","Close menu"):T("Abrir menu","Open menu"));
}
menu.addEventListener("click",e=>{e.stopPropagation();setMobileMenu(!mobileNav.classList.contains("open"))});
mobileNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMobileMenu(false)));
document.addEventListener("click",e=>{
  if(mobileNav.classList.contains("open")&&!mobileNav.contains(e.target)&&e.target!==menu)setMobileMenu(false);
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMobileMenu(false)});

const videoLibrary=[
  {code:"Da_PDJnqJ7p",label:"Fade",source:"Pente House"},
  {code:"Da_OkRyq9kg",label:T("Corte clássico","Classic cut"),source:"Pente House"},
  {code:"DOQ9OXLiKMI",label:"Taper",source:"Pente House"},
  {code:"DOQ9FCxiOKR",label:"Buzz fade",source:"Pente House"},
  {code:"DOQ8-6SCMwX",label:T("Caracóis","Curls"),source:"Pente House"},
  {code:"DC_hZmyIBgN",label:T("Transformação","Transformation"),source:"Pente House"},
  {code:"CpaSldAD3gy",label:T("Corte em processo","Cut in progress"),source:"Pente House"},
  {code:"CmgYhhSDf8e",label:T("Caracóis + acabamento","Curls + finish"),source:"Pente House"},
  {code:"CaqKp2voJmB",label:T("Textura + fade","Texture + fade"),source:"Pente House"},
  {code:"CYeKZgDMO_m",label:T("Transformação","Transformation"),source:"Pente House"},
  {code:"CViDkCvoowF",label:"Fade",source:"Pente House"},
  {code:"CTPyHeNokiS",label:T("Barba + corte","Beard + haircut"),source:"Pente House"},
  {code:"CS0EoMPIq-i",label:T("Transformação","Transformation"),source:"Pente House"},
  {code:"CSKPYzJILXw",label:T("Fade + textura","Fade + texture"),source:"Pente House"},
  {code:"Cvr77PLo5kW_01",label:T("Corte e barba · antes","Haircut + beard · before"),source:"Pente House"},
  {code:"Cvr77PLo5kW_02",label:T("Corte e barba · resultado","Haircut + beard · result"),source:"Pente House"}
]
const videoModal=document.getElementById("videoModal");
const videoList=document.getElementById("videoList");
const videoStage=document.getElementById("videoStage");
const openVideos=document.getElementById("openVideos");
const closeVideos=document.getElementById("closeVideos");

videoLibrary.forEach((item,index)=>{
  const btn=document.createElement("button");
  btn.type="button";
  btn.className="video-item";
  btn.innerHTML='<b>'+String(index+1).padStart(2,"0")+'</b><span>'+item.label+'<br>'+item.source+'</span><i>›</i>';
  btn.addEventListener("click",()=>playLibraryVideo(index));
  videoList.appendChild(btn);
});
let currentVideoIndex=-1;
let videoQueue=[];
function nextRandomVideo(){
  if(!videoQueue.length){
    videoQueue=videoLibrary.map((_,i)=>i).filter(i=>i!==currentVideoIndex);
    for(let i=videoQueue.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [videoQueue[i],videoQueue[j]]=[videoQueue[j],videoQueue[i]];
    }
  }
  return videoQueue.shift();
}
/* Vídeos sem som (os ficheiros já não têm áudio: músicas com direitos). */
function playLibraryVideo(index,{muted=true,automatic=false}={}){
  currentVideoIndex=index;
  videoQueue=videoQueue.filter(i=>i!==index);
  const item=videoLibrary[index];
  videoStage.querySelector("video")?.pause();
  videoStage.classList.remove("video-ready");
  [...videoList.children].forEach((el,i)=>el.classList.toggle("active",i===index));
  const player=document.createElement("video");
  player.controls=true;
  player.muted=muted;
  player.playsInline=true;
  player.preload="metadata";
  player.poster="/media/reels/"+item.code+".jpg";
  player.src="/media/reels/"+item.code+".mp4";
  player.setAttribute("aria-label",item.label+" — Pente House");
  player.addEventListener("loadedmetadata",()=>videoStage.classList.add("video-ready"),{once:true});
  player.addEventListener("error",()=>{
    if(!player.isConnected)return;
    const message=document.createElement("p");
    message.className="video-stage-empty";
    message.textContent=T("Não foi possível carregar o vídeo. Volta a selecioná-lo para tentar novamente.","The video could not load. Select it again to retry.");
    videoStage.replaceChildren(message);
  },{once:true});
  player.addEventListener("ended",()=>{
    if(player.isConnected)playLibraryVideo(nextRandomVideo(),{muted:player.muted,automatic:true});
  },{once:true});
  videoStage.replaceChildren(player);
  player.play().catch(()=>{});
  videoStage.closest(".video-stage")?.scrollTo({top:0,behavior:"auto"});
}
function openVideoLibrary(index){
  videoModal.classList.add("open");
  videoModal.showModal();
  document.documentElement.classList.add("lock");
  playLibraryVideo(Number.isInteger(index)?index:nextRandomVideo());
}
function closeVideoLibrary(){
  videoStage.querySelector("video")?.pause();
  videoModal.classList.remove("open");
  videoModal.close();
  videoStage.innerHTML='<div class="video-stage-empty">'+T('ESCOLHE UM VÍDEO<br>PARA VER O TRABALHO','CHOOSE A VIDEO<br>TO SEE THE WORK')+'</div>';
  document.documentElement.classList.remove("lock");
}
openVideos?.addEventListener("click",()=>openVideoLibrary());
closeVideos?.addEventListener("click",closeVideoLibrary);
videoModal?.addEventListener("click",e=>{if(e.target===videoModal)closeVideoLibrary()});
document.querySelectorAll(".video-teaser").forEach(btn=>btn.addEventListener("click",()=>openVideoLibrary(Number(btn.dataset.videoIndex))));
videoModal.addEventListener("cancel",e=>{e.preventDefault();closeVideoLibrary()});

const grenhaVideos=[
  {code:"DPFGBodDJqU",label:T("Processo","Process")},
  {code:"DPHpCGqiIrh",label:T("Resultado","Result")},
  {code:"DPUUDg1iFr8",label:T("Transformação","Transformation")},
  {code:"DQklNBaiLWh",label:T("Desenho","Design")}
];
const grenhaModal=document.getElementById("grenhaModal");
const grenhaStage=document.getElementById("grenhaStage");
const grenhaVideoTitle=document.getElementById("grenhaVideoTitle");
const closeGrenhaVideos=document.getElementById("closeGrenhaVideos");
let grenhaQueue=[];
function playGrenhaVideo(index,{muted=true}={}){
  const item=grenhaVideos[index];
  if(!item)return;
  grenhaStage.querySelector("video")?.pause();
  grenhaQueue=grenhaQueue.filter(i=>i!==index);
  grenhaVideoTitle.textContent="GRENHA";
  document.querySelectorAll("[data-grenha-switch]").forEach(btn=>{
    const active=Number(btn.dataset.grenhaSwitch)===index;
    btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));
  });
  const player=document.createElement("video");
  player.controls=true;player.playsInline=true;player.muted=muted;player.preload="metadata";
  player.poster="/media/grenha/"+item.code+".jpg";
  player.src="/media/grenha/"+item.code+".mp4";
  player.setAttribute("aria-label",item.label+" — Grenha");
  player.addEventListener("error",()=>{
    if(!player.isConnected)return;
    const message=document.createElement("p");message.className="grenha-modal-empty";
    message.textContent="Não foi possível carregar o vídeo. Seleciona-o novamente para tentar outra vez.";
    grenhaStage.replaceChildren(message);
  },{once:true});
  player.addEventListener("ended",()=>{
    if(!player.isConnected||!grenhaModal.open)return;
    if(!grenhaQueue.length)grenhaQueue=grenhaVideos.map((_,i)=>i).filter(i=>i!==index);
    const next=grenhaQueue.splice(Math.floor(Math.random()*grenhaQueue.length),1)[0];
    playGrenhaVideo(next,{muted:player.muted});
  },{once:true});
  grenhaStage.replaceChildren(player);player.play().catch(()=>{});
}
function openGrenhaVideo(index){
  document.querySelectorAll("#videoStage video").forEach(player=>player.pause());
  grenhaModal.showModal();
  grenhaModal.setAttribute("aria-hidden","false");
  document.documentElement.classList.add("lock");
  playGrenhaVideo(index);
}
function closeGrenhaVideo(){
  grenhaStage.querySelector("video")?.pause();
  grenhaModal.close();grenhaModal.setAttribute("aria-hidden","true");
  grenhaStage.replaceChildren();
  document.documentElement.classList.remove("lock");
}
document.querySelectorAll("[data-grenha-video]").forEach(btn=>btn.addEventListener("click",()=>openGrenhaVideo(Number(btn.dataset.grenhaVideo))));
document.querySelectorAll("[data-grenha-switch]").forEach(btn=>btn.addEventListener("click",()=>playGrenhaVideo(Number(btn.dataset.grenhaSwitch))));
closeGrenhaVideos?.addEventListener("click",closeGrenhaVideo);
grenhaModal?.addEventListener("click",e=>{if(e.target===grenhaModal)closeGrenhaVideo()});
grenhaModal?.addEventListener("cancel",e=>{e.preventDefault();closeGrenhaVideo()});

const track=document.getElementById("track");
document.getElementById("prev").addEventListener("click",()=>track.scrollBy({left:-Math.min(track.clientWidth*.78,700),behavior:"smooth"}));
document.getElementById("next").addEventListener("click",()=>track.scrollBy({left:Math.min(track.clientWidth*.78,700),behavior:"smooth"}));

const galleryDialog=document.getElementById("galleryDialog"),allGrid=document.getElementById("allGrid");
allGrid.innerHTML=galleryImages.map(src=>'<img src="'+src+'" alt="'+T("Trabalho Pente House","Pente House work")+'" loading="lazy">').join("");
document.querySelector('[data-close="gallery"]').addEventListener("click",()=>galleryDialog.close());
galleryDialog.addEventListener("click",e=>{if(e.target===galleryDialog)galleryDialog.close()});


const videoDialog=document.getElementById("videoDialog"),tourFull=document.getElementById("tourFull"),tourPreviewVideo=document.getElementById("aboutVideoPreview");
function openTourVideo(){if(tourPreviewVideo)tourPreviewVideo.pause();videoDialog.showModal();window.PentehouseProgressive.hydrate(tourFull);tourFull.currentTime=0;tourFull.play().catch(()=>{})}
function closeTourVideo(){tourFull.pause();videoDialog.close();window.PentehouseProgressive.refresh()}
document.getElementById("aboutVideoPreview").addEventListener("click",openTourVideo);
document.querySelector('[data-close="video"]').addEventListener("click",closeTourVideo);
videoDialog.addEventListener("click",e=>{if(e.target===videoDialog)closeTourVideo()});
videoDialog.addEventListener("close",()=>{tourFull.pause();window.PentehouseProgressive.refresh()});

function lisbonBusinessState(){
  try{
    const parts=new Intl.DateTimeFormat("en-GB",{
      timeZone:"Europe/Lisbon",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false
    }).formatToParts(new Date());
    const get=type=>parts.find(p=>p.type===type)?.value||"";
    const day=get("weekday");
    const hour=Number(get("hour"));
    const minute=Number(get("minute"));
    const minutes=hour*60+minute;
    const isSunday=day==="Sun";
    const isSaturday=day==="Sat";
    const isWeekday=["Mon","Tue","Wed","Thu","Fri"].includes(day);
    const isOpen=(isWeekday&&minutes>=600&&minutes<1200)||(isSaturday&&minutes>=600&&minutes<1080);
    return {day,isSunday,isSaturday,isOpen};
  }catch{
    return {day:"",isSunday:false,isSaturday:false,isOpen:false};
  }
}
function lisbonOpenNow(){
  return lisbonBusinessState().isOpen;
}

function startHeroTitleCycle(){
  const title=document.querySelector(".arcade-title");
  if(!title || !window.gsap || startHeroTitleCycle.started)return;
  startHeroTitleCycle.started=true;

  // Use only the names, address and rated excerpts already shown on this page.
  const team=[...document.querySelectorAll("#marcar .barber h3")].map(el=>el.textContent.trim());
  const address=document.querySelector(".local-intro h2")?.textContent.trim().split(", ");
  const reviews=[];
  for(const excerpt of document.querySelectorAll(".avaliacao [data-hero-quote]")){
    const lang=excerpt.closest("blockquote").lang || "pt";
    const caption=excerpt.closest("figure").querySelector("figcaption");
    const stars=caption?.querySelector(".estrelas")?.textContent.trim();
    if(lang.startsWith("en")!==EN || stars!=="★★★★★")continue;
    const author=[...caption.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim();
    if(author)reviews.push({quote:excerpt.textContent.trim(),stars,author});
  }

  const span=(className,text)=>{
    const el=document.createElement("span");
    el.className=className;
    el.textContent=text;
    return el;
  };
  const headline=text=>[span("arcade-line",text)];
  const brand=title.textContent.trim();
  let barber=0, review=0, turn=0;
  const features=[];
  if(team.length)features.push(()=>headline(team[barber++ % team.length]));
  if(address?.length===2)features.push(()=>[
    span("arcade-street",address[0]),span("arcade-unit",address[1])
  ]);
  if(reviews.length)features.push(()=>{
    const {quote,stars,author}=reviews[review++ % reviews.length];
    const byline=span("arcade-byline",author);
    byline.prepend(span("arcade-stars",stars));
    const text=span("arcade-quote",EN?"“"+quote+"”":"«"+quote+"»");
    if(quote.length<30)text.classList.add("is-short");
    return [text,byline];
  });
  if(!features.length)return;

  // Stay Clean separates each barber, address and review. Let quotes stay longer.
  let visible=false;
  let cycle;
  function schedule(hold){
    cycle=gsap.timeline({paused:true,onComplete:()=>{
      schedule(title.querySelector(".arcade-quote")?4.6:2.1);
    }});
    cycle.to(title,{opacity:0,y:4,duration:.34,ease:"power2.in"},hold)
      .call(()=>{
        const next=turn%2===0 ? headline("STAY CLEAN") : features[((turn-1)/2)%features.length]();
        title.replaceChildren(...next);
        turn++;
      })
      .fromTo(title,{y:-4,opacity:0},{y:0,opacity:1,duration:.46,ease:"power2.out",immediateRender:false});
    if(visible && !document.hidden)cycle.play();
  }
  function sync(){
    if(motionPreference.matches){
      cycle?.kill();
      cycle=null;
      gsap.set(title,{clearProps:"transform,opacity"});
      title.replaceChildren(...headline(brand));
      turn=barber=review=0;
    }else if(!visible || document.hidden){
      cycle?.pause();
    }else if(cycle){
      cycle.play();
    }else{
      schedule(2.2);
    }
  }
  document.addEventListener("visibilitychange",sync);
  motionPreference.addEventListener?.("change",sync);
  if("IntersectionObserver" in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    }).observe(title);
  }else{
    visible=true;
    sync();
  }
}
{
  function rotateHighlight(items,className,delay,index=0){
    if(!items.length)return;
    items[index].classList.add(className);
    const timer=items.length>1 ? setInterval(()=>{
      items[index].classList.remove(className);
      index=(index+1)%items.length;
      items[index].classList.add(className);
    },delay) : null;
    return ()=>{
      clearInterval(timer);
      items[index].classList.remove(className);
      return index;
    };
  }
  if(!reduceMotion){
    rotateHighlight(document.querySelectorAll(".hero-features .feature"),"arcade-focus",1450);
    rotateHighlight(document.querySelectorAll(".gallery-card"),"motion-active",2100);
  }

  // Follow the open category only. A customer's choice takes priority over the light.
  const prices=document.querySelector(".price-grid");
  if(prices && "IntersectionObserver" in window){
    const positions=new WeakMap();
    let visible=false, stopLight;
    function syncLight(){
      stopLight?.();
      stopLight=null;
      const group=prices.querySelector(".service-group[open]");
      if(!visible || document.hidden || motionPreference.matches || !group ||
         group.querySelector('.price-item[aria-pressed="true"]'))return;
      const stop=rotateHighlight(group.querySelectorAll(".price-item"),"motion-active",2600,positions.get(group));
      stopLight=()=>positions.set(group,stop?.());
    }
    prices.addEventListener("toggle",syncLight,true);
    prices.addEventListener("click",event=>{
      if(event.target.closest(".price-item"))syncLight();
    });
    document.getElementById("bookingService")?.addEventListener("change",syncLight);
    document.addEventListener("visibilitychange",syncLight);
    motionPreference.addEventListener?.("change",syncLight);
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncLight();
    }).observe(prices);
  }
}

let galleryAutoTimer=null, galleryVisible=false;
function galleryStep(){
  const firstCard=track.querySelector(".gallery-card");
  if(!firstCard)return;
  const styles=getComputedStyle(track);
  const gap=parseFloat(styles.columnGap||styles.gap)||12;
  const step=firstCard.getBoundingClientRect().width+gap;
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  if(max<8)return;
  if(track.scrollLeft>=max-step*.55){
    track.scrollTo({left:0,behavior:"smooth"});
  }else{
    track.scrollBy({left:step,behavior:"smooth"});
  }
}
function startGalleryAuto(){
  if(reduceMotion||!galleryVisible||document.hidden||galleryAutoTimer||track.matches(":focus-within"))return;
  galleryAutoTimer=setInterval(galleryStep,3900);
}
function stopGalleryAuto(){
  if(galleryAutoTimer){clearInterval(galleryAutoTimer);galleryAutoTimer=null}
}
track.addEventListener("focusin",stopGalleryAuto);
track.addEventListener("focusout",startGalleryAuto);
window.PentehouseProgressive.watchVisibility(track,inView=>{
  galleryVisible=inView;
  if(inView)startGalleryAuto();else stopGalleryAuto();
},{threshold:.2});
track.addEventListener("pointerenter",stopGalleryAuto);
track.addEventListener("pointerleave",startGalleryAuto);
track.addEventListener("touchstart",stopGalleryAuto,{passive:true});
track.addEventListener("touchend",()=>setTimeout(startGalleryAuto,1800),{passive:true});
document.addEventListener("visibilitychange",()=>document.hidden?stopGalleryAuto():startGalleryAuto);
