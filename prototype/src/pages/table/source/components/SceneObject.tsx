import {svgPaint} from '../svgPaint';
import React,{memo,useId} from 'react';
import {shadowStyle,basketContactStyle} from '../lib/shadow';
const categories={basket:'creative',receipt:'about',butter:'elsewhere',knife:'elsewhere'};
export const SceneObject=memo(function SceneObject({object,onOpen,toastRemoved=false,toasterActive=false,children}: any){
  const knifeClip=useId().replace(/:/g,'');
  const o=object;if(!o.visible)return null;
  const category=categories[o.id];
  const Tag=category?'button':'div';
  return <Tag className={`layout-object ${category?'interactive-object':''} ${o.id==='knife'?'knife-hover':''} ${toasterActive?'toaster-receiving':''}`} data-object={o.id} style={{left:o.x,top:o.y,width:o.w,height:o.h,zIndex:o.z,opacity:o.opacity,pointerEvents:o.id==='knife'?'none':undefined,transform:`translateY(${toasterActive?-5:0}px) rotate(${o.rotation}deg)`}} {...(category?{type:'button','aria-label':`查看${o.name}`,onClick:e=>onOpen(category,e.currentTarget)}:{})}>
    {o.id==='basket'&&<div className="contact-shadow" style={basketContactStyle(o)} aria-hidden="true"/>}
    {o.type==='text'?<span style={{fontSize:o.fontSize,color:o.color,...shadowStyle(o)}}>{o.text}</span>:o.id==='knife'?<svg className="knife-photo" viewBox="0 0 306 184" role="img" aria-label={o.name} style={shadowStyle(o)}><defs><clipPath id={knifeClip}><path d="M 132 0 Q 142 -3 153 9 L 210 66 Q 214 75 209 82 L 304 157 Q 313 172 299 181 Q 291 188 280 176 L 194 96 Q 189 87 178 84 Q 161 83 150 70 Q 139 57 136 43 L 130 13 Q 129 5 132 0 Z"/></clipPath></defs><image href={o.src} width="306" height="184" clipPath={svgPaint(`${knifeClip}`)}/></svg>:<img className={o.type==='table'?'table-image':''} src={o.src} alt={category?'':o.name} draggable={false} style={shadowStyle(o)} decoding="async"/>}
    {o.id==='knife'&&<svg className="knife-hover-zone" viewBox="0 0 306 184" aria-hidden="true"><path d="M 144 14 L 182 72 L 290 168" fill="none" stroke="transparent" strokeWidth="28"/></svg>}
    {children}
  </Tag>;
});
