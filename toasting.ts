export const initialState=()=>({phase:'idle',position:null,over:false,dialog:null});
export function toastingReducer(state,event){
  switch(event.type){
    case 'START':return state.phase==='idle'?{...state,phase:'dragging',position:event.position,over:false}:state;
    case 'MOVE':return state.phase==='dragging'?{...state,position:event.position,over:event.over}:state;
    case 'DROP':return state.phase==='dragging'?{...state,phase:event.valid?'inserting':'returning',over:false}:state;
    case 'BAKE':return state.phase==='idle'?{...state,phase:'inserting',position:event.position}:state;
    case 'POSE':return ['inserting','popping','returning'].includes(state.phase)?{...state,position:event.position}:state;
    case 'INSERTED':return state.phase==='inserting'?{...state,phase:'toasting'}:state;
    case 'HEATED':return state.phase==='toasting'?{...state,phase:'popping',position:event.position}:state;
    case 'READY':return state.phase==='popping'?{...state,phase:'ready'}:state;
    case 'RETURNED':return state.phase==='returning'?initialState():state;
    case 'OPEN_WORK':return state.phase==='ready'?{...state,dialog:'marketing'}:state;
    case 'OPEN_SECTION':return {...initialState(),dialog:event.id};
    case 'CANCEL':case 'CLOSE':return initialState();
    default:return state;
  }
}
export function pointInPolygon(point: { x: number; y: number }, polygon: number[][]) {
  let inside = false;
  let j = polygon.length - 1;
  polygon.forEach(([xi, yi], i) => {
    const [xj, yj] = polygon[j];
    if ((yi > point.y) !== (yj > point.y) && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
    j = i;
  });
  return inside;
}
export function slotGeometry(toaster){
  const angle=(toaster.rotation||0)*Math.PI/180,cx=toaster.x+toaster.w/2,cy=toaster.y+toaster.h/2;
  const world=([x,y]: number[])=>{const dx=(x-.5)*toaster.w,dy=(y-.5)*toaster.h;return [cx+dx*Math.cos(angle)-dy*Math.sin(angle),cy+dx*Math.sin(angle)+dy*Math.cos(angle)]};
  const normalized=[[.27,.137],[.70,.278],[.64,.327],[.205,.192]];
  const polygon=normalized.map(world),center={x:polygon.reduce((sum,p)=>sum+p[0],0)/4,y:polygon.reduce((sum,p)=>sum+p[1],0)/4};
  const hitPolygon=polygon.map(([x,y])=>[center.x+(x-center.x)*1.12,center.y+(y-center.y)*1.8]);
  return {normalized,polygon,hitPolygon,center};
}
export function cropGeometry(toast){
  return {x:toast.x+toast.w*.51,y:toast.y+toast.h*.4,w:toast.w*.49,h:toast.h*.6,sourceW:toast.w,sourceH:toast.h,offsetX:toast.w*.51,offsetY:toast.h*.4,rotation:toast.rotation||0};
}
export function dropIsValid(position,crop,slot,pointer){
  return pointInPolygon(pointer,slot.hitPolygon)||pointInPolygon({x:position.x+crop.w/2,y:position.y+(crop.anchorY??crop.h/2)},slot.hitPolygon);
}

// The extracted photo is reprojected into a vertical plane. Its lower edge
// shares the photographed front slot's direction, rather than lying flat.
export function uprightGeometry(toaster){
  const slot=slotGeometry(toaster);
  const edgeX=toaster.w*.435,edgeY=toaster.h*.141;
  return {w:edgeX+16,h:edgeY+122,edgeX,edgeY,anchorY:118+edgeY/2,rotation:toaster.rotation||0,slot};
}
