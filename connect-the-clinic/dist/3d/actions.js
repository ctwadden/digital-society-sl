import {createApprenticeship, dispatchApprenticeship, deriveApprenticeship, ITEMS} from '../apprentice/engine.js';
export const choose = (roleId,kind)=>({type:'NETWORK_ACTION',action:{type:'CHOOSE_DEVICE',roleId,kind}});
export const hold = cableType=>({type:'HOLD_CABLE',cableType});
export const plug = (deviceId,socketId)=>({type:'PLUG',deviceId,socketId});
export const inspect = deviceId=>({type:'INSPECT_DEVICE',deviceId});
export const runTest = testId=>({type:'RUN_TEST',testId});
export const permissions = policyId=>({type:'NETWORK_ACTION',action:{type:'SET_PERMISSIONS',policyId}});
export const explain = (text,oral)=>({type:'SAVE_EXPLANATION',text,oral});
export const ask = (topic='next')=>({type:'ASK_MENTOR',topic});
export const joinWifi = (deviceId,apDeviceId)=>({type:'NETWORK_ACTION',action:{type:'ASSOCIATE_WIFI',deviceId,apDeviceId}});
export const moveAna = locationId=>({type:'NETWORK_ACTION',action:{type:'MOVE_NURSE',locationId}});
export const examRooms = {'location.exam-a':'A','location.exam-b':'B'};
export {dispatchApprenticeship,deriveApprenticeship};
// Shared by pointer drags and the flow check. Socket choice belongs to the player;
// all acceptance, mistakes, power, links and completion belong to the engine.
export function cableActions(type,from,to){return type==='power'?[hold(type),plug(to.deviceId,to.socketId)]:[hold(type),plug(from.deviceId,from.socketId),...(type==='ethernet'?[plug(to.deviceId,to.socketId)]:[])];}

export function arrive(number=1){
  let state=createApprenticeship({trainingGate:false,...(number>1?{campaignId:'clinic.3d.practice.'+number}:{})});
  function apply(action){
    const r=dispatchApprenticeship(state,action);
    if(!r.accepted)throw Error(r.message);
    state=r.state;
  }
  for(const item of ITEMS)apply({type:'PACK_ITEM',itemId:item.id});
  apply({type:'START_VISIT',visitId:'visit.1'});
  if(number===1)return state;

  // The engine enforces the visit order, even in practice. Run the prerequisite
  // in this disposable sandbox only. Never export or save it as learner work.
  apply(choose('role.records','server'));
  apply(choose('infra.switch','switch4'));
  apply(choose('role.reception','desktop'));
  const {devices}=deriveApprenticeship(state);
  for(const d of devices){
    apply(hold('power'));apply(plug(d.id,d.id+'.power'));
  }
  const sw=devices.find(d=>d.roleId==='infra.switch');
  devices.filter(d=>d!==sw).forEach((d,i)=>{
    apply(hold('ethernet'));
    apply(plug(d.id,d.ports.find(p=>p.medium==='ethernet').id));
    apply(plug(sw.id,sw.ports[i].id));
  });
  apply(runTest('reception'));
  apply({type:'FINISH_VISIT'});
  apply({type:'START_VISIT',visitId:'visit.2'});
  if(number===2)return state;

  const second=deriveApprenticeship(state);
  const role=id=>second.devices.find(d=>d.roleId===id);
  const desk=role('role.reception'),tablet=role('role.nurse'),ap=role('infra.ap'),rack=role('infra.switch');
  apply(inspect(desk.id));
  apply({type:'NETWORK_ACTION',action:{type:'SET_STATIC_ADDRESS',deviceId:desk.id,
    address:second.network.base+'.25',mask:second.network.mask}});
  apply(runTest('reception'));
  apply(hold('power'));apply(plug(ap.id,ap.id+'.power'));
  apply(hold('ethernet'));apply(plug(ap.id,ap.ports.find(p=>p.medium==='ethernet').id));
  apply(plug(rack.id,rack.ports.find(p=>!p.cableId).id));
  apply(joinWifi(tablet.id,ap.id));
  for(const id of Object.keys(examRooms)){apply(moveAna(id));apply(runTest('nurse'));}
  apply({type:'FINISH_VISIT'});
  apply({type:'START_VISIT',visitId:'visit.3'});
  return state;
}

// A saved visit is a replay of accepted practice actions, never a trusted
// snapshot of checks, staff or completion. Visit 1 never accesses storage.
export const visitSlot='lanternline.3d-prototype.visit2.v1';
export const leadSlot='lanternline.3d-prototype.visit3.v1';
const localActions=['HOLD_CABLE','RELEASE_CABLE','PLUG','NETWORK_ACTION','INSPECT_DEVICE','RUN_TEST','ASK_MENTOR','RESTART_VISIT'];
export function startSession(number,storageFor=()=>globalThis.localStorage){
  let state=arrive(number),storage,raw,actions=[],warning='';
  const slot=number===3?leadSlot:visitSlot;
  if(number===2||number===3){
    try {
      storage=storageFor();
      raw=storage.getItem(slot);
      if(raw!==null){
        const saved=JSON.parse(raw);
        if(!Array.isArray(saved))throw Error('Invalid practice log');
        let restored=state;
        for(const a of saved){
          if(!localActions.includes(a?.type))throw Error('Unsupported action');
          const r=dispatchApprenticeship(restored,a);
          if(!r.accepted)throw Error(r.message);
          restored=r.state;
        }
        actions=saved;state=restored;
      }
    } catch {
      warning=storage&&raw!=null?'Could not read the saved visit. It is untouched. This session won’t save.':'Local saving is unavailable. Keep this tab open.';
      storage=null;
    }
  }
  return {
    get state(){return state;},get warning(){return warning;},
    send(action){
      const r=dispatchApprenticeship(state,action);
      if(!r.accepted)return r;
      state=r.state;
      // Written and oral responses stay in the current engine session.
      // Never copy a learner's words to the browser's practice log.
      if(storage&&localActions.includes(action.type)){
        try {
          if(storage.getItem(slot)!==raw){
            warning='Another tab changed this visit. Reload to use its save. This tab won’t save.';
            storage=null;
          }else{
            // Preserve attempt numbering so replay uses the same device IDs.
            if(action.type==='RESTART_VISIT')actions=actions.filter(a=>a.type==='RESTART_VISIT');
            actions.push(action);raw=JSON.stringify(actions);storage.setItem(slot,raw);
          }
        } catch {
          warning='This visit could not be saved. Keep this tab open.';storage=null;
        }
      }
      return r;
    }
  };
}
