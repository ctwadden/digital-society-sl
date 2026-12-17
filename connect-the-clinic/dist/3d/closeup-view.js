import {examRooms} from './actions.js';
// Presentation selectors only: all mutations still go through the engine.
export function dropActions(view,type,deviceId,socketId){return [...(view.pendingEnd&&view.held===type?[]:[{type:'HOLD_CABLE',cableType:type}]),{type:'PLUG',deviceId,socketId}];}
export function addressAction(view,deviceId,address,mask){return view.allowedActions.includes('SET_STATIC_ADDRESS')?{type:'NETWORK_ACTION',action:{type:'SET_STATIC_ADDRESS',deviceId,address,mask}}:null;}
export function routeText(view,rejection=''){
  if(rejection)return 'Settings not applied. '+rejection;
  const t=view.latestTest;
  if(!t)return 'Ready. Test bookings to trace the route.';
  if(t.stale)return 'Out of date: test again';
  const wireless=t.testId==='nurse';
  const path=t.pathIds.map(id=>view.devices.find(d=>d.id===id)?.label||
    (view.cables.some(c=>c.id===id)?'cable':
      view.devices.some(d=>d.ports.some(p=>p.id===id&&p.medium==='wifi'))?'Wi-Fi':id));
  if(wireless)path[0]='Tablet · room '+examRooms[t.locationId];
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
