// Shared with the clinic. The street v1 event log has Bun and Crop reversed.
const key='lanternline.look.v1';
export const streetLook=index=>[0,2,1][index];
export function readLook(){
  try{
    const saved=localStorage.getItem(key);
    if(['0','1','2'].includes(saved))return Number(saved);
  }catch{}
  return null;
}
export function rememberLook(index){
  try{if([0,1,2].includes(index))localStorage.setItem(key,String(index));}catch{}
}
