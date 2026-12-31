import {svgPaint} from '../svgPaint';
import React,{useId} from 'react';
import {motion} from 'framer-motion';

// The photographed top face, expressed in its own flat 100 × 100 coordinates.
export const surfaceMatrix={a:11.1,b:0,c:0,d:5.6,e:210,f:220};
export function surfacePoint(x,y){const m=surfaceMatrix,det=m.a*m.d-m.b*m.c;return {x:((x-m.e)*m.d-(y-m.f)*m.c)/det,y:((y-m.f)*m.a-(x-m.e)*m.b)/det}}
export function ButterSurface({strokes,revealed,active,reduced}: any){
 const id=useId().replace(/:/g,''),paths=strokes.map(s=>s.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' '));
 return <svg className="butter-surface" viewBox="0 0 1536 1024" aria-hidden="true">
  <defs><clipPath id={id+'face'}><ellipse cx="50" cy="50" rx="50" ry="48"/></clipPath><filter id={id+'soft'} x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="8" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="3.2" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7"/></filter><mask id={id+'reveal'} maskUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110"><rect x="-5" y="-5" width="110" height="110" fill="black"/>{paths.map((d,i)=><path key={i} d={d} fill="none" stroke="white" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" filter={svgPaint(`${id}soft`)}/>)}<motion.rect width="100" height="100" fill="white" initial={false} animate={{opacity:revealed&&active?1:0}} transition={{duration:reduced?.08:.8}}/></mask></defs>
  <motion.g transform="matrix(11.1 0 0 5.6 210 220)" clipPath={svgPaint(`${id}face`)} initial={false} animate={{opacity:active?1:0}} transition={{duration:reduced?.05:.22}}>
   <g mask={svgPaint(`${id}reveal`)}><rect width="100" height="100" fill="#fff0ae" opacity=".22"/><g fill="#674626" fontFamily="Georgia, serif" fontSize="11" letterSpacing=".3" textAnchor="middle"><text transform="translate(50 50) scale(.505 1)">EMAIL 2629891164@qq.com</text></g></g>
   {paths.map((d,i)=><g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="#c49a43" strokeWidth="27" opacity=".13"/><path d={d} stroke="#fff6c7" strokeWidth="23" opacity=".20"/><path d={d} transform="translate(0 -2)" stroke="#fff9d7" strokeWidth="1.8" opacity=".48"/><path d={d} transform="translate(0 2)" stroke="#b58c38" strokeWidth="1" opacity=".20"/></g>)}
  </motion.g>
 </svg>;
}
