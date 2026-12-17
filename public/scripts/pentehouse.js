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
  if(startHeroTitleCycle.started||reduceMotion)return;
  const title=document.querySelector(".arcade-title");
  const lines=title?[...title.querySelectorAll(".arcade-line")]:[];
  if(lines.length!==2)return;
  startHeroTitleCycle.started=true;

  const brandCycle=EN?[
    "ATTITUDE","PENTE HOUSE","STAY CLEAN","WELCOME","BOOK NOW","RASCAL","GRENHA","BRUNO WAYA"
  ]:[
    "ATITUDE","PENTE HOUSE","STAY CLEAN","BEM-VINDOS","WELCOME","RESERVA JÁ","BOOK NOW","RASCAL","GRENHA","BRUNO WAYA"
  ];

  const scheduleCycle=EN?[
    ["SUNDAY","CLOSED"],["SATURDAY","OPEN UNTIL 6 PM"],["HOLIDAYS","UNTIL 7 PM"]
  ]:[
    ["DOMINGO","FECHADO"],["SUNDAYS","WE'RE CLOSED"],["SÁBADO","ABERTO ATÉ 18H"],
    ["SATURDAY","OPEN UNTIL 6 PM"],["FERIADOS","ATÉ ÀS 19H"],["HOLIDAYS","UNTIL 7 PM"]
  ];

  let lastBrandText="STAY CLEAN";
  let lastScheduleKey="";
  let lastWasSchedule=false;
  let turnsSinceSchedule=3;

  const pickMain=()=>{
    const shouldShowSchedule=!lastWasSchedule&&(turnsSinceSchedule>=4||Math.random()<.32);

    if(shouldShowSchedule){
      let candidates=scheduleCycle.filter(words=>words.join("|")!==lastScheduleKey);
      const words=candidates[Math.floor(Math.random()*candidates.length)];
      lastScheduleKey=words.join("|");
      lastWasSchedule=true;
      turnsSinceSchedule=0;
      return words;
    }

    let candidates=brandCycle.filter(text=>text!==lastBrandText);
    const value=candidates[Math.floor(Math.random()*candidates.length)];
    lastBrandText=value;
    lastWasSchedule=false;
    turnsSinceSchedule+=1;
    return [value,""];
  };

  const charsFor=word=>[...word].map((char,index)=>{
    const span=document.createElement("span");
    span.className="hero-letter";
    span.textContent=char===" "?"\u00A0":char;
    span.dataset.i=String(index);
    return span;
  });

  const makeLayer=(word,className)=>{
    const layer=document.createElement("span");
    layer.className="hero-word-layer "+className;
    charsFor(word).forEach(char=>layer.appendChild(char));
    return layer;
  };

  const setTitleMode=(words)=>{
    title.classList.add("is-message");
    title.classList.remove("is-long-message");
    title.classList.toggle("has-second-line",Boolean(words[1]));
    title.setAttribute("aria-label",words.filter(Boolean).join(" "));
  };

  const renderStatic=(words)=>{
    setTitleMode(words);
    lines.forEach((line,i)=>{
      line.replaceChildren(makeLayer(words[i]||"","hero-word-current"));
    });
  };

  const transitionTo=(words)=>{
    const tl=gsap.timeline();

    // Evita sobreposição de duas palavras durante a troca:
    // primeiro desaparece totalmente a mensagem atual,
    // depois troca o conteúdo e só então mostra a seguinte.
    tl.to(lines,{
      opacity:0,
      y:4,
      duration:.34,
      ease:"power2.in",
      stagger:.02
    });

    tl.call(()=>{
      setTitleMode(words);
      lines.forEach((line,i)=>{
        line.replaceChildren(makeLayer(words[i]||"","hero-word-current"));
      });
    });

    tl.set(lines,{y:-4});

    tl.to(lines,{
      opacity:1,
      y:0,
      duration:.46,
      ease:"power2.out",
      stagger:.02
    });

    tl.call(()=>gsap.set(lines,{clearProps:"opacity,transform"}));

    return tl;
  };

  const runRandom=()=>{
    transitionTo(pickMain()).eventCallback("onComplete",()=>{
      setTimeout(runRandom,2100);
    });
  };

  // Opening sequence: ATITUDE -> PENTE HOUSE -> STAY CLEAN.
  renderStatic([T("ATITUDE","ATTITUDE"),""]);
  setTimeout(()=>{
    transitionTo(["PENTE HOUSE",""]).eventCallback("onComplete",()=>{
      setTimeout(()=>{
        transitionTo(["STAY CLEAN",""]).eventCallback("onComplete",()=>{
          setTimeout(runRandom,1750);
        });
      },2200);
    });
  },2400);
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
