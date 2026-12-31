import {galleryData} from './galleryData';
let warmed;
// Prepare while the four bagels are opening; never mutate navigation state.
export function warmGalleryPhotos(){
 if(!warmed)warmed=Promise.all(galleryData.map(photo=>new Promise<void>(resolve=>{
  const image=new Image();image.onload=()=>{if(image.decode)image.decode().catch(()=>{}).then(resolve);else resolve()};image.onerror=()=>resolve();image.src=photo.src;
 })));
 return warmed;
}
