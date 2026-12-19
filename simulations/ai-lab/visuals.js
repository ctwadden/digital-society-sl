(() => {
  'use strict';
  const {borrowers,inputs,network,pct,grid}=Lab;
  const ink='var(--jk-ink)', paper='var(--jk-paper)', gold='var(--jk-gold)';
  const accents=['teal','rust','game','learn','show'].map(v=>'var(--jk-'+v+')');
  const svg=(vb,alt,body)=>`<svg class="diagram" role="img" aria-label="${alt}" viewBox="0 0 ${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const text=(x,y,v,size=14,fill=ink)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" font-weight="650">${v}</text>`;
  const circle=(x,y,r,fill,stroke=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const line=(x,y,u,v,stroke,width=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
  function itemIcon([name,,shape,colour,mark]) {
    const fill={Gold:gold,Red:'var(--jk-orange)',Brown:'var(--jk-write)',Green:'var(--jk-sea)',White:paper,Blue:'#8ac7e2'}[colour];
    const paths={
      Cylinder:'M56 43 Q90 29 124 43 V131 Q90 149 56 131Z M56 43Q90 60 124 43 M56 124Q90 139 124 124',
      Bottle:'M76 22 H104 V48 Q123 58 123 74 V137 Q90 145 57 137 V74 Q57 58 76 48Z M76 34H104',
      Round:'M90 52C22 21 42 150 90 133C137 150 158 19 90 52 M90 52 Q87 36 78 26 M90 43Q95 20 118 28Q108 45 90 43',
      Curved:'M30 70Q78 119 148 43Q138 127 69 131Q40 123 30 70Z',
      Flat:'M42 31L138 37L128 138L36 132Z M41 42L137 48 M37 121L129 127',
      Box:'M42 54L74 30L138 46V122L112 143L42 128Z M42 54L112 69L138 46 M112 69V143',
      Sheet:'M34 40Q55 20 89 39T148 40L138 127Q120 149 86 129T23 126Z',
      Jar:'M56 30H124V49L132 62V132Q90 146 48 132V62L56 49Z M56 49H124',
      Loose:'M25 117Q68 66 75 57Q91 40 111 66L153 117Q89 144 25 117Z'
    };
    return svg('180 165',name,`<ellipse cx="90" cy="143" rx="62" ry="9" fill="var(--jk-line)"/><path d="${paths[shape]}" fill="${fill}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`+
      (shape==='Loose'?Array.from({length:11},(_,i)=>circle(59+i*6,103-((i*11)%28),3.5,fill)).join(''):'')+
      (mark==='None'?'':`<rect x="57" y="78" rx="5" width="66" height="28" fill="${paper}" stroke="${ink}" stroke-width="2"/>`+text(90,97,mark,14)));
  }
  const symbols=['●','▲','■','◆','✚'];
  function plot(frame) {
    const X=n=>48+n*20,Y=n=>311-n*12;
    let body='';
    for(let i=0;i<=22;i+=5) {
      body+=line(X(i),Y(0),X(i),Y(22),'var(--jk-line)')+line(X(0),Y(i),X(22),Y(i),'var(--jk-line)');
      body+=text(X(i),332,i,13)+text(29,Y(i)+4,i,13);
    }
    body+=text(260,356,'Print books borrowed')+text(120,25,'E-books borrowed');
    if(frame) borrowers.forEach(([x,y],i)=>{
      const j=frame.group[i],[cx,cy]=frame.centres[j];
      body+=line(X(x),Y(y),X(cx),Y(cy),accents[j],1,'2 3');
    });
    const seen={};
    borrowers.forEach(([x,y],i)=>{
      const j=frame?.group[i]??0;
      const dupe=seen[[x,y]]||0; seen[[x,y]]=dupe+1;
      body+=text(X(x)+[0,8,-8,0][dupe%4],Y(y)+5+(dupe>2?8:0),symbols[j],15,accents[j]);
    });
    frame?.centres.forEach(([x,y],i)=>{
      body+=circle(X(x),Y(y),13,paper,accents[i])+text(X(x),Y(y)+5,'ABCDE'[i],14,accents[i]);
    });
    return svg('515 368','Print and e-book loans for 60 readers. '+(frame?frame.counts.map((n,i)=>'ABCDE'[i]+' has '+n).join('. '):'No labels.'),body);
  }
  function routeMap(frame) {
    const tiles=Array.from({length:35},(_,i)=>{
      const x=(i%7)*68+5,y=Math.floor(i/7)*61+5;
      const park=grid.park.includes(i),start=i===grid.start,end=i===grid.goal,table=i===grid.table;
      let tile=`<rect x="${x}" y="${y}" width="64" height="57" rx="8" fill="var(--jk-${park?'teal-soft':table?'gold-soft':end?'lab-bg':'ivory'})" stroke="var(--jk-line)"/>`;
      if(park) tile+=`<path d="M${x+11} ${y+39}l-5 -9 7 4 3 -12 2 12 7 -4 -6 9" fill="var(--jk-teal)"/>`+text(x+32,y+52,'Park',12);
      if(table) tile+=circle(x+32,y+21,13,gold)+text(x+32,y+50,'Café',13);
      if(start||end) tile+=text(x+32,y+51,start?'Start':'Deliver',12);
      return tile;
    }).join('');
    const at=p=>[p%7*68+37,Math.floor(p/7)*61+29];
    const route=frame?.route||[grid.start];
    const steps=route.map((p,i)=>{
      const [x,y]=at(p);
      if(!i) return '';
      const [u,v]=at(route[i-1]);
      return line(u,v,x,y,ink,4)+circle(u,v,11,paper)+text(u,v+4,i-1,12);
    }).join('');
    const [x,y]=at(route.at(-1));
    const bot=`<g transform="translate(${x},${y})"><path d="M0 -17V-10" stroke="${ink}" stroke-width="3"/>${circle(0,-17,3,gold)}<rect x="-19" y="-11" width="38" height="26" rx="8" fill="${gold}" stroke="${ink}" stroke-width="3"/><rect x="-14" y="-6" width="28" height="15" rx="6" fill="${ink}"/>${circle(-6,1,3,paper)}${circle(6,1,3,paper)}</g>`;
    return svg('482 316','Delivery grid. Park in the middle, café above it. '+directions(frame),tiles+steps+bot);
  }
  function directions(frame) {
    if(!frame) return 'Start at the left. Deliver at the right.';
    return frame.route.slice(1).map((v,i)=>({1:'right','-1':'left',7:'down','-7':'up'})[v-frame.route[i]]).join(', ')||'No move yet.';
  }
  function net(weights) {
    const {links,hidden,output}=network(weights);
    const Y=i=>82+i*102;
    let body=text(80,24,'Inputs')+text(274,24,'Hidden layer')+text(468,24,'Output');
    for(let i=0;i<3;i++) {
      for(let j=0;j<3;j++){
        const w=links[i][j];
        body+=line(82,Y(j),274,Y(i),i===j?(w<0?accents[1]:accents[0]):'var(--jk-line)',i===j?1+2.6*Math.abs(w):2,w<0?'6 4':'');
      }
      body+=line(274,Y(i),468,184,accents[0],4);
    }
    for(let i=0;i<3;i++){
      body+=circle(82,Y(i),29,'var(--jk-learn-bg)')+text(82,Y(i)+5,inputs[i][1])+text(82,Y(i)+46,inputs[i][0]);
      body+=circle(274,Y(i),30,'var(--jk-lab-bg)')+text(274,Y(i)+5,hidden[i].toFixed(2));
      body+=`<rect x="152" y="${Y(i)-14}" width="51" height="28" rx="8" fill="${paper}" stroke="var(--jk-line)"/>`+text(178,Y(i)+5,weights[i].toFixed(1));
    }
    body+=circle(468,184,46,gold)+text(468,190,pct(output),19)+text(468,255,output>=.5?'Ripe':'Not ripe',18);
    body+=`<path d="M468 105C427 88 434 143 467 138C501 143 509 88 468 105Z" fill="var(--jk-watch)" stroke="${ink}" stroke-width="2"/><path d="M468 105Q462 83 441 88Q448 104 468 105Z" fill="${accents[0]}"/>`;
    return svg('545 345','Three inputs feed three hidden nodes, then one ripe score. Hidden values '+hidden.map(v=>v.toFixed(2)).join(', ')+'. Output '+pct(output),body);
  }
  Object.assign(Lab,{itemIcon,plot,symbols,routeMap,directions,net});
})();
