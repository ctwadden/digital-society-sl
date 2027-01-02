// The build is the input. Every observation comes from a repeatable run.
// Grid distances, costs, limits, staff and time are fictional workshop values.
(() => {
  'use strict';
  const part = (name, cost, weight, power, use) => ({name,cost,weight,power,use});
  const parts = {
    camera:part('Camera',45,2,3,'Reads light and colour. Loses detail in thick fog or darkness.'),
    lidar:part('Lidar',135,4,6,'Times laser echoes to map shapes up to 4 m here. Cannot read colour.'),
    sound:part('Ultrasonic',34,1,2,'Times sound echoes. Only works within 1 m here.'),
    gps:part('GPS',32,1,2,'Uses satellites for a rough outdoor location. Too coarse for a precise stop.'),
    force:part('Touch / force',48,2,2,'Measures pressure on contact so the arm can stop.'),
    mic:part('Microphone',24,1,2,'Turns sound into a signal the program can use.'),
    basic:part('Standard',48,2,3,'Runs simple rules. Checks one box position per cycle.'),
    fast:part('Rapid',95,3,5,'Processes readings faster and checks box positions twice.'),
    wheels:part('Wheel motors',76,5,7,'Roll one square per move on level ground.'),
    tread:part('Grip motors',100,6,9,'Turn wheels more slowly. Hold on a slippery ramp.'),
    arm:part('Fast arm',122,6,10,'Motorized joints swing a gripper that closes around a box.'),
    gentle:part('Soft arm',98,5,7,'Limits joint speed and grip force for shared work.'),
    rotor:part('Propellers',106,4,10,'Spinning blades lift up to 17 kg, including the airframe.'),
    lift:part('Lift rotors',129,5,13,'Larger propellers lift up to 21 kg.'),
    voice:part('Speaker + neck',52,3,4,'A motor turns the head. A speaker vibrates to make sound.'),
    nod:part('Quiet head',36,2,2,'A motor nods and a screen shows words. No spoken replies.'),
    small:part('Light pack',35,3,0,'Supplies up to 18 W.'),
    large:part('Power pack',69,6,0,'Supplies up to 28 W.')
  };
  const jobs = [
    {name:'Sidewalk deliveries',type:'Service robot',place:'Harbour Road',sensors:['camera','lidar','sound','gps'],drives:['wheels','tread'],max:[415,19],options:['fog','slick']},
    {name:'The fish-plant line',type:'Industrial robot',place:'Packing station',sensors:['camera','force','sound','gps'],drives:['arm','gentle'],max:[370,18],options:[]},
    {name:'Lighthouse inspection',type:'Drone / UAV',place:'North Point',sensors:['camera','gps','lidar'],drives:['rotor','lift'],max:[422,21],options:['fence','private','notice']},
    {name:'Gullview seniors’ home',type:'Social robot',place:'Mrs. Doucette’s room',sensors:['mic','camera','force'],drives:['voice','nod'],max:[315,15],options:['talk','meds','fall','face','consent','visits']}
  ];
  const optionNames={fog:'Fog at dusk',slick:'Wet ramp',fence:'Geofence',private:'Record only at the roof',notice:'Notify residents',talk:'Conversation',meds:'Medication reminders',fall:'Fall-detection camera',face:'Friendly face',consent:'Permission for video',visits:'Keep human visits'};
  const roles=['Maker','Operator','Owner / town','Supervisor'];
  const modes=[
    ['Remote-controlled','A person directs every move using the sensor feed.',[10,55,15,20],4,96,1],
    ['Assisted','The operator directs the task. Software helps with stops.',[20,35,20,25],3,78,1.2],
    ['Supervised (partial)','The program runs the task. A person watches and can step in.',[30,10,25,35],2,55,1.5],
    ['Fully autonomous','The program handles this task within set limits, without live help.',[55,5,40,0],1,34,1.8]
  ].map(([name,help,split,staff,hour,pace])=>({name,help,split,staff,hour,pace}));
  function starter(i){
    return {sensors:[['camera'],['camera'],['camera','gps'],['mic']][i],cpu:'basic',drive:jobs[i].drives[0],battery:i===2?'large':'small',auto:1,
      options:[['fog'],[],[],['talk','visits']][i],route:i===2?[1,1,1,1,1]:[]};
  }
  const includes=(a,b)=>a.includes(b);
  const subset=(a,b)=>Array.isArray(a)&&a.length<=b.length&&new Set(a).size===a.length&&a.every(v=>includes(b,v));
  function validBuild(i,b){
    const j=jobs[i];
    return !!b && !!j && subset(b.sensors,j.sensors)&&subset(b.options,j.options)&&['basic','fast'].includes(b.cpu)&&
      j.drives.includes(b.drive)&&['small','large'].includes(b.battery)&&Number.isInteger(b.auto)&&!!modes[b.auto]&&
      Array.isArray(b.route)&&b.route.length===(i===2?5:0)&&b.route.every(x=>[0,1,2].includes(x));
  }
  function inspect(i,b){
    if(!validBuild(i,b))throw Error('Unknown build');
    const ids=[...b.sensors,b.cpu,b.drive,b.battery];
    const sum=k=>ids.reduce((total,id)=>total+parts[id][k],0);
    const cost=sum('cost'),weight=sum('weight'),power=sum('power');
    const [maxCost,base]=jobs[i].max, maxWeight=b.drive==='rotor'?17:base,maxPower=b.battery==='small'?18:28;
    const limits=[['Cost',cost,maxCost,'$'],['Weight',weight,maxWeight,'kg'],['Draw',power,maxPower,'W']];
    const issues=limits.filter(([,n,cap])=>n>cap).map(([key,n,cap,unit])=>key+' exceeds the limit by '+(n-cap)+' '+unit+'.');
    if(!b.sensors.length)issues.push('Fit at least one sensor.');
    if(i===3&&!b.options.some(x=>features.includes(x)))issues.push('Choose a feature for Mrs. Doucette.');
    return {ids,limits,issues,cost,weight,power};
  }
  function detect(id,{range=Infinity,fog=false,dark=false,indoor=false,touch=false,speech=false}={}){
    switch(id){
      case 'camera': return {hit:!fog&&!dark&&range<=5,colour:!fog&&!dark&&range<=5,text:fog?'fog hides detail':dark?'too dark':range<=5?'visible shape and colour':'no clear image'};
      case 'lidar': return {hit:range<=4,colour:false,text:range<=4?'shape at '+range+' m':'no laser return'};
      case 'sound': return {hit:range<=1,text:range<=1?'echo at '+range+' m':'beyond 1 m'};
      case 'gps': return {hit:false,rough:!indoor,text:indoor?'no indoor fix':'approximate area only'};
      case 'force': return {hit:touch,text:touch?'pressure detected':'no contact'};
      case 'mic': return {hit:speech,text:speech?'speech heard':'quiet'};
      default: throw Error('Unknown sensor');
    }
  }
  function scan(b,env){
    const rows=b.sensors.map(id=>({id,...detect(id,env)}));
    return {sense:rows.map(r=>parts[r.id].name+' · '+r.text).join(' / '),hit:rows.some(r=>r.hit)};
  }
  const has=(b,k)=>b.options.includes(k);
  const fitted=(b,k)=>b.sensors.includes(k);
  // A square is one metre. The person enters at a seeded road position.
  // The incident is a separate replay: a new obstruction appears mid-crossing.
  function road(b,seed,incident=false){
    const log=[],target=incident?4:4+(seed%2),fog=incident||has(b,'fog');
    let x=0, stopped=false, slip=false;
    while(x<7){
      const appears=!incident||x>=3;
      const {sense,hit}=scan(b,{range:appears?target-x:Infinity,fog});
      const halt=appears&&hit&&target-x<= (b.cpu==='fast'?3:2);
      const interlock=incident&&x===3&&!halt;
      slip=!incident&&x===1&&has(b,'slick')&&b.drive==='wheels';
      const think=halt?'Obstacle inside the stop zone':interlock?'No obstacle signal. Town safety timer expired':slip?'Ramp slips under the tyres':hit?'Track shape outside stop zone':'No obstacle signal. Continue';
      const next=halt||interlock||slip?x:x+1;
      const act=halt||interlock?'Brake at square '+x:slip?'Spin in place':'Drive to square '+next;
      log.push({x:next,from:x,sense,think,act});
      x=next;
      stopped=halt||interlock;
      if(stopped||slip||x===target)break;
    }
    const result=incident?'Stopped in the crosswalk':slip?'Stuck on the ramp':stopped?'Yielded before the crossing':'Missed the wheelchair user';
    const why=incident?(log.at(-1).think+'. The stop left the cycle lane blocked.'):slip?'The wheels spun before reaching the crossing. Try grip motors on the wet ramp.':
      stopped?'A distance or image reading triggered a stop '+(target-x)+' m short. The robot can wait for the person to cross.':
      'No sensor reported the person in time. The test marshal stopped the run. Try a second way to measure distance.';
    return {log,result,why,target,stopped,slip};
  }
  function plant(b,seed){
    const log=[],force=fitted(b,'force'),shared=force&&b.drive==='gentle',fast=b.drive==='arm';
    let packed=0, blocked=0;
    for(let box=0;box<4;box++){
      const reaches=box===1,offset=box===seed%4,visible=fitted(b,'camera')||fitted(b,'sound');
      const detected=scan(b,{range:1,indoor:true,touch:reaches&&shared});
      if(reaches&&!shared)blocked++;
      if(reaches&&shared) log.push({x:box,packed,sense:detected.sense,think:'Pressure over the limit',act:'Stop joints until the worker steps back',pause:true});
      const aligned=visible&&(!offset||b.cpu==='fast'||!fast||force);
      const sense=scan(b,{range:1,indoor:true,touch:offset&&force&&visible}).sense;
      const action=aligned?'Close gripper and pack box '+(box+1):'Leave box '+(box+1)+' for a worker';
      if(aligned)packed++;
      log.push({x:box+1,sense:sense+(visible&&offset?' · off-centre':''),think:!visible?'No position reading':aligned?'Grip aligned':'Fast swing missed the offset',act:action,packed});
    }
    const seconds=Number(((fast?3:5)*log.length*(b.cpu==='fast'?0.82:1)/modes[b.auto].pace).toFixed(2));
    return {log,shared,blocked,packed,result:packed+'/4 boxes in '+seconds+' s · '+(shared?'shared station':'cage required'),
      why:(shared?'A slow arm and a force stop let the worker reach in. The pause adds time.':'A cage blocks the worker’s reach. This plant requires slow joints AND a force stop for shared work.')+
      (packed<4?' Check box position with a camera or short echo. A slower arm, second check or touch correction helps with offsets.':' All four grips aligned.'),
      effects:[['Packers',packed+' lifts moved to the arm. Workers check seals and handle '+(4-packed)+' missed box'+(4-packed===1?'':'es')+'.'],['Technician','The plant needs a technician to check '+(shared?'the force stop.':'the cage lock.')],['Line lead',shared?'Staff can share the bench.':'Schedule downtime for access behind the cage.']]};
  }
  const yard=(x,y)=>x>=2&&x<=4&&y>0;
  function flightPath(b){
    const path=[{x:0,y:1}];
    // Fly each vertical leg before moving east, including the return to roof level.
    const lanes=has(b,'fence')?[0,0,0,0,0]:b.route;
    for(const y of [...lanes,1]){
      let {x,y:last}=path.at(-1);
      while(last!==y){last+=Math.sign(y-last);path.push({x,y:last});}
      path.push({x:x+1,y});
    }
    return path;
  }
  function flight(b){
    const log=[],path=flightPath(b),camera=fitted(b,'camera'),gps=fitted(b,'gps');
    let crossed=0,recorded=0,roof=false;
    for(const [n,p] of path.entries()){
      const over=yard(p.x,p.y),end=p.x===6;
      if(over)crossed++;
      const filming=camera&&(end||!has(b,'private'));
      if(filming&&over)recorded++;
      const nav=gps||(b.auto===0&&camera);
      const sense=(gps?'GPS · coarse zone '+p.x:'No GPS')+(camera?' / Camera · '+(end?'roof tiles':over?'backyard':'shore'):'')+(fitted(b,'lidar')?' / Lidar · shape only':'');
      const next=path[n+1]||p;
      roof=end&&camera;
      log.push({...(nav?next:p),sense,think:!nav?'No outdoor route fix':end?'Inspect roof':filming?'Save this frame':'No image saved here',
        act:!nav?'Hold on launch pad':end?'Hover over roof':next.x===p.x?'Turn toward '+(next.y<p.y?'sea':'land'):'Fly east',over,filming:nav&&filming});
      if(!nav)break;
    }
    const complaint=crossed>0;
    return {log,crossed,recorded,complaint,roof,result:(roof?'Roof photographed':'No roof photo')+(complaint?' · neighbour complaint':' · no overflight complaint'),
      why:log.length===1?'Fit GPS for route guidance, or use camera view and remote control.':
        (complaint?'“Your drone flew over my yard. Who can see the images?” ':'The flight stayed clear of private yards. ')+
        (camera?recorded+' backyard frames saved.':'Lidar cannot photograph broken roof tiles.'),
      effects:[['Neighbour',has(b,'notice')?'Knew the time. Notice alone gives no permission to film.':'Had no warning of the flight.'],['Inspector',roof?'Can review a close-up of the roof.':'Still needs a roof image.'],['Pilot',log.length===1?'Did not launch.':(log.length-1)+' moves. '+(has(b,'fence')?'The geofence kept the flight over the shore.':'The drone followed your route.')]]};
  }
  const features=['talk','meds','fall','face'];
  function home(b){
    const log=[],effects=[];
    const visit=has(b,'visits'),voice=b.drive==='voice';
    const add=(who,text)=>effects.push([who,text]);
    let fee=0,active=0;
    for(const key of features.filter(k=>has(b,k))){
      const ok=key==='talk'?fitted(b,'mic'):key==='fall'?fitted(b,'camera')&&has(b,'consent'):true;
      let sense,think,act;
      if(key==='talk'){
        sense=fitted(b,'mic')?'Microphone · “Hello”':'No microphone';think=ok?'Choose a greeting':'Cannot hear a reply';
        act=ok?(voice?'Turn and speak':'Nod and show a text reply'):'Stay silent';
        add('Mrs. Doucette',ok?'A reply may ease a quiet morning. The microphone hears private speech.':'She gets no answer without a microphone.');
        add('Care workers',ok?'Check whether she still wants company.':'Someone needs to answer her call.');
      }else if(key==='meds'){
        sense='Clock · scheduled time';think='Send a reminder';act=voice?'Speak the reminder':'Display a reminder';
        add('Mrs. Doucette','A cue helps her routine, but may interrupt rest.');
        add('Care workers','Fewer routine prompts. A reminder cannot confirm she took anything.');
      }else if(key==='fall'){
        sense=!fitted(b,'camera')?'No camera':!ok?'Camera off · permission missing':'Camera · sudden change in height';
        think=ok?'Possible fall. Flag for review':'Keep video off';act=ok?'Show alert and call staff':'Skip the alert';
        add('Her daughter',ok?'An alert may reassure her. A false alarm can worry her too.':'No automatic alert. She may ask for more check-ins.');
        add('Mrs. Doucette',ok?'Room images are processed locally. She can withdraw consent.':'No room images are processed for falls.');
        add('Care workers',ok?'Check the alert in person.':'Keep the usual in-person checks.');
      }else{
        sense=fitted(b,'force')?'Touch pad · gentle press':'Clock · welcome time';think='Start a greeting';act='Turn and smile';
        add('Mrs. Doucette','A smile can feel welcoming. She might think the machine feels affection.');
        add('Her daughter','She may need to explain that a programmed smile cannot care for someone.');
      }
      if(ok){active++;fee+=({talk:25,meds:12,fall:44,face:16})[key];}
      log.push({x:log.length+1,key,sense,think,act,ok});
    }
    add('Care workers',visit?'Keep all four weekly social visits.':'Two weekly visits become other duties.');
    add('Mrs. Doucette',visit?'Four visits keep time with people.':'She loses two chances to talk with a person each week.');
    add('Home budget','$'+(fee+(visit?80:40))+' a week for enabled features and visits, plus equipment and staff.');
    return {log,active,effects,fee, result:active+' of '+log.length+' features working · '+(visit?4:2)+' visits',
      why:'Comfort, privacy and time with people matter in different ways. '+(active<log.length?'Look for a missing sensor or permission in the log.':'Ask which features she would keep.')};
  }
  function run(i,b,seed=18){
    const info=inspect(i,b);
    if(info.issues.length)throw Error(info.issues.join(' '));
    if(!Number.isSafeInteger(seed)||seed<0)throw Error('Invalid seed');
    const r=[road,plant,flight,home][i](b,seed);
    const cycle=(i===1?(b.drive==='arm'?3:5):1)*(b.cpu==='fast'?0.82:1)*(b.drive==='tread'?1.3:1)*(b.drive==='lift'?0.9:1)/modes[b.auto].pace;
    r.log.forEach((row,n)=>{row.time=Number(((n+1)*cycle).toFixed(2));});
    return {...r,info,seed};
  }
  const host='track.harbour.test',typo='trak.harbour.test';
  function webStep(w,action){
    const next={...w};
    if(action==='lookup'&&w.step===0)next.step=1;
    else if(action==='retry'&&w.step===1){
      next.attempts=Math.min(999,w.attempts+1);
      if(w.record.trim().toLowerCase()===host)next.step=2;
    }else if(['','','https','api','response'][w.step]===action&&w.step>=2&&w.step<5)next.step++;
    return next;
  }
  globalThis.Works={parts,jobs,optionNames,modes,roles,starter,validBuild,inspect,detect,run,road,flightPath,yard,features,host,typo,webStep};
})();
