import {EDITORS_ENABLED} from '../editorAccess';
import React from 'react';
import {motion} from 'framer-motion';
import {marketingViewport as viewport} from '../marketing-editor/layout';
import {ElementSlot,AeroEditorPanel,textStyle} from '../aero-editor/AeroEditor';
export function SmellmasCase({item,reduced,size,editor}: any){
 const scale=size/650,ids=['background','insight','concept','execution'];
 const height=Math.max(...(Object.entries(editor.layout) as [string, any][]).filter(([id])=>id!=='heading').map(([,v])=>v.y+(Math.abs(v.w*Math.sin(v.rotation*Math.PI/180))+Math.abs(v.h*Math.cos(v.rotation*Math.PI/180)))/2))+40;
 return <>
 <motion.article className="smellmas-case smellmas-editor-page" aria-labelledby="smellmas-title" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?.05:.25}}>
 <div className="smellmas-scroll toast-ui-scroll" style={{left:`calc(50% + ${(viewport.x-190+650*.012)*scale}px)`,top:`calc(var(--smellmas-origin-y) + ${viewport.y*scale}px)`,width:viewport.w*scale,height:viewport.h*scale,borderRadius:6*scale}} tabIndex={0} role="region" aria-label="圣诞香水营销项目详情，可滚动阅读">
  <div className="smellmas-scroll-space" style={{height:Math.max(viewport.h,height-viewport.y)*scale}}><div className="smellmas-canvas" style={{left:-viewport.x*scale,top:-viewport.y*scale,width:380,height,transform:`scale(${scale})`,transformOrigin:'0 0'}}>
   <ElementSlot canvas id="title" editor={editor} size={size}><h2 id="smellmas-title" aria-label={editor.layout.title.text.replace(/\n/g,'｜')} style={textStyle(editor.layout.title)}>{editor.layout.title.text}</h2></ElementSlot>
   <ElementSlot canvas id="tagline" editor={editor} size={size}><p style={textStyle(editor.layout.tagline)}>{editor.layout.tagline.text}</p></ElementSlot>
   <ElementSlot canvas id="visual" editor={editor} size={size}><img className="smellmas-key-visual" src={item.visual} alt="Merry Smellmas 圣诞香水主视觉" style={{width:'100%',height:'100%',objectFit:'contain'}}/></ElementSlot>
   {ids.map(id=><React.Fragment key={id}>
    <ElementSlot canvas id={id+'Label'} editor={editor} size={size}><h3 className="smellmas-section-label" style={textStyle(editor.layout[id+'Label'])}>{editor.layout[id+'Label'].text}</h3></ElementSlot>
    <ElementSlot canvas id={id} editor={editor} size={size}><p style={textStyle(editor.layout[id])}>{editor.layout[id].text}</p></ElementSlot>
   </React.Fragment>)}
   <ElementSlot canvas id="resultsLabel" editor={editor} size={size}><h3 style={textStyle(editor.layout.resultsLabel)}>{editor.layout.resultsLabel.text}</h3></ElementSlot>
   <ElementSlot canvas id="results" editor={editor} size={size}><section className="smellmas-results" style={textStyle(editor.layout.results)} aria-label={editor.layout.resultsLabel.text}><div>{editor.layout.results.text.split('\n').filter(Boolean).map((line,index)=>{const [label,...value]=line.split(/[｜|]/);return <p key={index}><strong style={{fontSize:'1.5em',fontWeight:'inherit'}}>{value.join('｜')}</strong><span style={{fontSize:'.75em'}}>{label}</span></p>})}</div></section></ElementSlot>
  </div></div>
 </div>
 </motion.article>
 {EDITORS_ENABLED&&<button type="button" className="aero-editor-launcher toast-ui-button" onClick={()=>editor.setEditing(v=>!v)} aria-expanded={editor.editing}>调整布局</button>}
 {editor.editing&&<AeroEditorPanel editor={editor}/>}
 </>;
}
