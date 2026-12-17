import {inspect,joinWifi,moveAna,runTest,examRooms} from './actions.js';
import {staffLines} from '../apprentice/mentor.js';
import {addressAction,dropActions,panelPorts,rackTypes,renderPortStatus,routeText,testerKeys,unplugAction} from './closeup-view.js';

function node(tag,text,cls) {
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function button(text,fn,key=text) {
  const b=node('button',text);
  b.type='button';b.onclick=fn;b.dataset.control=key;
  return b;
}

export function createCloseups({getView,getError=()=>'',networkCard,send,batch,room,host,reduced}) {
  const panel=node('section',undefined,'closeup');
  panel.hidden=true;panel.setAttribute('aria-label','Equipment close-up');host.append(panel);
  let active=null,mode='back',origin,originKey,timer,keys,lcd,marks,bubble,corner=false;
  let projected=new Map(),cleared=false,draft=null,testSource='reception';
  const route=()=>routeText(getView(),getError());
  const lab=()=>getView().visit.id==='visit.2';
  const controls=()=>[...panel.querySelectorAll('button,input,summary')];
  const device=()=>getView().devices.find(d=>d.id===active);

  function close() {
    if(!active)return;
    clearInterval(timer);panel.hidden=true;active=null;room()?.leaveCloseup();
    const source=origin?.isConnected&&!origin.closest?.('dialog') ? origin :
      [...document.querySelectorAll('[data-focus]')].find(b=>b.dataset.focus===originKey);
    if(source?.closest?.('details'))source.closest('details').open=true;
    source?.focus();
  }
  function open(id,next='back') {
    if(!active) {
      const trigger=document.activeElement;
      origin=trigger!==document.body && (trigger?.dataset?.focus||trigger?.dataset?.tool||trigger?.tagName==='CANVAS')?trigger:null;
      originKey=origin?.dataset?.focus||'closeup-'+id;
    }
    if(id==='tester')testSource=next==='nurse'?'nurse':'reception';
    active=id;mode=next;cleared=corner=false;keys=null;
    document.getElementById('card').close();room()?.closeup(id,next);
    panel.hidden=false;render();panel.querySelector('button').focus();
  }
  function tab(text,next) {
    const b=button(text,()=>{
      mode=next;room()?.closeup(active,mode);render();
    });
    b.setAttribute('aria-pressed',String(mode===next));return b;
  }
  function feedback(result) {
    if(!active||!bubble)return;
    bubble.hidden=result.accepted&&result.code!=='MISTAKE';
    if(!bubble.hidden)bubble.replaceChildren(node('strong','Mags'),node('span',result.message));
  }
  function select(type) {
    const v=getView();
    if(v.pendingEnd&&v.held===type)return;
    send({type:'HOLD_CABLE',cableType:type});
  }
  function drop(type,id,socket,key) {
    if(id!==active||!rackTypes.some(([t])=>t===type))return;
    batch(dropActions(getView(),type,id,socket),key);
  }
  function unplug(key) {
    const d=device(),p=d&&panelPorts(getView(),d).find(s=>s.key===key);
    const action=p&&unplugAction(d,p);
    if(action)send(action);
  }

  // Reuse text elements during animation. All four bounds come from the
  // projected hardware in the same camera frame as the canvas.
  function project(rects) {
    if(!active)return;
    marks.hidden=!rects.length;
    if(lcd)lcd.hidden=!rects.length;
    for(const r of rects) {
      let n=projected.get(r.key);
      if(!n) {
        if(r.kind==='screen')n=lcd;
        else if(r.kind==='unplug') {
          n=button('Unplug',()=>unplug(r.key.slice(7)),r.key);n.tabIndex=-1;
          n.setAttribute('aria-label','Unplug '+panelPorts(getView(),device()).find(p=>'unplug-'+p.key===r.key)?.label);
        }else{
          n=node('span',r.text);n.setAttribute('aria-hidden','true');
        }
        if(!n)continue;
        if(n!==lcd){n.className='face-mark '+r.kind;marks.append(n);}
        projected.set(r.key,n);
      }
      Object.assign(n.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
      if(n!==lcd)n.style.fontSize=Math.max(9,Math.min(14,r.height*.78,r.width/(r.text.length*.57)))+'px';
    }
  }

  function testerButton(index) {
    if(active!=='tester')return;
    clearInterval(timer);
    const v=getView(),latest=v.latestTest;
    if(index===0) {
      corner=cleared=false;
      const result=send(runTest(testSource));
      if(!result?.accepted)return;
      if(testSource==='nurse'&&getView().latestTest.pass&&!reduced()){
        corner=true;
        room()?.animateTest(getView().latestTest,false);
      }
      const text=route(),screen=lcd.querySelector('pre');
      if(!reduced()&&!corner){
        screen.textContent='';let i=0;
        timer=setInterval(()=>{
          screen.textContent=reduced()?text:text.slice(0,++i);
          if(screen.textContent===text)clearInterval(timer);
        },15);
      }
    } else if(index===1) {
      cleared=false;corner=!!latest&&!latest.stale&&!reduced();
      lcd.querySelector('pre').textContent=route();
      room()?.animateTest(corner?latest:null,reduced());
    } else {
      cleared=true;corner=false;room()?.animateTest(null,true);
      lcd.querySelector('pre').textContent=lab()?'Ready. Choose a test.':'Ready. Test bookings to trace the route.';
    }
    panel.classList.toggle('corner',corner);
    room()?.testerPress(index,corner);
  }

  function startTest(source){
    if(active!=='tester')open('tester',source);
    testSource=source;testerButton(0);
  }
  function tablet(d,v){
    const ap=v.devices.find(o=>o.roleId==='infra.ap'),here=examRooms[d.locationId];
    const line=staffLines(v).find(l=>l.person==='nurse');
    lcd.className='equipment-screen settings tablet';
    lcd.append(node('strong','Ana’s tablet · Exam room '+here),
      node('p','Ana · “'+line.text+'”'),node('h3','Wi-Fi settings'));
    const wifi=node('div',undefined,'wifi-choice');
    wifi.append(node('span',ap.label+' · '+(ap.powered?'power on':'power off')));
    if(d.wifiApId===ap.id)wifi.append(node('b','✓ Joined'));
    else wifi.append(button('Join',()=>send(joinWifi(d.id,ap.id)),'join'));
    lcd.append(wifi);
    for(const [id,label] of Object.entries(examRooms)){
      if(id!==d.locationId)lcd.append(button('Ana, go to room '+label,()=>{close();send(moveAna(id));},'go-'+label));
    }
    lcd.append(button('Test tablet in room '+here,()=>startTest('nurse'),'tablet-test'));
  }
  function monitor(d,v) {
    if(mode==='bookings') {
      const working=v.staff.reception==='working';
      lcd.className='equipment-screen bookings';
      lcd.append(node('span',working?'08:00 Prepare Room A · 08:15 Check equipment · 08:30 Team briefing':'Waiting for bookings service',working&&room()?'sr-only':'waiting'));
      return;
    }
    lcd.className='equipment-screen settings';
    lcd.append(node('strong','Network settings'),node('p','Connection · '+(d.ports.some(p=>p.medium==='ethernet'&&p.cableId)?'Ethernet':'not connected')));
    const form=node('form'),address=node('input'),mask=node('input');
    const locked=!v.allowedActions.includes('SET_STATIC_ADDRESS');
    address.value=draft?.address??d.address??'';mask.value=draft?.mask??d.mask??'';address.disabled=mask.disabled=locked;
    for(const [text,input] of [['Address',address],['Mask',mask]]) {
      const label=node('label',text);input.dataset.control=text;label.append(input);form.append(label);
    }
    const pending=node('small','Not applied yet');pending.hidden=!draft;
    form.oninput=()=>{draft={address:address.value,mask:mask.value};pending.hidden=false;};
    if(!locked)form.append(pending);
    if(locked)form.append(node('p',"🔒 You'll change addresses with Mags in Visit 2."));
    const save=node('button','Apply settings');save.disabled=locked;save.dataset.control='apply';form.append(save);
    form.onsubmit=e=>{
      e.preventDefault();
      const action=addressAction(getView(),d.id,address.value.trim(),mask.value.trim());
      if(!action)return;
      const values={address:address.value,mask:mask.value};
      draft=null;
      const result=send(action);
      if(!result.accepted){draft=values;render();}
      const status=node('p',result.message,'apply-result');
      status.setAttribute('role','status');lcd.append(status);
    };
    lcd.append(form,button('Run inspection',()=>send(inspect(d.id))));
    if(!locked)lcd.append(button('Network card',networkCard),button('Test bookings',()=>startTest('reception')));
    const inspection=v.inspections.find(i=>i.deviceId===d.id);
    if(inspection){
      const s=inspection.snapshot;
      lcd.append(node('p',[
        inspection.stale?'Out of date inspection':'Last inspection',s.label,s.powered?'power on':'power off',
        s.address,s.mask,...s.ports.map(p=>p.label+(p.cableId?' connected':' empty'))
      ].join(' · '),'snapshot'));
    }
  }
  function keyboardPorts(v,d) {
    const choice=node('div',undefined,'keyboard-plugs');
    for(const [type,label] of rackTypes) {
      const b=button(label,()=>select(type),'pick-'+type);
      b.setAttribute('aria-pressed',String(v.held===type));choice.append(b);
    }
    keys.append(choice);
    for(const p of panelPorts(v,d)) {
      const row=node('div',undefined,'socket-row');
      const b=button(p.label+' · Plug selected cable into this port',
        ()=>send({type:'PLUG',deviceId:d.id,socketId:p.id},p.key),'plug-'+p.key);
      row.append(b);
      if(p.occupied)row.append(button('Unplug '+p.label,()=>unplug(p.key),'remove-'+p.key));
      keys.append(row);
    }
  }
  function render() {
    if(!active)return;
    const v=getView(),d=device(),tester=active==='tester';
    if(!tester&&!d){close();return;}
    const focus=document.activeElement?.dataset?.control,expanded=keys?.open,scroll=keys?.scrollTop||0;
    const strip=node('div',undefined,'bench-strip'),identity=node('div',undefined,'equipment-title');
    const sw=d?.kind.startsWith('switch'),isTablet=mode==='tablet',screen=mode==='settings'||mode==='bookings'||isTablet;
    clearInterval(timer);projected=new Map();
    marks=node('div',undefined,'face-marks');lcd=null;
    bubble=node('div',undefined,'mags-bubble');bubble.hidden=true;bubble.setAttribute('role','status');
    panel.className='closeup'+(tester?' tester':'')+(corner?' corner':'')+(room()?'':' fallback');
    identity.append(button('◀ Back to room',close,'back'),node('h2',tester?'Service tester':d.label));
    if(tester)identity.append(node('small',lab()?
      (testSource==='nurse'?'Testing Ana’s tablet · Room '+examRooms[v.staff.nurse.locationId]:'Testing the desk computer'):
      'Tests run from the desk computer.'));
    strip.append(identity);
    keys=node('details',undefined,'keyboard-controls');keys.open=!!expanded||!room();
    const summary=node('summary','Keyboard controls');summary.dataset.control='keyboard';keys.append(summary);
    if(tester||screen) {
      lcd=node('div',undefined,'equipment-screen tester-lcd');lcd.hidden=!!room();
      if(tester) {
        const text=node('pre',cleared&&!v.latestTest?.stale?(lab()?'Ready. Choose a test.':'Ready. Test bookings to trace the route.'):route());
        text.setAttribute('role','status');lcd.append(text);
        if(lab()){
          const choices=node('div',undefined,'equipment-tabs');
          choices.append(button('Test bookings',()=>startTest('reception'),'desk-test'),
            button('Test tablet · Room '+examRooms[v.staff.nurse.locationId],()=>startTest('nurse'),'tablet-test'));
          strip.append(choices);
        }
        testerKeys.forEach((name,i)=>keys.append(button(i===0&&lab()?'Repeat selected test':name,()=>testerButton(i))));
      } else if(isTablet)tablet(d,v);else monitor(d,v);
    }
    if(!tester&&!isTablet) {
      if(d.roleId==='role.reception') {
        const tabs=node('div',undefined,'equipment-tabs');
        tabs.append(tab('Back panel','back'),tab('Screen','bookings'),tab('Settings','settings'));strip.append(tabs);
      }
      if(sw) {
        const status=node('div',undefined,'port-status');status.setAttribute('aria-label','Switch front · port status');
        renderPortStatus(v,d).forEach((p,i)=>status.append(node('span',v.pendingEnd?.portId===p.id?
          'Port '+(i+1)+' · first end':p.text.replace(/^Ethernet /,'Port '))));
        strip.append(status);
      }
      const held=node('div',undefined,'cable-state');
      held.append(node('span',v.pendingEnd?'One end in · choose a free port':v.held?
        rackTypes.find(([type])=>v.held===type)?.[1]+' in hand':'Drag a plug or click it, then a port.'));
      if(v.pendingEnd&&!sw) {
        const target=v.devices.find(o=>o.kind.startsWith('switch'));
        if(target)held.append(button('Go to the switch',()=>open(target.id),'switch'));
      }
      if(v.held)held.append(button('Put back',()=>send({type:'RELEASE_CABLE'})));
      strip.append(held);keyboardPorts(v,d);
    }
    if(!isTablet)strip.append(keys);
    else strip.append(node('span','Use Wi-Fi settings to connect, then test the workspace.'));
    panel.replaceChildren(strip,marks,...(lcd?[lcd]:[]),bubble);
    keys.scrollTop=scroll;
    if(focus)(controls().find(n=>n.dataset.control===focus)||summary).focus();
  }
  panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.stopPropagation();close();return;}
    if(e.key!=='Tab')return;
    const list=controls().filter(b=>!b.disabled&&b.tabIndex!==-1&&
      (!b.closest?.('details')||b.tagName==='SUMMARY'||keys.open)&&!b.closest?.('[hidden]'));
    if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list.at(-1).focus();}
    else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus();}
  });
  return {open,close,resetDraft(){draft=null;},render,project,feedback,select,drop,testerButton,isOpen:()=>!!active};
}
