import "./MenuPill.css";
import React,{useState,useEffect,useRef} from "react";
export default function MenuPill({items,activeKey,onSelect}){
 const [open,setOpen]=useState(false),[raised,setRaised]=useState(false),ref=useRef(null);
 useEffect(()=>{if(open){setRaised(true);return}const t=setTimeout(()=>setRaised(false),220);return()=>clearTimeout(t)},[open]);
 useEffect(()=>{if(!open)return;const p=e=>{ref.current.contains(e.target)||setOpen(false)},k=e=>e.key==="Escape"&&setOpen(false);
  document.addEventListener("pointerdown",p);document.addEventListener("keydown",k);return()=>{document.removeEventListener("pointerdown",p);document.removeEventListener("keydown",k)}},[open]);
 return <div ref={ref} className="menu-pill" data-open={open?"":undefined} data-raised={raised?"":undefined}>
  <nav className="menu-pill__items" aria-label="Menu" inert={open?undefined:""}>{items.map((l,i)=><button type="button" key={l.key} className="menu-pill__item" style={{"--i":items.length-1-i}} aria-current={activeKey===l.key?"page":undefined} onClick={()=>{onSelect(l.key);setOpen(false)}}>{l.label}</button>)}</nav>
  <button type="button" className="menu-pill__toggle" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(o=>!o)}><i/><i/></button>
 </div>}
