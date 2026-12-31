import React,{useEffect,useRef,useState} from 'react';
export function ProjectVideo({item,open,reduced,bare=false,editing=false}: any){
 if(item.bilibiliUrl){
  return <div className={`toast-project-video toast-ui-button ${bare?'aero-bare-video':''}`}>
   <div className="toast-video-note">{!bare&&<img className="toast-note-paper" src="https://toastfolio.pages.dev/assets/toast-ui/video-note.webp" alt="" draggable={false}/>}<div className="toast-video-frame">
    <a href={item.bilibiliUrl} target="_blank" rel="noopener noreferrer" aria-label="在 Bilibili 观看" tabIndex={open?0:-1} style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',color:'inherit',textDecoration:'none',gap:8}}>
     <svg viewBox="0 0 24 24" width={40} height={40} aria-hidden="true"><polygon points="5,3 19,12 5,21" fill="currentColor"/></svg>
     <span style={{fontSize:14,fontWeight:500,letterSpacing:'0.03em'}}>在 Bilibili 观看</span>
    </a>
   </div></div>
  </div>;
 }
 const video=useRef<any>(null),[ready,setReady]=useState(false),[poster,setPoster]=useState<any>(null),[generation,setGeneration]=useState(0);
 const snapshot=()=>{const v=video.current;if(!v||v.readyState<2)return;const canvas=document.createElement('canvas');canvas.width=v.videoWidth;canvas.height=v.videoHeight;canvas.getContext('2d')?.drawImage(v,0,0);setPoster(canvas.toDataURL('image/jpeg',.85));setReady(true)};
 useEffect(()=>{const restore=()=>{if(document.visibilityState==='hidden'){video.current?.pause();setReady(false);return}setReady(false);setGeneration(n=>n+1)};window.addEventListener('focus',restore);window.addEventListener('pageshow',restore);document.addEventListener('visibilitychange',restore);return()=>{window.removeEventListener('focus',restore);window.removeEventListener('pageshow',restore);document.removeEventListener('visibilitychange',restore)}},[]);
 useEffect(()=>{if(!open)video.current?.pause()},[open]);
 return <a className={`toast-project-video toast-ui-button ${bare?'aero-bare-video':''}`} onClick={e=>{if(editing)e.preventDefault()}} href={item.externalUrl} target="_blank" rel="noopener noreferrer" aria-label="打开 Frutiger Aero大头贴机在线体验" tabIndex={open?0:-1}>
  <div className="toast-video-note">{!bare&&<img className="toast-note-paper" src="https://toastfolio.pages.dev/assets/toast-ui/video-note.webp" alt="" draggable={false}/>}<div className="toast-video-frame">
   {poster&&<img className="toast-video-poster" src={poster} alt="Frutiger Aero大头贴机演示预览"/>}
   <video crossOrigin="anonymous" key={generation} ref={video} src={item.video} muted autoPlay={open&&!reduced} loop playsInline preload="auto" onLoadedData={snapshot} onPlaying={()=>setReady(true)} onError={()=>setReady(false)} style={{opacity:ready?1:0}}/>
  </div></div>
 </a>;
}