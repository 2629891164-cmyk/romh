import {EDITORS_ENABLED} from '../editorAccess';
import React,{useState} from 'react';
import {motion,AnimatePresence} from 'framer-motion';
import {useAeroEditor,ElementSlot,AeroEditorPanel,textStyle} from '../aero-editor/AeroEditor';
import {marketingEditorConfig} from '../marketing-editor/layout';
import {SmellmasCase} from './SmellmasCase';
import {ProjectVideo} from './ProjectVideo';
import {codingCases} from '../data/codingCases';
import {marketingCases} from '../data/marketingCases';
export function BreadIcon({type}: any){
 const close=type==='close';
 return <svg className="toast-ui-icon" viewBox={close?'185 195 1170 1160':'344 309 846 911'} aria-hidden="true"><image href={`https://toastfolio.pages.dev/assets/toast-ui/${close?'close-chubby':'arrow'}.webp`} width="1536" height="1536"/></svg>;
}
function CatContentReveal({open,reduced,delay=0,children}: any){
 return <motion.div className="cat-content-reveal" initial={{opacity:0,y:reduced?0:12,scale:reduced?1:.985}} animate={{opacity:open?1:0,y:open||reduced?0:12,scale:open||reduced?1:.985}} transition={{duration:reduced?.1:open?.5:.12,delay:open&&!reduced?delay:0,ease: [.22, 1, .36, 1] as const}} style={{width:'100%',height:'100%',pointerEvents:open?'auto':'none'}}>{children}</motion.div>;
}
export function ToastCases({expansion:e,reduced,kind='plain'}: any){
 const cases: any[] =kind==='cat'?codingCases:marketingCases,label=kind==='cat'?'Vibe Coding':'营销';
 const [index,setIndex]=useState(0),item=cases[index],open=e.view==='open',step=direction=>setIndex(i=>(i+direction+cases.length)%cases.length);
 const editor=useAeroEditor(),marketingEditor=useAeroEditor(marketingEditorConfig);
 const firstMarketing=kind==='plain'&&index===0;
 const firstProject=kind==='cat'&&index===0;
 const codingText=(role='description')=>{
  if(kind!=='cat')return undefined;
  const value=editor.layout[role],scale=e.size/650;
  return {...textStyle({...value,fontSize:value.fontSize*scale,letterSpacing:value.letterSpacing*scale,padding:value.padding*scale,shadowX:value.shadowX*scale,shadowY:value.shadowY*scale,shadowBlur:value.shadowBlur*scale}),width:undefined,height:undefined,margin:undefined,opacity:1,fontStyle:'normal',WebkitTextStroke:0};
 };
 const offset=Math.min(e.size*(kind==='cat'?.56:.46),e.viewport.w/2-28);
 return <section className="toast-case-ui" data-kind={kind} data-content-open={open} aria-label={kind==='cat'?'Vibe Coding作品':'营销作品'} style={{'--toast-size':`${e.size}px`,'--scene-height':`${e.viewport.h}px`}} onKeyDown={event=>{if(!open||editor.editing)return;if(event.key==='ArrowLeft'){event.preventDefault();step(-1)}else if(event.key==='ArrowRight'){event.preventDefault();step(1)}}}>

  <motion.button type="button" ref={e.closeRef} className="toast-view-close toast-ui-button" aria-label="关闭吐司作品集并重置早餐桌" style={{left:`calc(50% + ${Math.min(e.size*(kind==='cat'?.49:.39),e.viewport.w/2-34)}px - 22px)`,top:`calc(50% - ${e.size*(kind==='cat'?.56:.48)}px - 22px)`}} whileTap={reduced?undefined:{scale:.82,transition:{duration:.08,delay:0}}} initial={{opacity:0,scale:.7,y:5}} animate={{opacity:open?1:0,scale:e.view==='closing'?.82:open?1:.7,y:open||e.view==='closing'?0:5}} transition={{duration:e.view==='closing'?.08:reduced?.08:.35,delay:open&&!reduced?.08:0,ease:'easeOut'}} onClick={e.close} disabled={!open} aria-hidden={!open}><BreadIcon type="close"/></motion.button>
  {kind==='plain'&&open&&<ElementSlot id="heading" editor={{...marketingEditor,editing:marketingEditor.editing&&firstMarketing}} size={e.size}><svg className="imc-butter-heading" viewBox="90 350 1990 350" role="img" aria-label="IMC 整合营销"><image href="https://toastfolio.pages.dev/assets/toast-ui/imc-butter.webp" width="2172" height="1086"/></svg></ElementSlot>}
  {!firstProject&&!firstMarketing&&<motion.div className="toast-case-surface" initial={{opacity:0}} animate={{opacity:open?1:0}} transition={{duration:reduced?.05:.2}} aria-hidden={!open}>

   <AnimatePresence mode="wait" initial={false}><motion.article key={item.id} className={`toast-case ${item.video?'has-project-video':''}`} initial={{opacity:0,x:reduced?0:8}} animate={{opacity:1,x:0}} exit={{opacity:0,x:reduced?0:-8}} transition={{duration:reduced?.03:kind==='cat'?.35:.12}} style={{ '--case-ink':item.color } as React.CSSProperties}>
    {kind!=='cat'&&<><p className="toast-case-kicker">MARKETING & IDEAS</p><p className="toast-case-count">案例 {item.id} / 03 · {item.category}</p></>}
    <h2 style={codingText('title')}>{item.title}</h2>{item.client&&<p className="toast-case-client" style={codingText()}>{item.client}</p>}
    {item.line&&<div className="toast-case-slogan" aria-hidden="true" style={codingText()}><span/>{item.line}<span/></div>}
    <p className="toast-case-idea" style={codingText()}>{item.idea}</p>{item.steps&&<ol style={codingText()}>{item.steps.map((text,i)=><li key={text}><span style={codingText()}>0{i+1}</span>{text}</li>)}</ol>}
    {item.video?<ProjectVideo item={item} open={open} reduced={reduced}/>:<p className="toast-case-demo" style={codingText()}>概念示例 · 非真实客户项目</p>}
   </motion.article></AnimatePresence>
  </motion.div>}
  {firstMarketing&&open&&<SmellmasCase editor={marketingEditor} item={item} reduced={reduced} size={e.size}/>}
  {firstProject&&<>
    <ElementSlot id="title" editor={editor} size={e.size}><CatContentReveal open={open} reduced={reduced} delay={.04}><h2 className="aero-project-title" style={textStyle(editor.layout.title)}>{editor.layout.title.text}</h2></CatContentReveal></ElementSlot>
    <ElementSlot id="description" editor={editor} size={e.size}><CatContentReveal open={open} reduced={reduced} delay={.11}><p className="aero-project-description" style={textStyle(editor.layout.description)}>{editor.layout.description.text}</p></CatContentReveal></ElementSlot>
    <ElementSlot id="paper" editor={editor} size={e.size}><CatContentReveal open={open} reduced={reduced} delay={.18}><img className="aero-paper" src="https://toastfolio.pages.dev/assets/toast-ui/video-note.webp" alt=""/></CatContentReveal></ElementSlot>
    <ElementSlot id="video" editor={editor} size={e.size}><CatContentReveal open={open} reduced={reduced} delay={.25}><ProjectVideo item={item} open={open} reduced={reduced} bare editing={editor.editing}/></CatContentReveal></ElementSlot>
    {EDITORS_ENABLED&&<button type="button" className="aero-editor-launcher toast-ui-button" onClick={()=>editor.setEditing(v=>!v)} aria-expanded={editor.editing}>调整布局</button>}
    {editor.editing&&<AeroEditorPanel editor={editor}/>}
  </>}
  {[-1,1].map(direction=><motion.button type="button" key={direction} className={`toast-case-arrow toast-ui-button ${direction<0?'previous':'next'}`} aria-label={direction<0?`上一个${label}案例`:`下一个${label}案例`} style={{left:`calc(50% + ${direction*offset}px - 24px)`,top:kind==='cat'?`calc(50% - ${e.size*(e.viewport.w<600?.11:0)}px - 24px)`:undefined}} initial={{opacity:0}} animate={{opacity:open?1:0}} transition={{duration:.15}} whileTap={reduced?undefined:{scale:.86}} onClick={()=>step(direction)} disabled={!open} tabIndex={open?0:-1}><span style={{display:'block',transform:direction<0?'scaleX(-1)':undefined}}><BreadIcon type="arrow"/></span></motion.button>)}
  <p className="sr-only" role="status" aria-live="polite">{open?`第 ${index+1} 个案例，共 3 个：${item.title}`:''}</p>
 </section>;
}
