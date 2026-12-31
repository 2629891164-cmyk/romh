import {svgPaint} from '../svgPaint';
import React,{useId,useState} from 'react';
import {config as c} from './config';
import {breads} from './breads';
export function MachinePlate({part='body',compare=false}){
 const id=useId().replace(/:/g,'');
 return <svg viewBox="0 0 560 541" className="machine-plate" aria-hidden="true">
  <defs><clipPath id={id}><path d={part==='lever'?c.lever:c.front}/></clipPath><filter id={id+'soft'} x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="5"/></filter><mask id={id+'patch'}><path d={c.patch} fill="white" filter={svgPaint(`${id}soft`)}/></mask></defs>
  <g clipPath={part==='body'?undefined:svgPaint(`${id}`)}>
   <image href={c.assets.original} x={-c.source.x} y={-c.source.y} width={1684} height={934}/>
   {part!=='lever'&&!compare&&<image href={c.assets.clean} x={-c.source.x} y={-c.source.y} width={1685} height={934} mask={svgPaint(`${id}patch`)}/>}
  </g>
 </svg>;
}
export function BreadPlate({cooked=false,kind='plain',expanded=false}){
 const profile=breads[kind]||breads.plain;
 const [readySrc,setReadySrc]=useState<any>(null);
 const [x,y,w,h]=profile.crop;
 return <svg viewBox={`${x} ${y} ${w} ${h}`} className="bread-photo" aria-hidden="true"><image href={profile.raw} width="1318" height="1789"/><image key={profile.cooked} data-bread-cooked="true" href={profile.cooked} width="1318" height="1789" onLoad={()=>setReadySrc(profile.cooked)} style={{opacity:cooked&&readySrc===profile.cooked?1:0,transition:'opacity 600ms ease-in-out'}}/></svg>;
}
