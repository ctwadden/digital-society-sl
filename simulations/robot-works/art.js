// Original vector course art. Scene positions and highlights follow the simulation log.
(() => {
  const ink='#173f43',gold='#ffba47',teal='#268777',red='#db653c',white='#fff9e8';
  const svg=(body,view='0 0 600 252')=>`<svg viewBox="${view}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path=(d,c,stroke='none',width=2)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const group=(x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(${angle})">${body}</g>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const pair=fn=>[-1,1].map(fn).join('');
  const wheel=(x,y,r)=>dot(x,y,r,ink)+dot(x,y,r*.58,'#93aca9')+dot(x,y,r*.29,ink);
  function machine(i,b=Works.starter(i),step=null){
    const sensors=b.sensors;
    const eye=pair(d=>rect(d*10-2.5,-5,5,10,'#a2fbea',2.5));
    const camera=dot(0,0,7,ink)+dot(0,0,4,'#7ed4e3')+dot(-1,-1,1.7,white);
    if(i===0)return rect(-33,-13,66,34,gold,10)+rect(-33,9,66,11,red,5)+
      rect(-29,-20,58,8,'#e18537',4)+rect(-22,-8,44,15,ink,6)+eye+
      pair(d=>wheel(20*d,20,b.drive==='tread'?12:10))+
      (sensors.includes('camera')?group(0,-16,.81,camera):'')+
      (sensors.includes('lidar')?rect(-13,-28,26,8,ink,3)+rect(-12,-27,24,3,'#77e1d9',1):'')+
      (sensors.includes('sound')?pair(d=>dot(7*d,14,3,white)):'')+
      (sensors.includes('gps')?rect(22,-32,3,15,ink)+dot(23,-32,4,teal):'');
    if(i===1){
      const a=b.drive==='gentle'?teal:red,rot=step?.pause?0:step?.x%2?28:-9;
      return rect(-33,21,49,11,ink,4)+rect(-25,13,32,10,a,3)+
        path('M-10 13L-24 -15L5 -24','none',ink,16)+path('M-10 13L-24 -15L5 -24','none',a,11)+
        dot(-24,-15,9,ink)+dot(-24,-15,4,white)+dot(-10,13,7,ink)+dot(-10,13,3,white)+
        group(5,-24,1,path('M0 0L20 17','none',ink,12)+path('M0 0L20 17','none',gold,7)+
        path('M12 31V21H28V31','none',ink,4)+
        (sensors.includes('force')?dot(12,31,3,red)+dot(28,31,3,red):''),rot)+dot(5,-24,8,ink)+dot(5,-24,4,white);
    }
    if(i===2)return pair(d=>path('M0 0L'+(24*d)+' -13V-19M'+(10*d)+' 4L'+(20*d)+' 21','none',ink,4)+
      rect(d*25-(b.drive==='lift'?20:16),-22,b.drive==='lift'?40:32,5,ink,2)+rect(d*25-5,-17,10,8,red,3))+
      rect(-23,-10,46,22,white,11)+rect(-21,1,42,10,teal,5)+rect(-12,-13,24,7,gold,3)+
      (sensors.includes('camera')?group(0,13,1.09,camera):'')+pair(d=>dot(15*d,-3,2.5,ink));
    const smiling=b.options.includes('face');
    return rect(-18,5,36,28,teal,12)+rect(-10,12,20,12,white,3)+pair(d=>rect(d*25-4,7,8,19,gold,4))+
      group(0,-9,1,rect(-31,-6,62,15,red,5)+rect(-27,-19,54,38,white,14)+rect(-21,-12,42,25,ink,10)+eye+
      (smiling?path('M-5 5Q0 10 5 5','none','#89ecda',2.2):'')+
      (sensors.includes('camera')?group(0,-16,.52,camera):''),step?.x%2?-8:3);
  }
  const icon=(i,b)=>svg(group(50,49,1.04,machine(i,b)),'0 0 100 96');
  const tree=(x,y,s)=>group(x,y,s,rect(-3,-23,6,24,'#945332')+path('M-20 -14L0 -65L20 -14Z','#347565')+path('M-14 -35L0 -75L14 -35Z','#519062'));
  const house=(x,y,s,c)=>group(x,y,s,rect(0,-50,79,50,c)+rect(53,-76,10,34,red)+path('M-9 -48L39 -83L89 -48Z',ink)+
    rect(32,-28,16,28,teal)+pair(d=>rect(33+d*24,-37,13,14,'#ffe3a1',1)));
  const cloud=(x,y,s)=>group(x,y,s,rect(-31,0,62,12,white,6)+dot(-10,0,12,white)+dot(7,0,9,white));
  function road(b,row,target){
    const x=47+(row?.x||0)*72;
    return rect(0,0,600,252,'#f5bc86')+dot(475,54,33,'#ffe6a7')+cloud(115,30,.9)+cloud(365,48,.68)+
      path('M0 75Q70 31 150 79T310 79T430 71T600 77V137H0Z','#88a59a')+
      repeat(5,n=>house(n*153-27,130,.85+n%2*.28,['#e89b64','#b5cfb4','#ecbc79'][n%3]))+
      repeat(5,n=>tree(n*150+66,132,.84+n%2*.39))+
      rect(0,125,600,127,'#dfcfad')+rect(0,145,600,89,'#516371')+
      repeat(8,n=>rect(n*72+18,218,55,4,'#f1cb79'))+
      repeat(6,n=>rect(target*72+6,148+n*14,82,9,white,1))+
      repeat(8,n=>rect(n*72+10,234,2,18,'#ae9270'))+
      group(target*72+50,157,1.13,wheel(-3,4,17)+wheel(18,13,6)+path('M-11 -15L-4 2H13L19 11','none',ink,6)+
        rect(-13,-32,18,26,red,7)+dot(-7,-40,9,'#965534')+path('M-17 -41Q-14 -60 3 -45Z',ink)+path('M-4 -23L7 -12H15','none','#c38454',5))+
      (b.options.includes('fog')?'<g opacity=".52">'+rect(0,0,600,183,'#e5e5e1')+repeat(5,n=>rect(87*n-70,43+n*22,376,15,white,8))+'</g>':'')+
      group(x,177,.96,machine(0,b,row))+repeat(8,n=>`<text x="${n*72+46}" y="248" font-size="13" fill="${ink}" text-anchor="middle">${n}</text>`);
  }
  function plant(b,row){
    const cage=b.drive==='arm'||!b.sensors.includes('force');
    return rect(0,0,600,252,'#c3dcda')+repeat(9,n=>rect(n*73,0,3,170,'#a8c4bd'))+rect(0,172,600,80,'#d3ba93')+
      repeat(3,n=>rect(n*212+27,16,129,71,ink,5)+rect(n*212+32,21,119,61,'#9ecede',2)+rect(n*212+90,21,4,62,ink))+
      rect(30,182,540,45,ink,22)+repeat(16,n=>wheel(54+n*32.7,204,14))+
      repeat(4,n=>group(290+n*72,132,.98,rect(0,0,61,49,n<(row?.packed||0)?teal:'#cf8c48',3)+rect(24,0,13,24,white)+rect(6,28,27,12,'#ffe7bd')))+
      group(176,105,2.32,machine(1,b,row))+
      (cage?rect(410,0,10,232,gold)+rect(498,0,10,232,gold)+repeat(6,n=>rect(421+n*13,0,2,222,'#395452'))+repeat(9,n=>rect(411,n*25,88,3,ink)):
        group(524,106,1,rect(-24,-5,51,65,teal,17)+dot(0,-23,23,'#b57349')+path('M-26 -28Q0 -72 26 -28Z',gold)+path('M-12 12L-53 36','none',teal,16)+dot(-55,36,9,'#b57349')));
  }
  const px=x=>48+x*84,py=y=>54+y*72;
  function coast(b,row){
    const pathRows=Works.flightPath(b);
    return rect(0,0,600,252,'#7ccfcb')+repeat(11,n=>rect(n*61-25,16+n%3*25,36,4,'#b7e9dd',2))+
      path('M0 91L83 103L113 125L168 95L389 94L446 148L504 91L600 83V252H0Z','#e3c994')+
      rect(174,95,252,139,'#a9c983',8)+repeat(3,n=>house(185+n*84,181,.78,['#e58659','#e7be65','#ffefd0'][n])+tree(240+n*84,218,.5))+
      group(556,135,1.04,path('M-24 0L-13 -62H13L24 0Z',white)+path('M-18 -30L-15 -46H15L18 -30Z',red)+rect(-15,-75,30,15,ink)+rect(-10,-74,20,12,gold)+path('M-22 -76L0 -90L22 -76Z',red))+
      repeat(7,n=>rect(6+n*84,18,1,216,'#20595a44'))+repeat(4,n=>rect(6,18+n*72,588,1,'#20595a44'))+
      (b.options.includes('fence')?'<rect x="174" y="92" width="252" height="144" fill="none" stroke="#963923" stroke-width="4" stroke-dasharray="6 5"/>':'')+
      path(pathRows.map(({x,y},n)=>(n?'L':'M')+px(x)+' '+py(y)).join(' '),'none',ink,5)+
      pathRows.map(({x,y})=>dot(px(x),py(y),7,white)+dot(px(x),py(y),4,teal)).join('')+
      group(px(row?.x||0),py(row?.y??1)-10,.87,machine(2,b,row));
  }
  function room(b,row){
    return rect(0,0,600,252,'#f1d7b3')+rect(0,163,600,89,'#c68d5b')+rect(0,155,600,9,white)+
      rect(39,16,158,112,white,6)+rect(47,23,142,98,'#8dced4',4)+cloud(97,47,.77)+tree(153,122,.81)+rect(114,18,7,108,white)+rect(42,77,154,6,white)+
      rect(278,27,58,63,'#835843',3)+rect(284,33,46,51,white)+dot(306,57,16,gold)+
      rect(353,184,196,40,'#aa6744',18)+rect(407,47,128,144,'#6c938a',33)+rect(370,130,188,70,teal,21)+
      rect(401,100,103,73,'#a06383',28)+dot(454,72,36,'#cac3b5')+dot(455,82,27,'#edb88b')+
      pair(d=>dot(455+d*10,82,4,ink))+path('M450 95Q456 100 462 94','none',ink,2)+
      rect(395,155,111,40,'#526679',14)+rect(361,118,39,80,'#8fba9c',18)+rect(496,118,63,80,'#8fba9c',18)+
      group(219,133,2.38,machine(3,b,row))+
      (row?rect(260,12,134,48,white,16)+`<text x="327" y="42" font-size="16" text-anchor="middle" fill="${ink}">${row.ok?({talk:'Hello!',meds:'Reminder',fall:'Alert',face:'Smile'})[row.key]:'Off'}</text>`:'');
  }
  function course(i,b,row=null,target=4){return svg([road,plant,coast,room][i](b,row,target));}
  const fallback=()=>svg(rect(0,0,600,252,'#edbd7e')+rect(0,135,600,117,teal)+
    repeat(4,n=>rect(18+n*148,20,117,112,'#9d693e',6)+rect(25+n*148,26,103,98,white,4)+group(76+n*148,77,1.12,machine(n)))+
    rect(6,151,588,19,'#975639',4)+repeat(7,n=>rect(n*85+12,177,65,51,'#185553',4)+rect(n*85+25,187,37,7,gold,4)));
  Object.assign(Works,{icon,course,fallback});
})();

