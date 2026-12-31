import {marketingEditorConfig} from '../marketing-editor/layout';

// The previous single-toast editor remains untouched. The book has its own
// coordinates, while inheriting the owner's current text and typography.
export const leftIds=['title','tagline','backgroundLabel','background','insightLabel','insight','conceptLabel','concept','resultsLabel','results'];
export const rightIds=['visual','executionLabel','execution'];
const positions={title:[300,124,440,66],tagline:[300,190,440,45],backgroundLabel:[300,252,440,25],background:[300,310,440,90],insightLabel:[300,375,440,25],insight:[300,432,440,90],conceptLabel:[300,490,440,24],concept:[300,526,440,62],visual:[300,188,450,225],executionLabel:[300,335,440,26],execution:[300,505,440,300],resultsLabel:[300,568,440,22],results:[300,636,440,118]};
export function notebookProjectConfig(source){
 const defaults=Object.fromEntries(Object.entries(positions).map(([id,[x,y,w,h]])=>{
  const original=source[id]||marketingEditorConfig.defaults[id];
  return [id,{...original,x,y,w,h,rotation:0,...(original.fontSize!==undefined?{fontSize:id==='title'?32:id==='tagline'?19:id.endsWith('Label')?15:id==='execution'?17:18,lineHeight:id==='title'?1.3:id.endsWith('Label')?1.3:1.55,color:'#54311d',shadowColor:'#fff8e2',shadowOpacity:.42,shadowX:0,shadowY:1,shadowBlur:1,padding:0,align:id==='title'||id==='tagline'?'center':'left'}:{})}];
 }));
 defaults.results.pagePlacementRevision=1;
 defaults.insight.groupLayoutRevision=1;
 defaults.insight.lineHeight=1.55;
 defaults.concept.lineHeight=1.55;
 defaults.title.bookFitRevision=2;
 const migrate=value=>{
  if(!value)return value;
  const next=structuredClone(value);
  if(next.results&&next.results.pagePlacementRevision!==1){
   next.results={...next.results,x:300,y:660,pagePlacementRevision:1};
   if(next.resultsLabel)next.resultsLabel={...next.resultsLabel,x:300,y:586,h:16};
   if(next.concept&&next.concept.y+next.concept.h/2>578)next.concept={...next.concept,y:556,h:40};
   if(next.conceptLabel&&next.conceptLabel.y+next.conceptLabel.h/2>536)next.conceptLabel={...next.conceptLabel,y:525,h:18};
  }
  if(next.insight&&next.insight.groupLayoutRevision!==1){
   next.insight={...next.insight,x:300,y:458,w:440,h:76,lineHeight:1.65,groupLayoutRevision:1};
   if(next.concept)next.concept={...next.concept,x:300,y:521,w:440,h:42,lineHeight:1.65};
   if(next.conceptLabel)next.conceptLabel={...next.conceptLabel,y:493};
  }
  if(next.title?.bookFitRevision!==2){
   for(const key of Object.keys(positions)){if(!next[key])continue;const d=defaults[key];Object.assign(next[key],{x:d.x,y:d.y,w:d.w,h:d.h,rotation:0,...(d.fontSize!==undefined?{fontSize:d.fontSize,lineHeight:d.lineHeight}: {})})}
   if(next.title)next.title.bookFitRevision=2;
  }
  return next;
 };
 defaults.heading={...source.heading,x:300,y:50,w:600,h:105,rotation:0};
 return {storageKey:'profolio-notebook-smellmas-layout-v1',defaults,names:marketingEditorConfig.names,downloadName:'toast-notebook-smellmas-layout.json',status:'笔记本布局单独保存；原吐司布局参数仍保留。文字、图片随对应内页翻动。',migrate};
}
