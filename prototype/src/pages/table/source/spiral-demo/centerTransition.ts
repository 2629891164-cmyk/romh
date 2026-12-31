// Capture the photographed SVG, including the current idle/hover transforms.
export function captureBagelPose(svg,container){
 const matrix=svg?.getScreenCTM(),view=svg?.viewBox?.baseVal;
 if(!matrix||!view||!container)return null;
 const frame=container.getBoundingClientRect(),scale=frame.width/container.clientWidth||1;
 const point=new DOMPoint(view.x+view.width/2,view.y+view.height/2).matrixTransform(matrix);
 const contentFit=Math.min(1,.73/(view.height/view.width));
 return {x:(point.x-frame.left)/scale,y:(point.y-frame.top)/scale,width:Math.hypot(matrix.a,matrix.b)*view.width/contentFit/scale,rotate:Math.atan2(matrix.b,matrix.a)*180/Math.PI};
}
// Work in the shared camera space so the same SVG plane matches the picked-up
// bagel on its very first frame and reaches the editor's exact final pose.
export function centerTransition(origin,config,cameraMatrix,perspective,scene,progress){
 const matrix=new DOMMatrix(cameraMatrix),inverse=matrix.inverse();
 const target=new DOMPoint(0,config.centerY,0).matrixTransform(matrix);
 const projection=perspective/(perspective-target.z);
 const cameraScale=Math.hypot(matrix.m11,matrix.m12,matrix.m13);
 const start={x:(origin.x-scene.w/2)/projection,y:(origin.y-scene.h/2)/projection};
 const t=1-(1-Math.min(1,Math.max(0,progress)))**3;
 const position=new DOMPoint(start.x+(target.x-start.x)*t,start.y+(target.y-start.y)*t,target.z).matrixTransform(inverse);
 const initialScale=origin.width/(config.centerWidth*cameraScale*projection);
 return {x:position.x,y:position.y,z:position.z,rotate:origin.rotate*(1-t),scale:initialScale+(1-initialScale)*t};
}
