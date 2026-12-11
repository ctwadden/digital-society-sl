/**
 * Lantern Line learning modules: short teaching cards before a station's practice.
 * Module 1 (Cable wall): four idea cards, each with one check, then a prediction in the bench drill
 * and a three-question exit check. The engine marks answers from this data; the screen only shows it.
 * Module 2 (Device locker): three cards and a three-question exit check (no prediction).
 * Module 4 (Network rack, part 2): four cards on addresses and masks, a prediction before the rack drill's first test, and an exit check.
 * Each module may name its student check-in Form (form); the game only links to it and never sends anything.
 * Course references: IB DS 3.4 (Modules 1, 3 and 4), IB DS 3.3 (Module 2). Finer outcome codes: ALIGNMENT PENDING.
 */

const q=(id,text,options)=>Object.freeze({id,text,options:Object.freeze(options.map(([oid,label,correct,feedback])=>Object.freeze({id:oid,label,correct,feedback})))});

export const MODULE_CABLES=Object.freeze({
  id:'module.cables',
  stationId:'station.cables',
  drillId:'drill.cables.bench',
  number:1,
  title:'Module 1 · Cables and connections',
  form:'https://docs.google.com/forms/d/1ICr0vzwvfnS2E10Mw0X3zt64KO8FLEsjNXxwn8h8s1M/viewform',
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

export const MODULE_DEVICES=Object.freeze({
  id:'module.devices',
  stationId:'station.devices',
  drillId:'drill.devices.bench',
  number:2,
  title:'Module 2 · The right computer for the job',
  form:'https://docs.google.com/forms/d/14TD-z5ywUhWgvBnAbDeqIRAgzjLXdxB8PQ-G7txNJRA/viewform',
  ican:'I can choose a computer for a job and explain one trade-off against another choice.',
  cards:Object.freeze([
    Object.freeze({id:'devices.built',title:'Built for the job',picture:'devices',
      body:'A desktop stays at one desk and has a big screen and keyboard. A laptop folds up and travels. A tablet is light and works in your hand. A server sits in a closet and stays on all day so other computers can use it.',
      analogy:'A delivery van and a bike both carry things. Each one suits a different job.',
      check:q('check.devices.built','A PE teacher takes attendance on the field, walking between groups. Which suits that job?',[
        ['desktop','A desktop',false,'A desktop needs a desk and a power socket. It can’t walk around the field.'],
        ['tablet','A tablet',true,'Right. It’s light, works in one hand, and goes wherever the teacher goes.'],
        ['server','A server',false,'A server stays in a closet and serves other computers. Nobody carries it.']])}),
    Object.freeze({id:'devices.server',title:'A server is a role',picture:'server-role',
      body:'A server provides a service, like bookings or shared files, to other computers. Nobody sits at it. If it stops, every computer that uses its service stops working too, even though they still have power and cables.',
      analogy:'Like the school office: everyone goes there for the same records. If the office is locked, nobody gets their records.',
      check:q('check.devices.server','The clinic’s service host is switched off. Who is affected?',[
        ['host-only','Only the service host.',false,'The host’s job is to serve others. When it stops, they can’t get bookings.'],
        ['nobody','Nobody, because the desk computers still have power.',false,'Power isn’t the service. The desks have power but nothing to ask for bookings.'],
        ['everyone','Every computer that uses its bookings service.',true,'Yes. One server, many users: that’s why it must stay on and be built for it.']])}),
    Object.freeze({id:'devices.tradeoff',title:'Every choice costs something',picture:'tradeoff',
      body:'There is no best computer, only the best one for a job. A tablet moves with you but is slow to type on and has a small screen. A desktop is cheap and powerful for its price, but it stays put. Choosing one means giving something up.',
      analogy:'Trading a big backpack for a small one: easier to carry, but it holds less.',
      check:q('check.devices.tradeoff','Which is a real trade-off of giving a nurse a tablet instead of a desktop?',[
        ['always-better','There’s no trade-off: a tablet is better at everything.',false,'Every choice gives something up. What is harder on a tablet?'],
        ['typing','It’s easier to carry, but slower to type long notes on.',true,'Right. She gains moving between rooms and gives up fast typing and a big screen.'],
        ['no-network','It can’t connect to any network.',false,'Tablets join the network over Wi-Fi. The trade-off is about size and typing.']])})
  ]),
  exit:Object.freeze([
    q('exit.devices.hospital','A hospital’s patient-records system must be reachable from every ward, day and night. What should run it?',[
      ['laptop','A laptop at the nurses’ station.',false,'A laptop can be closed, unplugged or carried away. Every ward depends on this.'],
      ['tablet','A tablet that the head nurse carries.',false,'If she goes home, the records go too. The service needs a computer that stays put and stays on.'],
      ['server','A server in the equipment room.',true,'Right. It stays on all day and night and serves every ward.']]),
    q('exit.devices.weekend','The school’s file server is switched off for the weekend. A teacher at home can open her laptop and browse the web, but she can’t open the shared files. Why?',[
      ['server','The shared files live on the server, and it’s off.',true,'Yes. Her laptop is fine. The service it needs is off.'],
      ['laptop','Her laptop is broken.',false,'It browses the web, so it works. The files are on a different computer.'],
      ['wifi','Her Wi-Fi is too slow.',false,'Slow Wi-Fi would still open the files, slowly. The service itself is switched off.']]),
    q('exit.devices.office','A school office worker sits at one desk all day and types a lot. Which choice fits, and what is given up?',[
      ['tablet','A tablet: it’s the newest, so nothing is given up.',false,'New isn’t the same as suitable. Typing all day on a tablet is hard.'],
      ['server','A server: it’s the most powerful.',false,'A server serves other computers. It isn’t built to be someone’s desk computer.'],
      ['desktop','A desktop: big screen and keyboard at a lower cost, but it can’t move.',true,'Right. The job never moves, so giving up mobility costs nothing here.']])
  ])
});

/** Module 3 (Network rack, part 1): hubs, switches, access points and routers. Practice is the Lab 2 bench
 *  (LAB_TASKS below), a small deterministic model the engine marks: who receives a message, and which device does which job. */
export const MODULE_NETWORK_DEVICES=Object.freeze({
  id:'module.netdevices',
  stationId:'station.addressing',
  practice:'lab',
  number:3,
  title:'Module 3 · Switches, hubs, access points and routers',
  form:'https://forms.gle/1UcrXcSKegTzdYYG9',
  ican:'I can explain what a hub, switch, access point and router each do, and why schools replaced hubs with switches.',
  cards:Object.freeze([
    Object.freeze({id:'net.hub',title:'The hub shouts',picture:'hub',
      body:'A hub copies every message out of every port. Every computer receives everything, and has to ignore what isn’t for it. On a busy lab network, all those copies slow everyone down, and anyone can read what wasn’t meant for them.',
      analogy:'A teacher reading every student’s private note aloud to the whole class.',
      check:q('check.net.hub','30 lab computers share one hub. One computer downloads a big file. What happens to the other 29?',[
        ['nothing','Nothing: the file only goes to the computer that asked.',false,'That’s what a switch does. A hub copies it out of every port.'],
        ['copies','They all receive copies of it, so the whole lab slows down.',true,'Right. A hub sends every message to everyone.'],
        ['off','They switch off to save power.',false,'Computers don’t switch off. They’re flooded with copies they don’t need.']])}),
    Object.freeze({id:'net.switch',title:'The switch delivers',picture:'switch',
      body:'A switch learns which device is on which port, using each device’s MAC address (a hardware ID built into its network card). Then it sends each message only to the port where it’s going.',
      analogy:'A mail sorter putting each letter in the right mailbox, not photocopying it for everyone.',
      check:q('check.net.switch','Why is a switch more private than a hub?',[
        ['faster-cable','It uses faster cables.',false,'The cables can be the same. The difference is where the switch sends each message.'],
        ['password','It asks for a password.',false,'A switch doesn’t check passwords. It sends each message only to the port it’s for.'],
        ['only-dest','It sends each message only to the device it’s for.',true,'Yes. Other computers never receive the copy, so they can’t read it.']])}),
    Object.freeze({id:'net.ap',title:'The access point is the Wi-Fi door',picture:'ap',
      body:'An access point connects Wi-Fi devices, like tablets and phones, to the wired network. It needs power, and a cable (its uplink) to the switch. Without the uplink, Wi-Fi devices can join it but can’t reach anything else.',
      analogy:'A bridge from an island to the mainland: no bridge, no way across.',
      check:q('check.net.ap','The access point has power, but no uplink cable to the switch. Can a tablet on its Wi-Fi reach the server?',[
        ['yes','Yes: the Wi-Fi light is on.',false,'A light shows power. With no uplink, nothing leaves the access point.'],
        ['no','No: the access point has no way through to the switch.',true,'Right. The tablet can join the Wi-Fi, but the route stops at the access point.']])}),
    Object.freeze({id:'net.router',title:'The router joins networks',picture:'router',
      body:'A switch connects devices on one network, like every computer in the school. A router moves data between different networks: for example, from the school’s network out to the internet, and back.',
      analogy:'The switch is the hallway inside the school. The router is the front door onto the street.',
      check:q('check.net.router','The library computers can print and open shared files, but no websites load. Which device should you check first?',[
        ['switch','The switch: it joins the library computers.',false,'Printing works, so the switch is doing its job inside the school.'],
        ['printer','The printer.',false,'Printing works fine. The problem is reaching outside the school.'],
        ['router','The router, or its internet connection.',true,'Right. Inside the school works; getting out to the internet doesn’t. That’s the router’s job.']])})
  ]),
  exit:Object.freeze([
    q('exit.net.lab','Lab 2 slows to a crawl whenever one student downloads a big file. You find an old hub in the cupboard. What should you change?',[
      ['wifi','Add more Wi-Fi.',false,'The lab is wired. The hub is copying every download to every computer.'],
      ['switch','Replace the hub with a switch.',true,'Right. The switch sends each download only to the computer that asked for it.'],
      ['addresses','Change every computer’s address.',false,'The addresses are fine. The problem is the hub copying everything everywhere.']]),
    q('exit.net.hospital','Nurses’ tablets join the hospital ward’s Wi-Fi, but can’t open patient records. The access point’s lights are on. What is the most likely problem?',[
      ['uplink','The access point’s uplink cable to the switch is missing or broken.',true,'Yes. Lights mean power. The route stops at the access point.'],
      ['router','The router to the internet is down.',false,'Patient records are inside the hospital network. They don’t go through the router to the internet.'],
      ['tablets','The tablets need new screens.',false,'The screens work. The tablets can’t reach the records server.']]),
    q('exit.net.which','Which device moves data between the school’s network and the internet?',[
      ['switch','A switch',false,'A switch joins devices on one network.'],
      ['ap','An access point',false,'An access point lets Wi-Fi devices onto the wired network.'],
      ['router','A router',true,'Right. A router joins different networks together.'],
      ['hub','A hub',false,'A hub copies messages to every port on one network.']])
  ])
});

export const MODULE_ADDRESSES=Object.freeze({
  id:'module.addresses',
  stationId:'station.addressing',
  drillId:'drill.addressing.bench',
  number:4,
  title:'Module 4 · Addresses and masks',
  form:null,
  ican:'I can give a device a valid, unused address on the right network, and explain why a wrong one fails.',
  cards:Object.freeze([
    Object.freeze({id:'addr.own',title:'Every device needs its own address',picture:'addr-houses',
      body:'Data finds a device by its IP address: four numbers, like 172.20.8.25. Each device on a network needs its own. If two devices share one address, replies go to the wrong one, or get lost.',
      analogy:'A house number, so the mail reaches the right door. Two houses with the same number, and the mail carrier can’t tell them apart.',
      check:q('check.addr.own','Two lab computers both get 172.20.8.25. What goes wrong?',[
        ['share','They take turns using it.',false,'Addresses can’t be shared. The network can’t tell which computer a reply is for.'],
        ['faster','Both computers run faster.',false,'Sharing an address doesn’t change speed. It confuses where replies go.'],
        ['clash','Replies go to the wrong one.',true,'Right. That’s an address conflict, and both can fail. Each device needs its own.'],
        ['off','One of them switches off.',false,'Neither switches off. Replies just can’t find the right computer.']])}),
    Object.freeze({id:'addr.street',title:'Street and house number',picture:'addr-street',
      body:'The mask splits an address in two: the network (the street) and the device (the house number). With mask 255.255.255.0, the first three numbers are the street and the last one is the house. Devices on the same street talk through the switch. Another street needs a router.',
      analogy:'Same street: you walk the letter to the door. Different street: it has to go through the post office first. The router is the post office.',
      check:q('check.addr.street','Mask 255.255.255.0. Is 172.20.8.40 on the same street as 172.20.9.40?',[
        ['different','No: the streets differ.',true,'Right. With this mask the first three numbers are the street, and they don’t match.'],
        ['same','Yes: both end in .40.',false,'The house numbers match, but look at the third number: 8 and 9. Different streets.'],
        ['mask','Yes: they use the same mask.',false,'Same mask, but the streets it marks out (172.20.8 and 172.20.9) are different.']])}),
    Object.freeze({id:'addr.taken',title:'Two numbers are never a device',picture:'addr-reserved',
      body:'On the street 172.20.8, the address ending .0 is the name of the network itself, and .255 is the broadcast: a message to every device on the street at once. Neither one can belong to a single device. Devices use .1 to .254, minus any already taken.',
      analogy:'.0 is the street sign, not a house. .255 is a megaphone that talks to every house at once.',
      check:q('check.addr.taken','Mask 255.255.255.0. Can a computer use 172.20.8.255?',[
        ['biggest','Yes: it’s the biggest number.',false,'.255 is the broadcast. A message sent there goes to every device on the street.'],
        ['server','Only if it’s a server.',false,'No device can use .255, not even a server. It’s the broadcast.'],
        ['printer','Yes, but only for a printer.',false,'A printer is a device too. .255 is the broadcast for the whole street.'],
        ['broadcast','No: .255 is the broadcast.',true,'Right. It reaches every device on the street. Pick from .1 to .254, and skip any number that’s taken.']])}),
    Object.freeze({id:'addr.path',title:'An address can’t fix a cable',picture:'addr-path',
      body:'An address only helps if the path is there: power, cables and the switch. If the route stops at an unplugged cable, no address will get the data through. Check the path first, then the address.',
      analogy:'The right house number won’t help if the road to the house is washed out.',
      check:q('check.addr.path','Ana’s tablet has a correct address, but the access point’s uplink cable is unplugged. Will changing her address help?',[
        ['no','No: plug in the uplink first.',true,'Right. The route stops at the access point. Her address was never the problem.'],
        ['yes','Yes: a new address finds a new route.',false,'An address can’t make a route that isn’t there. The uplink cable is the gap.'],
        ['mask','Yes, if her mask changes too.',false,'No setting can carry data across an unplugged cable. Fix the path first.']])})
  ]),
  prediction:Object.freeze({
    text:'Before you test: will the rack computer reach the service host?',
    choices:Object.freeze([['yes','Yes, it will work'],['no','No, it won’t work']]),
    reasons:Object.freeze([
      ['reason.cabled','Its cable and power look fine.'],
      ['reason.moved','It was set up for a different office.'],
      ['reason.street','Its address might be on another street.'],
      ['reason.unsure','I can’t tell without testing.']])
  }),
  exit:Object.freeze([
    q('exit.addr.pick','A laptop arrives from head office with 192.168.0.25. The school network is 10.12.1.0, mask 255.255.255.0, and the server is 10.12.1.10. Which address should the laptop get?',[
      ['server','10.12.1.10',false,'That’s the server’s address. Two devices can’t share one.'],
      ['sign','10.12.1.0',false,'.0 is the network’s own name, the street sign. No device can use it.'],
      ['free','10.12.1.60',true,'Right: the school’s street, and a house number nobody else uses.'],
      ['old','192.168.0.26',false,'That’s still head office’s street. It needs the school’s street, 10.12.1.']]),
    q('exit.addr.streets','Two Lab 2 computers are on the same switch: 10.12.1.40 and 10.12.2.40, mask 255.255.255.0. Can they talk directly?',[
      ['switch','Yes: they share a switch.',false,'Same switch, different streets: 10.12.1 and 10.12.2. A computer only talks directly to its own street.'],
      ['house','Yes: both end in .40.',false,'Matching house numbers don’t matter. The streets are different.'],
      ['router','No: they need a router.',true,'Right. Their streets (10.12.1 and 10.12.2) differ, so a router has to join them.']]),
    q('exit.addr.mask','A tablet has the right street and a free house number, but its mask is 255.255.0.0. The network card says 255.255.255.0. What should you do?',[
      ['match','Set 255.255.255.0, then test.',true,'Right. The mask has to match the network, and a fresh test proves it.'],
      ['leave','Leave it: the bench test passed.',false,'A wrong mask can pass on a small bench and fail later. Match the card.'],
      ['broadcast','Change its address to .255.',false,'.255 is the broadcast. No device can use it.']])
  ])
});

/** Lab 2 bench (Module 3 practice): four lab computers and a printer on one central box, which starts as an old hub.
 *  Who receives a message is computed by labReceivers, the same rule the cards teach. */
export const LAB_DEVICES=Object.freeze([['pc1','PC 1'],['pc2','PC 2'],['pc3','PC 3'],['pc4','PC 4'],['printer','Printer']]);
export function labReceivers(box,from,to){return box==='hub'?LAB_DEVICES.map(([id])=>id).filter(id=>id!==from):[to];}
export const LAB_TASKS=Object.freeze([
  Object.freeze({id:'lab.hub',short:'Through the hub, PC 1’s file reached:',kind:'receivers',box:'hub',from:'pc1',to:'pc3',text:'The centre box is the old hub. PC 1 sends a file to PC 3. Tick every device that receives a copy.'}),
  Object.freeze({id:'lab.switch',short:'Through the switch, it reached:',kind:'receivers',box:'switch',from:'pc1',to:'pc3',text:'Now the centre box is a switch. PC 1 sends the same file to PC 3. Tick every device that receives a copy.'}),
  Object.freeze({id:'lab.router',short:'Out to the internet through:',kind:'pick',text:'PC 2 opens a website. Which device sends the request out of the school to the internet?',options:Object.freeze([['switch','The switch'],['router','The router'],['ap','The access point'],['printer','The printer']]),answer:'router'}),
  Object.freeze({id:'lab.uplink',short:'The tablet’s gap:',kind:'pick',text:'The tablet has joined the access point’s Wi-Fi, but it can’t print. The access point has power. Where is the gap?',options:Object.freeze([['ap-switch','Between the access point and the switch'],['switch-router','Between the switch and the router'],['printer-power','The printer’s power'],['tablet-screen','The tablet’s screen']]),answer:'ap-switch'})
]);

export const MODULES=Object.freeze([MODULE_CABLES,MODULE_DEVICES,MODULE_NETWORK_DEVICES,MODULE_ADDRESSES]);
/** First module at each station (the Network rack also has Module 4 in part 2). */
export const MODULE_BY_STATION=Object.freeze(Object.fromEntries([...MODULES].reverse().map(m=>[m.stationId,m])));
/** The module whose prediction belongs to a bench drill. */
export const MODULE_BY_DRILL=Object.freeze(Object.fromEntries(MODULES.filter(m=>m.drillId&&m.prediction).map(m=>[m.drillId,m])));
export const MODULE_QUESTIONS=Object.freeze(Object.fromEntries(MODULES.flatMap(m=>[...m.cards.map(c=>c.check),...m.exit].map(x=>[x.id,{...x,moduleId:m.id,exit:m.exit.includes(x)}]))));
