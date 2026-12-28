import React from 'react';
import {motion} from 'framer-motion';
import {ElementSlot} from './AeroEditor';
export function AeroTextBackdrop({editor,size,reduced}){
 const v=editor.layout.glass,r=parseInt(v.color.slice(1,3),16),g=parseInt(v.color.slice(3,5),16),b=parseInt(v.color.slice(5,7),16);
 return <ElementSlot id="glass" editor={editor} size={size}><motion.div className="aero-text-glass" data-testid="cat-text-glass" aria-hidden="true" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?.05:.25}} style={{position:'absolute',inset:0,width:'100%',height:'100%',backgroundColor:`rgba(${r},${g},${b},${v.opacity})`,'--text-glass-radius':`${v.radius}px`,'--text-glass-blur':`${v.blur}px`}}/></ElementSlot>;
}
