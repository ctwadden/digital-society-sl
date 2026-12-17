import {examRooms} from './actions.js';
// Presentation selectors only: all mutations still go through the engine.
export function dropActions(view,type,deviceId,socketId){return [...(view.pendingEnd&&view.held===type?[]:[{type:'HOLD_CABLE',cableType:type}]),{type:'PLUG',deviceId,socketId}];}
export function addressAction(view,deviceId,address,mask){return view.allowedActions.includes('SET_STATIC_ADDRESS')?{type:'NETWORK_ACTION',action:{type:'SET_STATIC_ADDRESS',deviceId,address,mask}}:null;}
// The six exposed observations share one RUN_TEST('access') event. These
// labels choose the readout, never a locally calculated permission.
export const accessLabels={
  reception:'Reception opens bookings',nurse:'Ana opens workspace',
  'nurse-bookings':'Ana tries bookings','access-reception':'Reception tries workspace',
  'access-outsider-bookings':'Outsider tries bookings','access-outsider-workspace':'Outsider tries workspace'
};
export function accessResult(t){
  const result=t.code==='ACCESS_DENIED'?'Blocked':t.code==='SERVICE_AVAILABLE'?'Opened':'No reply';
  return t.stale?'Out of date':(t.pass?'Pass':'Fail')+' · '+result;
}
export function noteReady(v){
  return ['fault.repaired','access.tested'].every(id=>v.checks.some(c=>c.id===id&&c.met));
}
export function looseUplink(v){
  if(v.visit.id!=='visit.3'||!v.fault.uplinkMissing)return null;
  const ap=v.devices.find(d=>d.roleId==='infra.ap');
  const port=ap.ports.find(p=>p.medium==='ethernet');
  return !port.cableId&&v.pendingEnd?.portId!==port.id?{deviceId:ap.id,socketId:port.id}:null;
}
export function uplinkStatus(v){
  return v.fault.uplinkMissing?'No Ethernet uplink to the switch.':'Ethernet uplink connected to the switch.';
}
// The engine returns no completed path for PORT_DISCONNECTED. Only show
// the confirmed association up to the AP. Never change the recorded test.
export function displayPath(v,t){
  if(t.pathIds.length||t.stale||v.visit.id!=='visit.3'||t.code!=='PORT_DISCONNECTED'||!v.fault.uplinkMissing)return t.pathIds;
  const source=v.devices.find(d=>d.id===t.sourceDeviceId);
  const radio=source?.ports.find(p=>p.medium==='wifi');
  return radio&&source.wifiApId?[source.id,radio.id,source.wifiApId]:t.pathIds;
}
export function routeText(view,rejection='',t=view.latestTest){
  if(rejection)return 'Settings not applied. '+rejection;
  if(!t)return view.visit.id==='visit.3'?'Ready. Choose a test.':'Ready. Test bookings to trace the route.';
  if(t.stale)return 'Out of date: test again';
  const wireless=t.testId==='nurse'||t.testId==='nurse-bookings';
  const path=displayPath(view,t).map(id=>view.devices.find(d=>d.id===id)?.label||
    (view.cables.some(c=>c.id===id)?'cable':
      view.devices.some(d=>d.ports.some(p=>p.id===id&&p.medium==='wifi'))?'Wi-Fi':id));
  if(wireless)path[0]='Tablet · room '+examRooms[t.locationId];
  if(view.visit.id==='visit.3'&&view.lastRun.length>1)
    return accessLabels[t.testId]+'\n'+accessResult(t)+'\n'+t.message+'\n'+path.join(' → ');
  return [...path,t.pass?(wireless?'✓ Workspace open':'✓ Bookings answered'):`✕ stopped here: ${t.message}`].join('\n→ ');
}
export function renderPortStatus(view,device){return device.ports.map(p=>{const c=view.cables.find(c=>c.id===p.cableId),peer=c&&view.devices.find(d=>d.id===(c.fromDeviceId===device.id?c.toDeviceId:c.fromDeviceId));return {id:p.id,text:`${p.label}: ${peer?peer.label+' ('+(device.powered&&peer.powered?'link up':'link down')+')':'empty'}`};});}

// The engine uses one practice socket ID for both USB openings. The key is
// only a drawing/focus address, never a second engine port.
export const rackTypes = [
  ['ethernet','Ethernet'], ['power','Power'], ['hdmi','HDMI'],
  ['usb','USB-A'], ['phone','Telephone']
];
export const testerKeys = ['Test bookings','Route','Clear'];

export function panelPorts(view, d) {
  const sw = d.kind.startsWith('switch');
  const sockets = d.ports.filter(p => p.medium === 'ethernet').map((p, i) => {
    const cable = view.cables.find(c => c.id === p.cableId);
    const peer = cable && view.devices.find(other =>
      other.id === (cable.fromDeviceId === d.id ? cable.toDeviceId : cable.fromDeviceId));
    const pending = view.pendingEnd?.portId === p.id;
    return {...p, key:p.id, legend:sw ? String(i+1) : d.kind==='access-point'?'Uplink':'Ethernet', pending,
      occupied:!!cable || pending, link:d.powered && cable ? peer?.powered ? 'up' : 'down' : 'off'};
  });
  function socket(medium, label, legend, suffix='') {
    const id = d.id+'.'+medium;
    sockets.push({id, key:id+suffix, medium, label, legend, occupied:medium==='power' && d.powered});
  }
  socket('power','IEC power inlet','Power');
  if (!sw && d.kind!=='access-point') {
    socket('usb','USB-A 1','USB 1','-1');
    socket('usb','USB-A 2','USB 2','-2');
    if (d.roleId==='role.reception') {
      socket('hdmi','HDMI','HDMI');
      socket('audio','3.5 mm audio jack','Audio');
    }
  }
  return sockets;
}

export function unplugAction(d, p) {
  if (p.pending) return {type:'RELEASE_CABLE'};
  if (p.cableId) return {type:'NETWORK_ACTION', action:{type:'DISCONNECT_CABLE', cableId:p.cableId}};
  if (p.medium==='power' && d.powered) return {type:'NETWORK_ACTION', action:{type:'POWER_DEVICE',deviceId:d.id,on:false}};
}
