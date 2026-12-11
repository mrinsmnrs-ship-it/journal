import React from "react";
import {SANS,useTheme} from "../../theme/tokens.js";
export default function Profile({email,tradeCount,onReset,onLogout,onLogin}){
 const C=useTheme();
 const row={display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:"14px 4px",borderBottom:`1px solid ${C.lineSoft}`,fontSize:13};
 const btn={width:"100%",padding:"14px 16px",background:"transparent",border:`1px solid ${C.edge}`,color:C.ink,fontFamily:SANS,fontWeight:700,fontSize:14,cursor:"pointer"};
 return <div style={{padding:"8px 16px",fontFamily:SANS}}>
  <div style={{fontSize:20,fontWeight:700,color:C.ink,padding:"0 4px 8px"}}>Profile</div>
  {email?<>
   <div style={row}><b>Email</b><span style={{color:C.muted,overflow:"hidden",textOverflow:"ellipsis"}}>{email}</span></div>
   <div style={row}><b>Trades logged</b><span style={{color:C.muted}}>{tradeCount}</span></div>
   <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:24}}>
    <button type="button" onClick={onReset} style={{...btn,color:C.popupDangerRed}}>Reset Journal</button>
    <button type="button" onClick={onLogout} style={btn}>Log Out</button>
   </div></>:<button type="button" onClick={onLogin} style={{...btn,marginTop:12}}>Log In / Sign Up</button>}
 </div>}
