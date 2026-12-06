/**
 * Lantern Line learning modules: short teaching cards before a station's practice.
 * Module 1 (Cable wall): four idea cards, each with one check, then a prediction in the bench drill
 * and a three-question exit check. The engine marks answers from this data; the screen only shows it.
 * Course reference: IB DS 3.4 Networks and the internet. Finer outcome codes: ALIGNMENT PENDING.
 */

const q=(id,text,options)=>Object.freeze({id,text,options:Object.freeze(options.map(([oid,label,correct,feedback])=>Object.freeze({id:oid,label,correct,feedback})))});

export const MODULE_CABLES=Object.freeze({
  id:'module.cables',
  stationId:'station.cables',
  title:'Module 1 · Cables and connections',
  ican:'I can pick the right cable for a job, and explain why a power light doesn’t prove the network works.',
  cards:Object.freeze([
    Object.freeze({id:'cables.jobs',title:'Every cable has one job',picture:'cables',
      body:'Ethernet carries network data. A power cord runs the device. HDMI sends a picture to a screen. USB connects things like keyboards and drives.',
      analogy:'Like the pipes in a house: the water pipe and the gas pipe can look alike, but you can’t swap them.',
      check:q('check.cables.jobs','Theo’s screen is blank, but the computer is on. Which cable sends the picture to the screen?',[
        ['ethernet','Ethernet',false,'Ethernet carries network data, not the picture.'],
        ['usb','USB',false,'USB connects keyboards and drives. The picture goes over HDMI.'],
        ['hdmi','HDMI',true,'Right. HDMI carries the picture. It carries no network data.'],
        ['power','Power cord',false,'The computer is already on. Power isn’t the picture.']])}),
    Object.freeze({id:'cables.plugs',title:'Plugs that look alike',picture:'plugs',
      body:'A phone cord (RJ11) is narrower than an Ethernet cable (RJ45). It might slip into an Ethernet socket, but it can’t carry network data.',
      analogy:'Like a key that slides into a lock but won’t turn it.',
      check:q('check.cables.plugs','Why won’t a phone cord make a network link to the switch?',[
        ['short','It’s too short.',false,'Length isn’t the problem. It’s the wrong kind of plug and cable.'],
        ['rj11','It’s an RJ11 phone plug, not an RJ45 Ethernet plug.',true,'Yes. It’s the wrong connector for a network link, even if it fits loosely.'],
        ['colour','It’s the wrong colour.',false,'Colour doesn’t matter. The connector and the cable’s job do.']])}),
    Object.freeze({id:'cables.route',title:'Follow the route',picture:'route-gap',
      body:'A booking request travels: desk computer → Ethernet → switch → Ethernet → service host. The switch joins the devices on one network. Every link has to be there.',
      analogy:'Like a relay race: if one runner is missing, the baton never arrives.',
      check:q('check.cables.route','The desk computer is cabled to the switch, but the service host isn’t. Will bookings load at the desk?',[
        ['yes','Yes: the desk is cabled, so it works.',false,'Half the route isn’t enough. The request has to reach the host and come back.'],
        ['no','No: the request reaches the switch and can’t get any further.',true,'Right. The route has a gap between the switch and the host.']])}),
    Object.freeze({id:'cables.proof',title:'A light isn’t proof',picture:'light',
      body:'A power light only means the device has power. A cable could still be missing, or plugged into the wrong place. Only a test shows whether the service works, and a test goes out of date as soon as you change something.',
      analogy:'A car’s headlights can be on while the engine won’t start.',
      check:q('check.cables.proof','The switch’s power light is on. What does that prove?',[
        ['bookings','That bookings will load at the desk.',false,'A light can’t tell you about the cables or the host. Test it.'],
        ['cables','That every cable is plugged in.',false,'The light is about power only.'],
        ['power-only','Only that the switch has power.',true,'Exactly. To know bookings work, run a test.']])})
  ]),
  prediction:Object.freeze({
    text:'Before you test: will the bench computer reach the service host?',
    choices:Object.freeze([['yes','Yes, it will work'],['no','No, it won’t work']]),
    reasons:Object.freeze([
      ['reason.light','Something has no power light.'],
      ['reason.cable','A cable looks like it’s missing.'],
      ['reason.looks-fine','Everything looks plugged in.'],
      ['reason.unsure','I can’t tell without testing.']])
  }),
  exit:Object.freeze([
    q('exit.cables.wall','A library computer has power. Its Ethernet cable goes into a wall socket, but nothing is connected to that socket in the network cupboard. What will a test show?',[
      ['works','It works, because the computer has power and a cable.',false,'Power plus half a cable isn’t a route. The other end must reach a switch.'],
      ['stops','The request stops at the wall socket: no reply.',true,'Right. The route has a gap behind the wall.'],
      ['blank','The screen goes blank.',false,'The screen uses HDMI. The network test would fail, but the picture stays.']]),
    q('exit.cables.next','You fixed the switch’s power, but the desk test still fails. What should you do next?',[
      ['undo','Turn the switch off again: the power wasn’t the problem.',false,'The power was a real problem. There can be more than one fault.'],
      ['replace','Replace the desk computer.',false,'Find out where the request stops first. Don’t replace things you haven’t tested.'],
      ['retest','Test again and see where the request stops now.',true,'Yes. One fix at a time, then test. The test shows you the next problem.']]),
    q('exit.cables.proof','Which of these proves the booking service works?',[
      ['test','A passing test, run after your last change.',true,'Right. A current test is proof.'],
      ['lights','All the lights are green.',false,'Lights show power and activity, not that the service works.'],
      ['old-test','A test that passed before you moved a cable.',false,'That test is out of date. Something changed. Test again.']])
  ])
});

export const MODULES=Object.freeze([MODULE_CABLES]);
export const MODULE_QUESTIONS=Object.freeze(Object.fromEntries(MODULES.flatMap(m=>[...m.cards.map(c=>c.check),...m.exit].map(x=>[x.id,{...x,moduleId:m.id,exit:m.exit.includes(x)}]))));
