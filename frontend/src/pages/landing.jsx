import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './landing.css';

const PREFIX = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const proxy = (file, width) => `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(PREFIX + file)}&w=${width}&q=85`;
const ASSETS = {
  gridA: proxy('hf_20261118_061436_77e1a13d-60a0-4746-bf7b-53b2365609f5.png', 900),
  gridB: proxy('hf_20261118_061435_8a1828bc-a149-44ea-80fd-c4c33eef7407.png', 900),
  gridC: proxy('hf_20261118_061433_df51e37b-d8b8-40b1-9830-01ea6c20c83d.png', 900),
  sky: proxy('hf_20261118_061434_a222c9d2-715b-44b7-873f-0548d1624211.png', 2400),
  skyVideo: PREFIX + 'hf_20261118_065029_a6ae2ebb-cd79-41fd-ae60-6b66fdda04ee.mp4',
  camera: proxy('hf_20261118_061547_10365665-40d3-4390-944f-7bcb10dc6d4a.png', 1400),
  stickers: proxy('hf_20261118_061547_979f8673-f904-4102-90a0-6458bce33bc8.png', 1200),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => t * t * (3 - 2 * t);

const GRID_CELLS = [
  ['gridB', '100% 100%'], ['gridA', '100% 0%'], ['gridA', '0% 100%'], ['gridA', '100% 100%'],
  ['gridB', '0% 0%'], ['gridB', '100% 0%'], ['gridC', '100% 0%'], ['gridC', '0% 0%'],
  ['gridB', '0% 100%'], ['gridA', '0% 0%'], ['gridC', '0% 100%'], ['gridC', '100% 100%'],
];

const ICONS = {
  plane: ['........k','......kkb','....kkwkb','..kkwwkb.','kkwwwkbb.','..kkkbb..','....kb...','....k....','.........'],
  shell: ['...kkk...','..kbwbk..','.kbwbwbk.','kbwbwbwbk','kwbwbwbwk','.kbwbwbk.','..kbbbk..','...kkk...','.........'],
  boat: ['....k....','....kb...','....kbb..','...wkbbb.','..wwkbbb.','....k....','kkkkkkkkk','.kpppppk.','..kkkkk..'],
  lighthouse: ['...kkk...','..kbbbk..','...kwk...','...kbk...','...kwk...','...kbk...','..kwwwk..','..kbbbk..','.kkkkkkk.'],
  fish: ['.........','...kkk..k','..kbbbkkk','.kbwbbbbk','kbbbbbkkk','.kbbbbk.k','..kkkk...','.........','.........'],
  wave: ['.........','...kkk...','..kbbbk..','.kbwwbbk.','kbw..kbbk','kb....kbk','bbbbbbbbb','kkkkkkkkk','.........'],
  sun: ['....p....','.p..k..p.','...kpk...','..kpppk..','pkpppppkp','..kpppk..','...kpk...','.p..k..p.','....p....'],
};
const ICON_ORDER = ['plane','shell','boat','lighthouse','fish','wave','sun'];
const PALETTE = { k:'#1F2430', b:'#7DA3BB', w:'#FFFFFF', p:'#DDAD95' };

function PixelIcon({ type, size, className = '' }) {
  return (
    <svg className={`pixel-icon ${className}`} width={size} height={size} viewBox="0 0 9.18 9.18" shapeRendering="crispEdges" aria-hidden="true">
      {ICONS[type].map((row, y) => [...row].map((cell, x) => cell !== '.' ? <rect key={`${x}-${y}`} x={x*1.02} y={y*1.02} width="1.02" height="1.02" fill={PALETTE[cell]} /> : null))}
    </svg>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
      <circle cx="24" cy="12.5" r="8.5" fill="currentColor" />
      <path d="M6 27c6-5 13-5 18 0s12 5 18 0v6c-6 5-13 5-18 0S12 28 6 33z" fill="currentColor" />
      <path d="M10 39c5-3.6 10-3.6 14 0s9 3.6 14 0" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
    </svg>
  );
}

function CropSticker({ type, className = '' }) {
  const crop = {
    plane: [.594,.613,.891,.816], shell: [.109,.121,.430,.422], pearl: [.625,.152,.863,.395], capsule: [.094,.656,.418,.793]
  }[type];
  const [x0,y0,x1,y1] = crop;
  const dx=x1-x0, dy=y1-y0;
  const style={
    backgroundImage:`url(${ASSETS.stickers})`,
    backgroundSize:`${100/dx}% ${100/dy}%`,
    backgroundPosition:`${dx===1?0:(x0/(1-dx))*100}% ${dy===1?0:(y0/(1-dy))*100}%`
  };
  return <div className={`crop-object crop-${type} ${className}`} data-reveal data-angle={type==='shell'?'-12':type==='capsule'?'-8':'0'} style={style} />;
}

function Landing() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const storyRef = useRef(null);
  const manifestoRef = useRef(null);
  const stageRef = useRef(null);
  const cardsRef = useRef([]);
  const cardState = useRef([]);
  const navRef = useRef(null);
  const headlineRef = useRef(null);
  const planeRef = useRef(null);
  const skyRef = useRef(null);
  const cameraRef = useRef(null);
  const videoRef = useRef(null);
  const trackRef = useRef(null);
  const blackoutRef = useRef(null);
  const processRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W=innerWidth,H=innerHeight,sy=window.scrollY,ty=window.scrollY,raf,last=performance.now(),wheelTimer;
    let skyProgress=0, processStarted=false, skyWordsStarted=false, planeLoaded=false;

    const setVars=()=>{
      W=innerWidth; H=innerHeight;
      const mobile=W<820&&W<H*1.1;
      const u=Math.min(W/1440,H/800);
      const n=mobile?Math.min(1,W/560):Math.max(.62,Math.min(1.25,W/1440));
      const hfs=mobile?Math.min(W*.12,H*.09):Math.min(W*.074,H*.135);
      const cw=mobile?Math.min(W*.30,H*.20):Math.min(W/1440,H/780)*218;
      rootRef.current.style.setProperty('--n',n);
      rootRef.current.style.setProperty('--u',u+'px');
      rootRef.current.style.setProperty('--hfs',hfs+'px');
      rootRef.current.style.setProperty('--ic',(hfs*.62)+'px');
      rootRef.current.style.setProperty('--pfs',mobile?Math.min(W*.085,40)+'px':Math.min(W*.0335,H*.062)+'px');
      rootRef.current.style.setProperty('--sfs',(mobile?Math.min(W*.09,44):Math.min(W*.042,H*.078))+'px');
      rootRef.current.style.setProperty('--mfs',(mobile?Math.min(W*.11,H*.075):Math.min(W*.05,H*.1))+'px');
      rootRef.current.style.setProperty('--camw',(mobile?Math.min(W*.62,H*.34):Math.min(W*.19,H*.36))+'px');
      rootRef.current.style.setProperty('--cw',cw);
      rootRef.current.style.setProperty('--navh',(86*n)+'px');
      if(reduced){ storyRef.current.style.height='200vh'; manifestoRef.current.style.height='100vh'; }
      else{ storyRef.current.style.height='1600vh'; manifestoRef.current.style.height='950vh'; }
      if(reduced && cardState.current.length===0) initCardFan();
    };

    const onResize=()=>setVars();

    const catmull=(points,t)=>{
      const scaled=clamp(t,0,1)*(points.length-1);
      const i=Math.min(points.length-2,Math.floor(scaled));
      const f=scaled-i;
      const p=[];
      for(let k=i-1;k<=i+2;k++) p.push(points[clamp(k,0,points.length-1)]);
      const [p0,p1,p2,p3]=p;
      const f2=f*f,f3=f2*f;
      const x=.5*((2*p1[1])+(-p0[1]+p2[1])*f+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*f2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*f3);
      const y=.5*((2*p1[2])+(-p0[2]+p2[2])*f+(2*p0[2]-5*p1[2]+4*p2[2]-p3[2])*f2+(-p0[2]+3*p1[2]-3*p2[2]+p3[2])*f3);
      return [x,y];
    };

    const initCardFan=()=>{
      W=innerWidth; H=innerHeight;
      const cw=parseFloat(getComputedStyle(rootRef.current).getPropertyValue('--cw'))||218;
      cardState.current=cardsRef.current.map((_,i)=>({x:W*.5,y:H*1.1,r:8,s:i<6?1:0,op:i<6?1:0}));
    };

    const getCardPose=(i,p)=>{
      W=innerWidth; H=innerHeight;
      const mobile=W<820&&W<H*1.1;
      const cw=parseFloat(getComputedStyle(rootRef.current).getPropertyValue('--cw'))||218;
      if(reduced) return {x:W*.5+(i-5.5)*cw*.4,y:H*.54,r:(i-5.5)*2,s:1,op:1};
      const fanR=mobile?W*1.35:(1250*W/1440);
      const fanStep=2*Math.asin(1.05*cw/(2*fanR));
      if(p<.004){
        const theta=(i-2.5)*fanStep;
        const cx=W*(mobile?.5:.55), cy=H*.86+fanR;
        return {x:cx+fanR*Math.sin(theta)-(mobile?0:W*.02),y:cy-fanR*Math.cos(theta)+(mobile?cw*.2:0),r:theta*180/Math.PI,s:1,op:i<6?1:0};
      }
      const fanFade=easeInOut(range(p,.004,.085));
      const scatterMobile=[[.06,.60,-20],[.45,.66,12],[.94,.60,16],[.22,.93,-14],[.72,.96,9],[.5,1.3,0]];
      const scatterDesktop=[[.08,.46,-20],[.20,.86,-12],[.80,.84,14],[.38,1.04,-8],[.92,.42,16],[.62,1.04,9]];
      const scatter=mobile?scatterMobile:scatterDesktop;
      if(i<6){
        let sx,syPos,rr;
        if(p<.085){
          const theta=(i-2.5)*fanStep,cx=W*(mobile?.5:.55),cy=H*.86+fanR;
          const fx=cx+fanR*Math.sin(theta)-(mobile?0:W*.02),fy=cy-fanR*Math.cos(theta)+(mobile?cw*.2:0);
          const fr=theta*180/Math.PI;
          sx=lerp(fx,scatter[i][0]*W,fanFade); syPos=lerp(fy,scatter[i][1]*H,fanFade); rr=lerp(fr,scatter[i][2],fanFade);
          if(H<500&&scatter[i][1]<.1) syPos-=H*.08;
        }else{
          sx=scatter[i][0]*W; syPos=scatter[i][1]*H+(H<500&&scatter[i][1]<.1?-H*.08:0); rr=scatter[i][2];
        }
        if(p>=.21){
          const t=easeInOut(range(p,.21,.31));
          sx=lerp(sx,W*.5+((i%3)-1)*cw*.08,t); syPos=lerp(syPos,H*.62+(((i*7)%5)-2)*cw*.04,t); rr=lerp(rr,(i%2?1:-1)*(4+i*1.3),t);
        }
        return {x:sx,y:syPos,r:rr,s:1,op:1};
      }
      if(p<.21) return {x:W*.5,y:H*1.4,r:0,s:1,op:0};
      const reveal=clamp((p-.21)/.10);
      if(p<.31) return {x:W*.5,y:H*.62,r:(i%2?1:-1)*(4+i*1.3),s:1,op:reveal};
      const wheelR=mobile?W*1.2:(900*W/1440); const wheelStep=2*Math.asin(1.05*cw/(2*wheelR));
      const cx=W*.5, cy=(mobile?H*.76:H*.82)+wheelR;
      const wheelT=easeInOut(range(p,.31,.41));
      const rot=-3*easeInOut(range(p,.41,.57));
      const slot=((i+rot)%12)-5.5;
      const angle=(slot*wheelStep)*180/Math.PI;
      if(p<.31) return {x:W*.5,y:H*.62,r:0,s:1,op:reveal};
      if(p<.41){
        const px=W*.5+((i%3)-1)*cw*.08, py=H*.62+(((i*7)%5)-2)*cw*.04;
        const wa=slot*wheelStep;
        const wx=cx+wheelR*Math.sin(wa),wy=cy-wheelR*Math.cos(wa);
        return {x:lerp(px,wx,wheelT),y:lerp(py,wy,wheelT),r:lerp((i%2?1:-1)*(4+i*1.3),slot*wheelStep*180/Math.PI,wheelT),s:1,op:reveal};
      }
      const rad=angle*Math.PI/180;
      return {x:cx+wheelR*Math.sin(rad),y:cy-wheelR*Math.cos(rad),r:angle,s:1,op:Math.abs(angle)<62?reveal:0};
    };

    const jumpTo=(fraction,type)=>{
      const storyTop=storyRef.current.offsetTop;
      const storyRange=storyRef.current.offsetHeight-H;
      let target=storyTop+(type==='manifesto'?0.985: fraction)*storyRange;
      if(type==='manifesto') target=manifestoRef.current.offsetTop;
      window.scrollTo({top:target,behavior:'smooth'});
    };

    const navLinks=navRef.current.query?.SelectorAll('.nav-link');
    const onWheel=(e)=>{
      if(reduced||W<820||!window.matchMedia('(pointer: fine)').matches)return;
      e.preventEvent?.();
      e.preventDefault?.();
      // preventDefault intentionally guarded for passive:false listener
      const delta=e.deltaMode===1?e.deltaY*32:e.deltaY;
      ty+=delta*.75;
      ty=clamp(ty,0,document.documentElement.scrollHeight-H);
      clearTimeout(wheelTimer); wheelTimer=setTimeout(()=>{ty=window.scrollY},250);
    };

    const elapsedIntro=()=> (performance.now()/1000);

    const intro=()=>{
      const t=elapsedIntro();
      if(reduced){ headlineRef.current.style.opacity=1; planeRef.current.style.display='none'; return; }
      // nav
      navRef.current.querySelectorAll('.nav-load').forEach((el,i)=>{
        const start=.20+i*.03,end=.42+i*.03;
        const q=clamp((t-start)/(end-start)); const e=1-Math.pow(1-q,3);
        el.style.opacity=e; el.style.transform=`translateY(${6*(1-e)}px)`;
      });
      const logo=navRef.current.querySelector('.brand');
      const q=clamp((t-.15)/.20),logoE=1-Math.pow(1-q,3); logo.style.opacity=logoE;
      const btn=navRef.current.querySelector('.collections');
      const qb=clamp((t-.23)/.19),be=1-Math.pow(1-qb,3); btn.style.clipPath=`inset(0 ${100-be*100}% 0 0 round 12px)`;

      // plane flight
      const points=[[.33,-3,73],[.45,4,71],[.60,13,65],[.70,22,55],[.80,31,44],[.87,32.5,47.5],[.93,26,48],[1.00,21.5,45],[1.07,22.5,51.5],[1.15,27,52]];
      if(t<.33||t>1.33) planeRef.current.style.display='none';
      else{ planeRef.current.style.display='block'; const tNorm=(t-.33)/(1.27-.33); const pos=catmull(points,tNorm); planeRef.current.style.left=pos[0]/100*W+'px'; planeRef.current.style.top=pos[1]/100*H+'px'; planeLoaded=true;
        planeRef.current.style.transform='rotate(18deg)'; if(t>1.27){const f=range(t,1.27,1.33);planeRef.current.style.transform=`scale(${1-f*.4}) rotate(18deg)`;planeRef.current.style.opacity=1-f;}
      }

      // letters/icons start
      const chars=[...'Tides in Motion'];
      const iconsLeft=7;
      for(let i=0;i<7;i++){ const el=headlineRef.current.querySelector(`[data-icon="${i}"]`); if(!el)continue; const start=i===0?.33:1.27+(i-1)*.07+.03; const end=start+.32; const q=clamp((t-start)/(end-start)); const e=1-Math.pow(1-q,3); el.style.opacity=i===0?.0:e; el.style.transform=`scale(${.2+.8*(1-Math.pow(1-q,3))})`; }
      headlineRef.current.querySelectorAll('.hero-letter').forEach(el=>el.style.opacity=0);
      const stepStart=1.9,step=.22;
      let completed=Math.floor(clamp((t-stepStart)/step,0,chars.length));
      if(t<stepStart) completed=0;
      chars.forEach((c,i)=>{ const el=headlineRef.current.querySelector(`[data-letter="${i}"]`); if(!el)return; if(i<completed||reduced){el.style.clipPath='inset(0 0 0 0)';el.style.opacity=c===' '?'0':'1';}else if(i===completed&&t>=stepStart){const local=range(t,stepStart+i*step,stepStart+i*step+step);const w=range(local,.32,.90);el.style.clipPath=`inset(0 ${100-w*100}% 0 0)`;el.style.opacity=c===' '?'0':'1';}else{el.style.opacity=0;}});
      const lettersLeft=Math.max(0,chars.length-completed);
      const iconsToShow=completed>=chars.length?0:Math.ceil(7*lettersLeft/13);
      // Icons are laid out by CSS flex; consuming left icon
      for(let i=0;i<7;i++){const el=headlineRef.current.querySelector(`[data-icon="${i}"]`); if(!el)continue; el.style.display=i<iconsToShow?'inline-block':'none';}
      if(completed>0&&t>=stepStart){const leftIndex=0; const el=headlineRef.current.querySelector(`[data-icon="${leftIndex}"]`); if(el){const local=clamp((t-(stepStart+(completed-1)*step))/step); if(local<.45){el.style.opacity=1-local/.45;}else el.style.opacity=1-Math.pow(range(local,.45,1),1);}}
    };

    const onScroll=()=>{ty=window.scrollY;clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{ty=window.scrollY},250)};
    window.addEventListener('wheel',onWheel,{passive:false}); window.addEventListener('resize',onResize);
    window.addEventListener('scroll',onScroll,{passive:true});

    setVars(); initCardFan(); intro();

    const frame=(now)=>{
      const dt=Math.max(1,now-last); last=now;
      intro();
      if(!reduced) sy=lerp(sy,ty,1-Math.pow(1-.06,dt/16.67)); else sy=window.scrollY;

      const storyTop=storyRef.current.offsetTop, storyRange=storyRef.current.offsetHeight-H;
      const p=clamp((sy-storyTop)/storyRange);
      const mobile=W<820&&W<H*1.1;

      const heroTitle=headlineRef.current;
      const heroFade=1-range(p,0,.06); heroTitle.style.opacity=reduced?1:heroFade;
      const navTop=parseFloat(getComputedStyle(rootRef.current).getPropertyValue('--navh'))||86;
      const hfs=parseFloat(getComputedStyle(rootRef.current).getPropertyValue('--hfs'))||106;
      heroTitle.style.top=lerp(navTop+1.9*hfs,navTop+.55*hfs,range(p,0,.06))+'px';

      // process
      if(p<.05){processRef.current.style.opacity=0;processStarted=false;}
      else{const op=range(p,.05,.075);processRef.current.style.opacity=op;if(!processStarted&&op>0){processStarted=true;processRef.current.dataset.started=String(now)}}
      if(processStarted){const start=Number(processRef.current.dataset.started||now);const processT=(now-start)/1000;processRef.current.querySelectorAll('[data-word]').forEach((el,i)=>{const q=clamp((processT-i*.11)/.55);const e=1-Math.pow(1-q,3);el.style.opacity=e;el.style.transform=`translateY(${.35*(1-e)}em)`;el.style.filter=`blur(${6*(1-e)}px)`});const sub=range(processT,.7,1.2);const subEl=processRef.current.querySelector('p');subEl.style.opacity=sub;subEl.style.transform=`translateY(${8*(1-sub)}px)`;subEl.style.filter=`blur(${6*(1-sub)}px)`;const button=processRef.current.querySelector('button');const buttonQ=range(processT,.85,1.35);button.style.opacity=buttonQ;button.style.transform=`translateY(${8*(1-buttonQ)}px)`;}

      const cw=parseFloat(getComputedStyle(rootRef.current).getPropertyValue('--cw'))||218;
      cardsRef.current.forEach((el,i)=>{
        let target=getCardPose(i,p,0);
        if(reduced){target=getCardPose(i,p,0)}
        const st=cardState.current[i]||target;
        if(p===0||reduced){cardState.current[i]={...target};}else{const w=.055+(i%4)*.008,k=1-Math.pow(1-w,dt/16.67);cardState.current[i]={x:lerp(st.x,target.x,k),y:lerp(st.y,target.y,k),r:lerp(st.r,target.r,k),s:lerp(st.s,target.s,k),op:lerp(st.op,target.op,k)};}
        const d=cardState.current[i];
        el.style.transform=`translate(${d.x}px,${d.y}px) translate(-50%,-50%) rotate(${d.r}deg) scale(${d.s})`;
        el.style.opacity=d.op;
        el.style.width=cw+'px';el.style.height=cw*1.32+'px';
      });

      // sky gate
      let settled=true;
      cardsRef.current.forEach((el,i)=>{const st=cardState.current[i];const tg=getCardPose(i,p,0);if(Math.hypot(st.x-tg.x,st.y-tg.y)>3||Math.abs(st.r-tg.r)>1)settled=false});
      const allow=p>=.62&&p>=.62&&settled;
      if(!allow&&p<.62) skyProgress=0;
      if(allow) skyProgress=lerp(skyProgress,range(p,.62,.74),reduced?1:(1-Math.pow(1-.09,dt/16.67)));
      else if(p>.74) skyProgress=lerp(skyProgress,1,1-Math.pow(1-.09,dt/16.67));
      const sp=clamp(skyProgress);
      const mobileWindow=mobile?{w:42,h:16,y:44}:{w:17,h:20,y:38};
      if(reduced){skyRef.current.style.clipPath='inset(0 0 0 0 round 0)';skyRef.current.style.opacity=1;}
      else{const insetX=mobileWindow.w*(1-sp)/2,insetY=mobileWindow.h*(1-sp)/2;skyRef.current.style.clipPath=`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${14*(1-sp)+1}px)`;skyRef.current.style.opacity=sp>0?1:0;}
      skyRef.current.style.transform=`scale(${1+(1-sp)*.18})`;
      const camBob=mobile?6:6*1;
      if(p>.74&&p<.88){cameraRef.current.style.transform=`perspective(900px) rotateY(${-10+20*range(p,.74,.88)}deg) translateY(${Math.sin(now/1000*1.6)*camBob}px)`}
      if(p>=.88){const q=Math.pow(range(p,.88,.97),1.6)*sp;cameraRef.current.style.transform=`perspective(900px) rotateY(10deg) translateY(0) scale(${1+q*q*28})`;blackoutRef.current.style.opacity=clamp((q-.45)/.40);}
      if(p<.88) blackoutRef.current.style.opacity=0;

      if(sp>.9&&!skyWordsStarted){skyWordsStarted=true;skyRef.current.dataset.wordsStart=String(now)}
      if(skyWordsStarted){const start=Number(skyRef.current.dataset.wordsStart||now);const q=(now-start)/1000;skyRef.current.querySelectorAll('[data-sky-word]').forEach(el=>{const delay=Number(el.dataset.delay);const local=clamp((q-delay)/.6);el.style.opacity=local;el.style.transform=`translateY(${.3*(1-local)}em)`;el.style.filter=`blur(${6*(1-local)}px)`})}

      if(videoRef.current){const visible=sp>.05&&!reduced;if(visible){if(videoRef.current.paused)videoRef.current.play().catch(()=>{});videoRef.current.style.opacity=.78;}else{videoRef.current.pause();videoRef.current.style.opacity=0}}

      navRef.current.classList.toggle('dark-nav',p>.985||sy>=manifestoRef.current.offsetTop);

      // manifesto
      const mtop=manifestoRef.current.offsetTop;
      const mp=clamp((sy-mtop)/(manifestoRef.current.offsetHeight-H));
      const track=trackRef.current;
      const trackWidth=track.scrollWidth;
      const mx=lerp(mobile?W*.08:W*.06,-(trackWidth-W*.9),mp);
      track.style.transform=`translate3d(${mx}px,-50%,0)`;
      track.querySelectorAll('[data-reveal]').forEach(el=>{
        const rect=el.getBoundingClientRect();
        if(rect.left<W*(mobile?.92:.86)&&rect.bottom>H*.2&&rect.top<H*.8){
          if(!el.dataset.done){el.dataset.done='1';el.dataset.start=String(now);}
        }
        if(el.dataset.done){const t=(now-Number(el.dataset.start))/1000;if(el.classList.contains('char')||el.classList.contains('word-char')){const delay=Number(el.dataset.char||0)*.035;const q=clamp((t-delay)/.5);const e=1-Math.pow(1-q,3);el.style.opacity=e;el.style.transform=`translateY(${.55*(1-e)}em) rotate(${14*(1-e)}deg)`;}else{const q=clamp((t-.12)/.5);const e=1-Math.pow(1-q,3);el.style.opacity=e;el.style.transform=`scale(${.2+.8*(1-Math.pow(1-e,2))}) rotate(${(el.dataset.angle||0)*(1-e)}deg)`}}
      });

      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);

    return()=>{cancelAnimationFrame(raf);window.removeEventListener('wheel',onWheel);window.removeEventListener('resize',onResize);window.removeEventListener('scroll',onScroll)};
  }, []);

  const letters=[...'Tides in Motion'];

  return (
    <div className="tidewell" ref={rootRef}>
      <nav className="fixed-nav" ref={navRef} aria-label="Primary">
        <button className="brand nav-load" aria-label="Tidewell home" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><Logo /></button>
        <div className="nav-links">
          {['Home','Our Team','Cases','Features','Pricing','Contact'].map((label,i)=><button key={label} className="nav-link nav-load" onClick={() => {
            if(label==='Home')window.scrollTo({top:0,behavior:'smooth'});
            else if(label==='Our Team'||label==='Cases')storyRef.current?.scrollIntoView({behavior:'smooth'});
            else if(label==='Features'||label==='Pricing')window.scrollTo({top:document.querySelector('#story')?.offsetTop+storyRef.current.offsetHeight*.74,behavior:'smooth'});
            else manifestoRef.current?.scrollIntoView({behavior:'smooth'});
          }}>{label}</button>)}
        </div>
        <button className="collections nav-load" onClick={()=>navigate('/auth')}>View Collections <span aria-hidden="true">↗</span></button>
      </nav>

      <section id="story" className="story" ref={storyRef}>
        <header className="hero">
          <div className="plane sprite-plane" ref={planeRef} style={{backgroundImage:`url(${ASSETS.stickers})`,backgroundSize:'336.7003367003% 492.6108374384%',backgroundPosition:'84.495% 158.398%'}}/>
          <h1 className="headline-holder" ref={headlineRef} aria-label="Tides in Motion">
            <div className="headline-row">
              {letters.map((char,i)=><span key={i} className="hero-letter" data-letter={i}>{char===' '?'\u00a0':char}</span>)}
              {ICON_ORDER.map((type,i)=><span className="icon-slot" data-icon={i} key={type} style={{display:'none'}}><PixelIcon type={type} size={0}/></span>)}
            </div>
          </h1>
        </header>

        <div className="stage" ref={stageRef}>
          <div className="process-block" ref={processRef}>
            <h2>
              <span data-word="0" className="grey-word"><b>From</b></span>{' '}<span data-word="1">shore</span>{' '}<span className="process-chip" style={{backgroundImage:`url(${ASSETS.gridC})`}}/>{' '}<span data-word="2"><b>to</b></span>{' '}<span data-word="3">product</span><br/>
              <span data-word="4">built </span><span data-word="5" className="grey-word"><b>through</b></span>{' '}<span data-word="6">real process</span>
            </h2>
            <p>Turning concepts into working digital products.</p>
            <button onClick={()=>navigate('/auth')}>View All Collections <span aria-hidden="true">↗</span></button>
          </div>

          <div className="cards-layer" aria-hidden="true">
            {GRID_CELLS.map(([grid,pos],i)=>{
              const crop={gridA:'0% 0%',gridB:'0% 0%',gridC:'0% 0%'};
              return <div className="art-card" key={i} ref={el=>cardsRef.current[i]=el} style={{backgroundImage:`url(${ASSETS[grid]})`,backgroundSize:'200% 200%',backgroundPosition:pos}} />
            })}
          </div>

          <div className="sky-panel" ref={skyRef}>
            <img className="sky-plate" src={ASSETS.sky} alt="" />
            <video ref={videoRef} className="sky-video" src={ASSETS.skyVideo} muted loop playsInline />
            <div className="camera" ref={cameraRef} style={{backgroundImage:`url(${ASSETS.camera})`}} />
            <div className="sky-word sky-top">
              {['Not','just','visuals'].map((word,i)=><span key={word} data-sky-word data-delay={i*.12}>{i>0?' ':' '}{i===0||i===1?<b>{word}</b>:word}</span>)}
            </div>
            <div className="sky-word sky-bottom">
              {['Real','products','that','run'].map((word,i)=><span key={word} data-sky-word data-delay={.45+i*.12}>{i?' ':' '}{i===0||i===3?<b>{word}</b>:word}</span>)}
            </div>
          </div>
          <div className="blackout" ref={blackoutRef}/>
        </div>
      </section>

      <section id="manifesto" className="manifesto" ref={manifestoRef}>
        <div className="manifesto-track" ref={trackRef}>
          <div className="intro-block" data-reveal>
            <div>{[...'Designing motion'].map((c,i)=><span className="char" data-reveal data-char={i} key={i}>{c===' '?'\u00a0':c}</span>)}</div>
            <div>{[...'that moves people.'].map((c,i)=><span className="char" data-reveal data-char={i} key={i}>{c===' '?'\u00a0':c}</span>)}</div>
            <span className="manifesto-label peach" data-reveal data-angle="-6">motion studio</span>
            <span className="manifesto-label sand" data-reveal data-angle="-4">since the tide turned</span>
            <span className="manifesto-label ice" data-reveal data-angle="4">coast to coast</span>
          </div>
          <CropSticker type="shell" />
          <div className="manifesto-word"><b>Crafting</b></div>
          <div className="stack"><span className="manifesto-label peach" data-reveal data-angle="-8">tidal</span><span className="manifesto-label lavender" data-reveal data-angle="6">and immersive</span></div>
          <div className="manifesto-word"><b>animation</b> experiences.</div>
          <svg className="sparkle" viewBox="0 0 20 20"><path d="M10 0c.8 5.6 3.6 8.6 10 10-6.4 1.4-9.2 4.4-10 10-.8-5.6-3.6-8.6-10-10 6.4-1.4 9.2-4.4 10-10z"/></svg>
          <CropSticker type="pearl" />
          <div className="manifesto-word">The ocean <b>– is a</b></div>
          <div className="object-row"><span className="manifesto-label peach" data-reveal data-angle="-8">tidal</span><CropSticker type="shell"/><CropSticker type="pearl"/><svg className="sparkle" viewBox="0 0 20 20"><path d="M10 0c.8 5.6 3.6 8.6 10 10-6.4 1.4-9.2 4.4-10 10-.8-5.6-3.6-8.6-10-10 6.4-1.4 9.2-4.4 10-10z"/></svg><span className="manifesto-label lavender" data-reveal data-angle="3">coastal</span></div>
          <div className="manifesto-word"><b>and a</b> <span className="manifesto-label ice" data-reveal data-angle="-10">drift</span></div>
          <CropSticker type="capsule"/>
          <div className="manifesto-word">atelier that brings brands, stories, <b>and</b> experiences <b>to life through</b> art, design, <b>and</b> technology.</div>
          <div className="manifesto-spacer" />
        </div>
      </section>
    </div>
  );
}

export default Landing;
