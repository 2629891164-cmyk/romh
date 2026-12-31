import {receiptConfig as c,clamp} from './config';
// One native scroll track reveals the sheet and follows its growing lower edge.
export function receiptScrollPose(value,m){
 const progress=clamp(value/m.unfoldDistance),visibleHeight=c.collapsed+(m.fullHeight-c.collapsed)*progress;
 const camera=Math.max(0,m.openTop+visibleHeight*m.displayScale-m.visibleBottom);
 return {progress,camera};
}
