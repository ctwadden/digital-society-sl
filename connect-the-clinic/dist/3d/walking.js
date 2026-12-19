// The XZ floor plan in room.js, in metres. Bounds include the walker's
// clearance. Each obstacle is [left, right, back, front] in floor space.
export const entrance = {x:-1.8, z:3.1};
export const mentorStart = {x:-.42, z:2.51};
export const mentorDoor = {x:.48,z:-1.82};
export const managerPoint = {x:-3.16,z:2.47};
export const reach = 1.22;
const originalFloor = [-4.69, 4.77, -3.17, 3.22];
const originalBlocks = [
  [-5, .81, -3.6, -2.29],         // waiting seats, cooler and coat stand
  [-4.34, .34, -.49, 1.79],        // reception desk
  [-3.76, -2.35, -.88, .4],       // chair and Theo
  [.75, 1.45, -3.6, -1.28],       // back wall of the closet
  [.75, 1.45, 1.52, 3.6],         // front wall of the closet
  [1.52, 5, -2.67, -.94],         // equipment shelf
  [2.08, 4.92, 1.69, 3.11],       // cabinet
  [-4.9, -3.72, 2.1, 3.24]        // plant
];
// A single doorway leads from the closet to B. The wide opening in the
// low partition connects the two exam rooms beside the curtain rails.
export const stations={
  'location.exam-a':{x:7.13,z:-2.68},
  'location.exam-b':{x:7.13,z:1.66}
};
export const cardPoint={x:1.61,z:1.87};
export const apPoint={x:5.18,z:-.76};
const wingBlocks=[
  [-5,5.44,-6,-3.17], [4.77,5.44,-3.6,-.46], [4.77,5.44,1.38,3.7],
  [5.1,5.91,-1.36,-.68],[7.97,11.6,-1.36,-.68],
  ...[-5.55,-1.02].flatMap(back=>[
    [5.35,6.85,back,back+1.1],           // sink
    [8.55,10.53,back,back+3.43],         // bed and rails
    [10.42,11.55,back,back+1.96],        // gathered curtain
    [7.65,8.59,back+1.71,back+2.67]      // stool
  ])
];
export const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z);
const clamp = (n,min,max) => Math.max(min,Math.min(n,max));
const inside = ({x,z},[l,r,b,f]) => x>l && x<r && z>b && z<f;
function plan(floor,blocks){
function walkable(p) {
  return p.x>=floor[0] && p.x<=floor[1] && p.z>=floor[2] && p.z<=floor[3] &&
    !blocks.some(rect=>inside(p,rect));
}

// Intersect the entire segment with the open interior of each box. Walking
// exactly along a furniture edge is legal. A long frame can't tunnel through.
function clear(a,b,obstacles=blocks) {
  return !obstacles.some(([l,r,back,front])=>{
    let enter=0,exit=1;
    for(const [p,q,min,max] of [[a.x,b.x,l,r],[a.z,b.z,back,front]]) {
      if(p===q){if(p<=min||p>=max)return false;continue;}
      const u=(min-p)/(q-p),v=(max-p)/(q-p);
      enter=Math.max(enter,Math.min(u,v));
      exit=Math.min(exit,Math.max(u,v));
    }
    return enter < exit-1e-8;
  });
}
function nearestFloor(p) {
  const x=clamp(p.x,floor[0],floor[1]),z=clamp(p.z,floor[2],floor[3]);
  if(walkable({x,z}))return {x,z};
  const options=[];
  for(const [l,r,b,f] of blocks) {
    for(const u of [l,r])options.push({x:u,z},{x:u,z:b},{x:u,z:f});
    for(const v of [b,f])options.push({x,z:v});
  }
  return options.filter(walkable).sort((a,b)=>distance(a,p)-distance(b,p))[0];
}

// A small visibility graph around the actual furniture corners. Both walkers
// use it, as does the loose lead on the floor. No per-frame grid search.
const corners = blocks.flatMap(([l,r,b,f])=>[l,r].flatMap(x=>[b,f].map(z=>({x,z})))).filter(walkable);
const links = corners.map(a=>corners.map(b=>clear(a,b)?distance(a,b):Infinity));
function route(start,point) {
  const end=nearestFloor(point);
  if(clear(start,end))return [end];
  const costs=corners.map(c=>clear(start,c)?distance(start,c):Infinity);
  const previous=[],seen=new Set();
  let best=Infinity,finish;
  for(;;) {
    let next;
    for(let i=0;i<corners.length;i++)
      if(!seen.has(i)&&costs[i]<(costs[next]??best))next=i;
    if(next===undefined)break;
    seen.add(next);
    const total=costs[next]+distance(corners[next],end);
    if(total<best&&clear(corners[next],end)){best=total;finish=next;}
    links[next].forEach((length,i)=>{
      const cost=costs[next]+length;
      if(cost<costs[i]){costs[i]=cost;previous[i]=next;}
    });
  }
  if(finish===undefined)return [];
  const path=[end];
  for(let i=finish;i!==undefined;i=previous[i])path.unshift(corners[i]);
  return path;
}

return {walkable,route,clear,nearestFloor};
}
const reception=plan(originalFloor,originalBlocks);
export const {route,walkable}=reception;
export const clinic=plan([-4.69,11.04,-5.20,3.22],[...originalBlocks,...wingBlocks]);
// Fixed staff stand outside the through route. Account for them in the
// visibility graph so a queued walk can go round either person in one trip.
const leadClinic=plan([-4.69,11.04,-5.20,3.22],[...originalBlocks,...wingBlocks,
  ...[mentorDoor,managerPoint].map(({x,z})=>[x-.65,x+.65,z-.65,z+.65])]);

export function relativeStep(keys,yaw) {
  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
  const h=pressed('d','arrowright')-pressed('a','arrowleft');
  const v=pressed('s','arrowdown')-pressed('w','arrowup');
  const length=Math.hypot(h,v)||1;
  return {x:(h*Math.cos(yaw)+v*Math.sin(yaw))/length,
          z:(v*Math.cos(yaw)-h*Math.sin(yaw))/length};
}
export function advance(a,b,step) {
  const length=distance(a,b);
  // Use the same tolerance as the waypoint queue. Rounding just short of a
  // corner must not put the next leg a fraction inside the sink or a wall.
  if(length<=step+1e-6)return {...b};
  return {x:a.x+(b.x-a.x)*step/length,z:a.z+(b.z-a.z)*step/length};
}

export function createWalk(visit2=false,leadMode=false) {
  const {walkable,route,clear,nearestFloor}=leadMode?leadClinic:visit2?clinic:reception;
  const start=leadMode?mentorDoor:mentorStart;
  const player={...entrance},mags={...start};
  const keys=new Set();
  let path=[],pending=null,following=false,trail=[],tracked=null,sprint=false;
  function stop(){
    keys.clear();path=[];pending=null;sprint=false;
  }
  function reset(){
    stop();following=false;tracked=null;trail=[];
    Object.assign(player,entrance);Object.assign(mags,start);
  }
  function jump(point){
    stop();following=false;tracked=null;trail=[];
    Object.assign(player,nearestFloor(point));
    if(leadMode)return;
    // Choose a clear spot beside the apprentice, never inside a wall.
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,p={x:player.x+Math.cos(a),z:player.z+Math.sin(a)};
      if(walkable(p)&&clear(player,p)){Object.assign(mags,p);return;}
    }
  }
  function go(point,action=null,fast=false){
    stop();sprint=fast;path=route(player,point);
    if(path.length)pending=action;
  }
  // On a reversal in a single-file aisle the mentor must round the NEXT
  // corner first. Simply pushing her directly away pins her against the
  // planter (Theo -> desk) or the wall behind the shelf.
  function ahead(next){
    let left=1.55,from=player;
    for(const to of path){
      const d=distance(from,to);
      if(d>=left)return advance(from,to,left);
      left-=d;from=to;
    }
    // A held key or the last stretch of the path has no further waypoint.
    const scale=left/distance(player,next);
    return nearestFloor({x:from.x+(next.x-player.x)*scale,z:from.z+(next.z-player.z)*scale});
  }
  function giveWay(next){
    const gap=distance(next,mags);
    if(gap>=1.08||gap>=distance(player,mags))return true;
    const stride=distance(player,next),goal=ahead(next);
    const waypoint=clear(mags,goal)?goal:route(mags,goal)[0];
    if(waypoint){
      const step=advance(mags,waypoint,stride*1.32);
      if(distance(step,next)>=.65&&distance(step,player)>=.65){
        Object.assign(mags,step);tracked=null;
        return true;
      }
    }
    if(gap>=.65)return true;
    // Slide along an edge instead of pushing through it. Try nearby points
    // on the separation circle, even in the narrow gap beside the rack.
    const yaw=Math.atan2(mags.z-next.z,mags.x-next.x);
    for(let i=0;i<=16;i++){
      const a=yaw+(i%2?1:-1)*Math.ceil(i/2)*.025;
      const p={x:next.x+.655*Math.cos(a),z:next.z+.655*Math.sin(a)};
      if(walkable(p)&&clear(mags,p)){
        Object.assign(mags,p);tracked=null;
        return true;
      }
    }
    // Still boxed in (a doorway, a corner): Mags hops to the nearest free
    // spot beside the player, so the player can never get stuck behind her.
    let best=null;
    for(const r of [.75,.95,1.2,1.5])for(let i=0;i<24;i++){
      const a=i*Math.PI/12,q={x:next.x+r*Math.cos(a),z:next.z+r*Math.sin(a)};
      if(walkable(q)&&distance(q,player)>=.65&&distance(q,next)>=.65&&(!best||distance(q,mags)<distance(best,mags)))best=q;
    }
    if(best){Object.assign(mags,best);tracked=null;return true;}
    return false;
  }
  function move(next){
    if(!walkable(next)||!clear(player,next)||(!leadMode&&!giveWay(next)))return false;
    Object.assign(player,next);following=true;
    return true;
  }
  function follow(step){
    if(!following||distance(player,mags)<=1.08)return false;
    if(!tracked||distance(tracked,player)>.24||(!path.length&&!keys.size&&distance(tracked,player)>.001)){
      tracked={...player};trail=route(mags,player);
    }
    if(!trail.length)return false;
    const next=advance(mags,trail[0],step);
    if(distance(next,mags)<1e-6||distance(next,trail[0])<1e-6)trail.shift();
    if(distance(next,player)<.65)return false;
    Object.assign(mags,next);
    return trail.length>0 && distance(player,mags)>1.08;
  }
  function tick(seconds,yaw) {
    let action=null,catchingUp=false;
    const before={...player},oldMags={...mags},direction=relativeStep(keys,yaw);
    // Small steps for collision response and sliding while holding a key.
    for(let t=seconds;t>1e-7;t-=.02){
      const dt=Math.min(t,.02),step=2*(sprint?2.5:1.6)*dt;
      if(keys.size){
        const x=player.x+direction.x*step,z=player.z+direction.z*step;
        if(!move({x,z})){
          if(direction.x)move({x,z:player.z});
          if(direction.z)move({x:player.x,z});
        }
      }else if(path.length){
        const p=advance(player,path[0],step);
        if(!move(p)){
          if(pending&&distance(player,pending.target.at)<=reach)action=pending;
          stop();continue;
        }
        if(pending?.target.at===mags&&distance(player,mags)<=1.10)path=[];
        else if(distance(player,path[0])<1e-6)path.shift();
        if(!path.length){action=pending;pending=null;}
      }
      catchingUp=!leadMode&&follow(1.09*step);
    }
    return {before,oldMags,action,active:!!path.length||catchingUp||
      (keys.size>0&&distance(before,player)>0)};
  }
  return {player,mags,keys,tick,go,jump,stop,reset};
}
