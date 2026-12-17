import {createApprenticeship, dispatchApprenticeship, deriveApprenticeship, ITEMS} from '../apprentice/engine.js';
export const choose = (roleId,kind)=>({type:'NETWORK_ACTION',action:{type:'CHOOSE_DEVICE',roleId,kind}});
export const hold = cableType=>({type:'HOLD_CABLE',cableType});
export const plug = (deviceId,socketId)=>({type:'PLUG',deviceId,socketId});
export function arrive(){let state=createApprenticeship({trainingGate:false});for(const item of ITEMS){const r=dispatchApprenticeship(state,{type:'PACK_ITEM',itemId:item.id});if(!r.accepted)throw Error(r.message);state=r.state;}const r=dispatchApprenticeship(state,{type:'START_VISIT',visitId:'visit.1'});if(!r.accepted)throw Error(r.message);return r.state;}
export {dispatchApprenticeship,deriveApprenticeship};
// Shared by pointer drags and the flow check. Socket choice belongs to the player;
// all acceptance, mistakes, power, links and completion belong to the engine.
export function cableActions(type,from,to){return type==='power'?[hold(type),plug(to.deviceId,to.socketId)]:[hold(type),plug(from.deviceId,from.socketId),...(type==='ethernet'?[plug(to.deviceId,to.socketId)]:[])];}
