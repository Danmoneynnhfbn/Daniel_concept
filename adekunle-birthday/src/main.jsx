import React,{useEffect,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import "./style.css";

const NOTES=[392,392,440,392,523,494,392,392,440,392,587,523,392,392,784,659,523,494,440,698,698,659,523,587,523];

function Fireworks(){
 const ref=useRef(null);
 useEffect(()=>{
  const c=ref.current,x=c.getContext("2d");let w,h,d,raf,t,ps=[],rs=[];
  const palette=["#ffd166","#ff3b30","#ff7b00","#38bdf8","#c084fc","#f9a8d4","#fff4c2"];
  const size=()=>{d=Math.min(devicePixelRatio||1,1.2);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;c.style.width=w+"px";c.style.height=h+"px";x.setTransform(d,0,0,d,0,0)};
  const launch=()=>rs.push({x:w*(.1+Math.random()*.8),y:h+10,vy:-7-Math.random()*2,target:h*(.14+Math.random()*.36),color:palette[Math.floor(Math.random()*palette.length)],trail:[]});
  const burst=r=>{for(let i=0;i<(w<700?100:160);i++){let a=2*Math.PI*i/(w<700?100:160),v=1.2+Math.random()*4.5,l=48+Math.random()*42;ps.push({x:r.x,y:r.y,px:r.x,py:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:l,max:l,color:r.color,size:.8+Math.random()*1.8})}};
  const draw=()=>{if(!document.hidden){x.clearRect(0,0,w,h);for(let i=rs.length-1;i>=0;i--){let r=rs[i];r.y+=r.vy;r.trail.push([r.x,r.y]);if(r.trail.length>5)r.trail.shift();r.trail.forEach((p,j)=>{x.globalAlpha=(j+1)/r.trail.length*.5;x.fillStyle=r.color;x.beginPath();x.arc(p[0],p[1],1.1,0,7);x.fill()});x.globalAlpha=1;if(r.y<=r.target){burst(r);rs.splice(i,1)}}for(let i=ps.length-1;i>=0;i--){let p=ps[i];p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.984;p.vy*=.984;p.life--;x.globalAlpha=Math.max(0,p.life/p.max);x.strokeStyle=p.color;x.lineWidth=p.size;x.beginPath();x.moveTo(p.px,p.py);x.lineTo(p.x,p.y);x.stroke();if(p.life<=0)ps.splice(i,1)}x.globalAlpha=1;if(ps.length>700)ps.splice(0,ps.length-700)}raf=requestAnimationFrame(draw)};
  const celebration=()=>{
    canvas.classList.add("fireworks-burst");
    for(let i=0;i<18;i++)window.setTimeout(launch,i*125);
    if(t)clearInterval(t);
    t=setInterval(()=>{launch();if(Math.random()>.55)window.setTimeout(launch,260)},1350);
    window.setTimeout(()=>canvas.classList.remove("fireworks-burst"),1500);
  };
  size();addEventListener("resize",size);window.addEventListener("birthday:celebration",celebration);raf=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(raf);clearInterval(t);removeEventListener("resize",size);window.removeEventListener("birthday:celebration",celebration)};
 },[]);
 return <canvas ref={ref} className="fireworks" aria-hidden="true"/>;
}

function BirthdayIntro({onComplete}){
 const completeRef=useRef(onComplete);
 const [bursting,setBursting]=useState(false);
 completeRef.current=onComplete;
 useEffect(()=>{
  const cutTimer=window.setTimeout(()=>{
   setBursting(true);
   window.dispatchEvent(new Event("birthday:celebration"));
   window.setTimeout(()=>completeRef.current(),950);
  },4000);
  return()=>window.clearTimeout(cutTimer);
 },[]);
 return <div className={`birthday-intro ${bursting?"intro-bursting":""}`} role="presentation">
  <div className="intro-bubbles">{Array.from({length:28},(_,i)=><i key={i} style={{"--bubble":`${((i*19)%29)/10}s`,"--left":`${(i*37)%100}%`,"--size":`${12+(i*13)%34}px`}}/>)}</div>
  <div className="intro-label">A LITTLE CELEBRATION FOR ADEKUNLE</div>
  <div className="intro-cake-wrap">
   <div className="cake-plate"/>
   <div className="intro-cake">
    <div className="cake-candles"><i/><i/><i/></div>
    <div className="cake-frosting"/>
    <div className="cake-inscription">HAPPY BIRTHDAY<br/><b>ADEKUNLE</b></div>
    <div className="cake-sprinkles"><i/><i/><i/><i/><i/><i/></div>
   </div>
   <div className="intro-cut-line"/>
   <span className="intro-scissors" aria-hidden="true">✂</span>
  </div>
  <p className="intro-instruction">A LITTLE CUT FOR A BIG CELEBRATION</p>
  <div className="intro-progress"><i/></div>
  <div className="intro-foot">22 DECEMBER 2026 <span>✦</span> ADEKUNLE</div>
 </div>;
}

function App(){
 const[introDone,setIntroDone]=useState(false);
 const[letterOpen,setLetterOpen]=useState(false),[soundReady,setSoundReady]=useState(false),[pianoOn,setPianoOn]=useState(false),[spotifyPlaying,setSpotifyPlaying]=useState(false);
 const audio=useRef(null),timers=useRef([]),spotifyHost=useRef(null),spotifyController=useRef(null),hasInteracted=useRef(false);
 const stopPiano=()=>{timers.current.forEach(clearTimeout);timers.current=[];if(audio.current){audio.current.close();audio.current=null}setPianoOn(false)};
 const startPiano=()=>{if(audio.current)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=new AC();audio.current=ac;ac.resume();const playLine=()=>{if(!audio.current)return;const at=ac.currentTime;NOTES.forEach((f,i)=>{let o=ac.createOscillator(),h=ac.createOscillator(),g=ac.createGain(),hg=ac.createGain(),t=at+i*.43;o.type="triangle";o.frequency.setValueAtTime(f,t);h.type="sine";h.frequency.setValueAtTime(f*2,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.011,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.39);hg.gain.setValueAtTime(.0001,t);hg.gain.exponentialRampToValueAtTime(.0018,t+.02);hg.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g);g.connect(ac.destination);h.connect(hg);hg.connect(ac.destination);o.start(t);o.stop(t+.42);h.start(t);h.stop(t+.3)});timers.current.push(setTimeout(playLine,NOTES.length*430+1100))};playLine();setPianoOn(true)};
 const unlock=()=>{setSoundReady(true);if(!audio.current)startPiano()};
 useEffect(()=>{
  let mounted=true;
  window.onSpotifyIframeApiReady=(IFrameAPI)=>{
   if(!mounted||!spotifyHost.current)return;
   IFrameAPI.createController(spotifyHost.current,{uri:"spotify:track:5FG7Tl93LdH117jEKYl3Cm",width:"100%",height:"80"},controller=>{
    if(!mounted){controller.destroy?.();return;}
    spotifyController.current=controller;
    controller.addListener("playback_started",()=>{
     hasInteracted.current=true;setSpotifyPlaying(true);stopPiano();
    });
    controller.addListener("playback_update",event=>{
     const playing=!event.data.isPaused;
     setSpotifyPlaying(playing);
     if(playing){hasInteracted.current=true;stopPiano();}
     else if(hasInteracted.current){startPiano();}
    });
   });
  };
  const script=document.createElement("script");
  script.src="https://open.spotify.com/embed/iframe-api/v1";script.async=true;
  document.body.appendChild(script);
  const onFirstTap=()=>{
   hasInteracted.current=true;setSoundReady(true);
   if(!spotifyPlaying)startPiano();
  };
  document.addEventListener("pointerdown",onFirstTap,{once:true,passive:true});
  return()=>{
   mounted=false;document.removeEventListener("pointerdown",onFirstTap);
   timers.current.forEach(clearTimeout);audio.current?.close();
   spotifyController.current?.destroy?.();spotifyController.current=null;
   window.onSpotifyIframeApiReady=null;
  };
 },[]);
 const togglePiano=e=>{e.stopPropagation();pianoOn?stopPiano():startPiano()};
 return <><Fireworks/>{!introDone&&<BirthdayIntro onComplete={()=>setIntroDone(true)}/>}<div className="ambient ambient-one"/><div className="ambient ambient-two"/><div className="site">
 <header className="topbar">
  <div className="brand-date"><div className="monogram">A<span>.</span>K</div><div className="top-date"><i/> A DAY MADE FOR YOU <b>·</b> 22 DECEMBER 2026</div></div>
  <div className="spotify-nav-card"><div className="spotify-nav-kicker"><span>SPOTIFY · BIRTHDAY SOUNDTRACK</span><span>WIZKID × TEMS</span></div><div className="spotify-nav-player" ref={spotifyHost}/><a className="spotify-open" href="https://open.spotify.com/track/5FG7Tl93LdH117jEKYl3Cm" target="_blank" rel="noreferrer">OPEN IN SPOTIFY ↗</a></div>
 </header>
 <main>
  <section className="hero"><div className="hero-copy"><div className="eyebrow"><span>THE BIRTHDAY EDITION</span><i/> 22.12.2026</div><p className="overline">FOR MY BIG BROTHER</p><h1>Happy Birthday,<br/><em>Adekunle.</em></h1><p className="intro-copy">For the brother who has always shown up, stood strong, and made family feel like home.</p><div className="gold-rule"><span/><span/><span/></div><div className="hero-details"><div><small>THE OCCASION</small><b>YOUR DAY. YOUR MOMENT.</b></div><div><small>FROM</small><b>YOUR VERY GRATEFUL BROTHER</b></div></div><a className="letter-cue" href="#letter"><span/> THERE IS A LITTLE SOMETHING FOR YOU <b>↓</b></a></div>
  <figure className="portrait-card"><div className="portrait-top"><span>THE BIRTHDAY HONOUREE</span><span>01 / 01</span></div><div className="portrait-wrap photo-swap"><img className="photo-frame photo-frame-a" src="./adekunle-photo.webp" alt="Adekunle seated in a chair, wearing a black shirt" fetchPriority="high"/><img className="photo-frame photo-frame-b" src="./adekunle-photo.webp" alt="A closer moving crop of Adekunle’s birthday portrait" loading="eager"/><span className="photo-stamp">22<br/>12<br/>26</span></div><figcaption><span>ADEKUNLE</span><span>THE BEST BIG BRO. <b>♥</b></span></figcaption></figure><span className="side-caption">A BROTHER · A BLESSING · ALWAYS</span></section>
  <section className="letter-section" id="letter"><div className="section-intro"><p className="section-index">01 — A NOTE FROM THE HEART</p><h2>A little envelope.<br/><em>A whole lot of love.</em></h2><p>Some things deserve more than a quick message. This one is for you.</p></div><div className="letter-area"><button className={"envelope "+(letterOpen?"opened":"")} onClick={()=>setLetterOpen(v=>!v)} aria-expanded={letterOpen}><span className="envelope-label">PERSONAL MAIL · OPEN WITH LOVE</span><span className="envelope-graphic"><span className="letter-paper"><b>THANK YOU, BIG BRO</b><i>♥</i></span><span className="env-back"/><span className="env-flap"/><span className="env-front"/><span className="env-seal">A</span></span><span className="envelope-bottom">{letterOpen?"YOUR LETTER IS OPEN":"OPEN YOUR LETTER"} <b>↗</b></span></button>
  {letterOpen&&<article className="letter-card"><div className="letter-card-head"><span>FROM YOUR BROTHER</span><span>WITH LOVE · 22.12.26</span></div><div className="letter-body"><p className="salutation">To my best big brother, Adekunle,</p><p>Today is your special day, and I just want to take a moment to say <strong>thank you</strong> for everything you have done for us over the years.</p><p>Thank you for your love, your support, your kindness, and for always being there when we needed you. Through the difficult moments, especially after we lost Uncle, you stood by us and continued to show us what family, love, and true brotherhood really mean.</p><p>Words cannot fully express how much I appreciate everything you have done for us. Your support has meant more to me than you may ever know. I never take your kindness or the sacrifices you have made for us for granted.</p><p>You are more than a big brother to me. You are a blessing, a source of strength, and someone I will always be proud to call my brother.</p><p>I love you so much, and I want you to know that I will continue to love you, appreciate you, and cherish you for the rest of my life.</p><p>May God bless you with long life, good health, happiness, peace, success, and everything your heart desires.</p><p className="signoff">Happy Birthday to my best big bro, Adekunle! <span>♥</span><br/><small>With all my love, always.</small></p></div><div className="letter-card-foot">ALWAYS FAMILY <span>✦ 22 / 12 / 2026 ✦</span></div></article>}</div></section>
  <section className="music-section" id="music"><div className="music-copy"><p className="section-index">02 — THE BACKUP SOUNDTRACK</p><h2>Happy Birthday<br/><em>piano melody.</em></h2><p>A soft birthday piano plays whenever the Spotify track is paused. When Essence starts, the piano steps aside.</p></div><div className="music-panel"><div className="track-heading"><span className="track-art">♫</span><div><b>HAPPY BIRTHDAY</b><small>SOFT PIANO · AUTOMATIC BACKUP</small></div><span className="audio-status">{spotifyPlaying?"SPOTIFY PLAYING":pianoOn?"PIANO PLAYING":"READY"}</span></div><div className="sound-controls"><button onClick={togglePiano}>{pianoOn?"Ⅱ PAUSE PIANO":"♫ PLAY PIANO"}</button><a href="https://open.spotify.com/track/5FG7Tl93LdH117jEKYl3Cm" target="_blank" rel="noreferrer">OPEN ESSENCE ↗</a></div></div></section>
 </main><footer><span>MADE WITH LOVE FOR ADEKUNLE</span><span>22 · 12 · 2026 <b>♥</b></span></footer></div></>;
}
createRoot(document.getElementById("root")).render(<App/>);