import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, MapPin, Search, ShieldCheck, Plus, X, Check, LoaderCircle, LogIn, House } from "lucide-react";
function App(){
 const [notice,setNotice]=useState(""); const [query,setQuery]=useState(""); const [zone,setZone]=useState("All campus"); const [zoneBusy,setZoneBusy]=useState(false); const [zoneReady,setZoneReady]=useState(false);
 useEffect(()=>{ // @ts-ignore
   import("./engine/main.js").catch(()=>setNotice("The 3D campus could not start. Check the browser console and dependencies."));
 },[]);
 useEffect(()=>{
   setZoneBusy(true); setZoneReady(false);
   const timer=window.setTimeout(()=>{setZoneBusy(false);setZoneReady(true);},320);
   return ()=>window.clearTimeout(timer);
 },[zone]);
 useEffect(()=>{
   const nodes=Array.from(document.querySelectorAll<HTMLElement>(".ll-cta,.ll-header-cta,.ll-login,.ll-dock a,.ll-dock button,.zone-pills button"));
   const move=(event:PointerEvent)=>{
     const el=event.currentTarget as HTMLElement; const r=el.getBoundingClientRect();
     const x=event.clientX-(r.left+r.width/2), y=event.clientY-(r.top+r.height/2);
     el.style.setProperty("--mx",String(x*.13)+"px"); el.style.setProperty("--my",String(y*.16)+"px");
   };
   const reset=(event:PointerEvent)=>{const el=event.currentTarget as HTMLElement;el.style.setProperty("--mx","0px");el.style.setProperty("--my","0px");};
   nodes.forEach(el=>{el.addEventListener("pointermove",move);el.addEventListener("pointerleave",reset);});
   return ()=>nodes.forEach(el=>{el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",reset);});
 },[]);
 const report=()=>setNotice("Reports are not connected yet. Nothing has been submitted or saved."); const login=()=>setNotice("Login is not connected yet. No account session was created.");
 return <div className="ll-site">
  <svg className="ll-filter-defs" aria-hidden="true" focusable="false"><filter id="liquid-displace" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.035" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter></svg><div id="sky" aria-hidden="true"/><div id="words" aria-hidden="true"><p className="w" data-on="-.1,.2"><span>LOST.</span><span>FOUND.</span></p><p className="w one" data-on=".27,.42"><span>LOOK</span></p><p className="w one" data-on=".49,.64"><span>AROUND</span></p><p className="w one" data-on=".68,.82"><span>YOUR</span><span>CAMPUS</span></p></div>
  <canvas id="c" aria-label="Illustrated three-dimensional campus world"/>
  <header><a className="ll-logo" href="#campus">lost<span>link.</span><small>GALgotias campus finder</small></a><nav id="nav"><a href="#campus">Campus</a><a href="#library">Library</a><a href="#garden">Garden</a><a href="#find">Find an item</a></nav><button className="ll-menu" id="burger" aria-label="Toggle menu" aria-expanded="false"><i/><i/></button><button className="ll-login" onClick={login}><LogIn size={14}/> Log in</button><button className="ll-header-cta" onClick={report}>Report an item <Plus size={15}/></button></header>
  <main>
   <section className="ll-copy start" data-on="-.1,.2"><div className="ll-kicker"><span/> GALGOTIAS UNIVERSITY · CAMPUS COMMUNITY</div><h1>Lost something?<br/><em>Explore where it could be.</em></h1><p>A campus map-led place to look for misplaced belongings and reconnect them with their owners.</p><a className="ll-cta" href="#campus">Explore the campus <ArrowDown size={16}/></a><div className="ll-hint">SCROLL TO MOVE THROUGH CAMPUS <span>↓</span></div></section>
   <div className="zone-tag" data-on=".12,.34" data-zone="Academic block"><b>01 / ACADEMIC BLOCK</b><small>Classrooms · corridors</small></div><div className="zone-tag" data-on=".36,.58" data-zone="Library zone"><b>02 / LIBRARY</b><small>Reading areas · study desks</small></div><div className="zone-tag" data-on=".60,.78" data-zone="Campus garden"><b>03 / CAMPUS GARDEN</b><small>Open lawn · walkways</small></div><div className="zone-tag" data-on=".76,.90" data-zone="Student hub"><b>04 / STUDENT HUB</b><small>Common spaces</small></div>
   <section className="ll-copy scene-copy" data-on=".28,.43"><div className="ll-kicker">01 / MOVE THROUGH THE CAMPUS</div><h2>Start with<br/><em>where you were.</em></h2><p>Follow the campus journey and narrow your search by the place you last remember seeing your item.</p></section>
   <section className="ll-copy scene-copy" data-on=".49,.64"><div className="ll-kicker">02 / CHECK THE LIBRARY</div><h2>Small things<br/><em>leave big clues.</em></h2><p>Choose a campus zone to focus your search. Only genuine submitted reports should appear here.</p></section>
   <section className="ll-copy scene-copy" data-on=".68,.82"><div className="ll-kicker">03 / SEARCH THE GROUNDS</div><h2>Look around.<br/><em>Then reconnect.</em></h2><p>Explore the spaces you visited. LostLink's campus layout is an illustrative concept until an accurate campus map is supplied.</p></section>
   <section className="finder" data-on=".86,1.1" id="find"><div className="ll-kicker">CAMPUS FINDER / COMMUNITY BOARD</div><h2>What are we<br/><em>looking for?</em></h2><p className="finder-intro">Search real campus reports when submissions and database storage are connected.</p><label className="finder-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search an item or location"/></label><div className="zone-pills">{["All campus","Academic block","Library zone","Campus garden","Student hub"].map(z=><button className={zone===z?"chosen":""} onClick={()=>setZone(z)} key={z}>{z}{zone===z&&<span className="pill-status">{zoneBusy?<LoaderCircle size={11}/>:zoneReady?<Check size={11}/>:null}</span>}</button>)}</div><div className="finder-empty"><MapPin size={22}/><b>No reports available yet</b><span>There are no verified lost or found listings to show. Search and zone filters will work with real reports.</span></div><button className="ll-cta" onClick={report}>Report a lost or found item <ArrowUpRight size={16}/></button><small className="privacy"><ShieldCheck size={14}/> Verify ownership privately before collection.</small></section>
  </main>
  <nav className="ll-dock" aria-label="Quick navigation"><a href="#campus"><House size={15}/><span>Campus</span></a><a href="#find"><Search size={15}/><span>Finder</span></a><button onClick={report}><Plus size={15}/><span>Report</span></button></nav>
  <div className="scroll-meter"><span>SCROLL TO EXPLORE</span><i/></div>
  {notice&&<div className="ll-toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={16}/></button></div>}
 </div>
}
export default App;
