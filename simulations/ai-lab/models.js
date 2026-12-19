// All examples, borrower records and places in the experiments are fictional.
(() => {
  'use strict';
  const bins = ['Recycle', 'Compost', 'Garbage'];
  // Name, material, shape, colour, printed mark, depot's correct bin.
  const downtown = [
    ['Soda can','Metal','Cylinder','Red','Fizz',0],
    ['Apple core','Food','Round','Red','None',1],
    ['Snack bag','Film','Flat','Gold','Crisps',2],
    ['Water bottle','Plastic','Bottle','Blue','Spring',0],
    ['Tea leaves','Food','Loose','Brown','None',1],
    ['Broken tile','Ceramic','Flat','White','Kiln',2],
    ['Juice carton','Carton','Box','Gold','Juice',0],
    ['Rice','Food','Loose','White','None',1],
    ['Candy wrap','Film','Flat','Red','Pop',2],
    ['Jam jar','Glass','Jar','Red','Berry',0],
    ['Orange peel','Food','Curved','Gold','None',1],
    ['Foam tray','Foam','Box','White','Foam',2],
    ['Soup tin','Metal','Cylinder','Blue','Soup',0],
    ['Coffee grounds','Food','Loose','Brown','Bean',1],
    ['Cracked mug','Ceramic','Cylinder','Blue','Cup',2],
    ['Shampoo bottle','Plastic','Bottle','Green','Shine',0],
    ['Lime peel','Food','Curved','Green','None',1],
    ['Bubble wrap','Film','Sheet','Blue','Air',2],
    ['Pickle jar','Glass','Jar','Green','Dill',0],
    ['Milk carton','Carton','Box','Blue','Milk',0]
  ];
  const harbour = [
    ['Old trawl net','Plastic','Mesh','Green','Trawl',2],
    ['Clam shells','Shell','Shard','White','Bay',1],
    ['Float drum','Drum plastic','Cylinder','Blue','Dock',0],
    ['Rope offcuts','Fibre','Coil','Gold','Line',2]
  ];
  const testSet = [
    ['Iced tea tin','Metal','Cylinder','Gold','Iced',0],
    ['Pear core','Food','Round','Green','Pear',1],
    ['Plastic wrap','Film','Sheet','White','Seal',2],
    ['Soap bottle','Plastic','Bottle','Red','Wash',0],
    ['Melon rind','Food','Curved','Green','Melon',1],
    ['Oat carton','Carton','Box','White','Oats',0],
    ['Cracked bowl','Ceramic','Round','White','Clay',2],
    ['Sauce jar','Glass','Jar','Gold','Sauce',0],
    ['Bread crumbs','Food','Loose','Gold','Bakery',1],
    ['Foam cup','Foam','Cylinder','Red','Hot',2],
    ['Fishing net','Plastic','Mesh','Blue','Catch',2],
    ['Oyster shells','Shell','Shard','White','Reef',1],
    ['Buoy drum','Drum plastic','Cylinder','Blue','Cup',0],
    ['Pot rope','Fibre','Coil','Blue','Pot',2],
    ['Bait net','Plastic','Mesh','Green','Bait',2],
    ['Scallop shells','Shell','Shard','Red','Inlet',1]
  ];
  // Distance is a weighted count of mismatches. No location or answer enters it.
  const distance = (a,b) => [5,3,2,1].reduce((sum,w,i) => sum + (a[i+1] === b[i+1] ? 0 : w),0);
  function fit(labels, broaden, memorise) {
    const samples = downtown.map((d,i) => [...d.slice(0,5),labels[i]]).concat(broaden ? harbour : []);
    function predict(item) {
      const neighbour = samples.reduce((a,b) => distance(item,b) < distance(item,a) ? b : a);
      const unseen = memorise && distance(neighbour,item) !== 0;
      return {prediction:unseen ? 2 : neighbour[5], match:unseen ? null : neighbour[0]};
    }
    const training = samples.filter(item => predict(item).prediction === item[5]).length / samples.length;
    const rows = testSet.map((item,i) => ({item, harbour:i>=10, ...predict(item)}));
    return {training, rows, ...measure(rows)};
  }
  function measure(rows) {
    const matrix = [[0,0],[0,0]];
    let correct = 0;
    for (const {item,prediction} of rows) {
      if (item[5] === prediction) correct++;
      matrix[Number(item[5] !== 0)][Number(prediction !== 0)]++;
    }
    return {matrix,correct,accuracy:correct/rows.length};
  }

  function random(seed) {
    return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  }
  const rng = random(361);
  // Physical books and e-books borrowed in six months. Both axes use the same units.
  const borrowers = Array.from({length:60}, (_,i) => {
    const [x,y] = [[5,17],[17,5],[7,6],[15,15]][i%4];
    return [x,y].map(c => Math.round(c + (rng()+rng()-1)*5));
  });
  function kmeans(k,seed=36) {
    const rand = random(seed);
    const sq = ([x,y],[u,v]) => (x-u)**2 + (y-v)**2;
    const pool = borrowers.slice();
    let centres = Array.from({length:k},() => pool.splice(Math.floor(rand()*pool.length),1)[0]);
    const frames = [];
    for (let t=0;t<100;t++) {
      const group = borrowers.map(p => centres.reduce((a,c,i) => sq(p,c)<sq(p,centres[a]) ? i : a,0));
      const counts = centres.map((_,j) => group.filter(i=>i===j).length);
      const next = centres.map((c,j) => !counts[j] ? c : c.map((_,axis) =>
        borrowers.reduce((sum,p,i) => sum + (group[i]===j ? p[axis] : 0),0) / counts[j]));
      const stable = centres.every((c,i) => sq(c,next[i])===0);
      frames.push({centres,group,counts,stable});
      if (stable) break;
      centres = next;
    }
    return frames;
  }

  const grid = {width:7,height:5,start:14,goal:20,park:[16,17,18,23,24,25],table:10};
  const rewards = [
    ['Delivery',10,5,20],['Each step',-1,-3,-1],['Table bump',-5,-10,0],['Each park tile',0,-9,0]
  ];
  function step(pos,action,[deliver,walk,bump,grass]) {
    const {width,height,goal,table,park} = grid;
    const next = pos + [1,width,-1,-width][action];
    const wall = next<0 || next>=width*height || (action%2===0 && Math.floor(pos/width)!==Math.floor(next/width));
    if (wall || next===table) return [pos,walk + (next===table ? bump : 0)];
    return [next, walk + (next===goal ? deliver : 0) + (park.includes(next) ? grass : 0)];
  }
  // Tabular Q-learning. A collision keeps the robot on its current tile.
  function learn(settings,seed=314) {
    const {width,height,start,goal,park} = grid, rand = random(seed);
    const Q = Array.from({length:width*height},() => [0,0,0,0]);
    const greedy = p => Q[p].indexOf(Math.max(...Q[p]));
    const frames = [];
    let deliveries=0, bumps=0;
    for (let episode=1;episode<=500;episode++) {
      let pos=start;
      for (let i=0;i<80 && pos!==goal;i++) {
        const a = rand()<Math.max(.08,.85-episode/500) ? Math.floor(rand()*4) : greedy(pos);
        const [next,r] = step(pos,a,settings);
        if (pos+[1,width,-1,-width][a]===grid.table) bumps++;
        Q[pos][a] += .45 * (r + .95*Math.max(...Q[next]) - Q[pos][a]);
        pos = next;
      }
      if (pos===goal) deliveries++;
      if (episode===1 || episode%10===0) {
        const route = [start];
        let score=0;
        while (route.at(-1)!==goal) {
          const from = route.at(-1), [next,r] = step(from,greedy(from),settings);
          if (route.includes(next)) break;
          route.push(next);
          score += r;
        }
        frames.push({episode,route,score,bumps,deliveries,arrived:route.at(-1)===goal,
          crossings:route.filter(p=>park.includes(p)).length, startValues:Q[start].slice()});
      }
    }
    return frames;
  }

  const inputs = [['Redness',.85],['Softness',.55],['Sweet smell',.7]];
  const initialWeights = [1.2,.7,.3];
  const sigmoid = x => 1/(1+Math.exp(-x));
  function network(weights) {
    const links = weights.map((w,i)=>inputs.map((_,j)=>i===j ? w : .2));
    const hidden = links.map(row=>sigmoid(row.reduce((sum,w,i)=>sum+w*inputs[i][1],-1)));
    const output = sigmoid(2*hidden.reduce((a,b)=>a+b,0)-3);
    return {links,hidden,output};
  }

  const chat = [
    ['When do you close today?','We close at six today.','Six. If you’re dropping off books, the outside slot stays open.'],
    ['Where are the mysteries?','Mysteries are on the second floor.','Upstairs, by the blue chairs. I just reshelved a whole cart!'],
    ['It’s six and I’m outside. Now what?','We close at six today.','Are you returning a book or picking one up?']
  ];
  const rules = [
    ['close','We close at six today.','When do you close?'],
    ['mysteries','Mysteries are on the second floor.','Where are the mysteries?'],
    ['card','Bring proof of address to the desk.','How can I get a card?'],
    ['printer','The printer is beside the stairs.','Where is the printer?'],
    ['renew','You can renew a book twice.','Can I renew a book?']
  ];
  function infer(prompt,ids) {
    const match = ids.find(id=>prompt.toLowerCase().includes(rules[id][0]));
    return match===undefined ? 'No matching rule. Please ask at the desk.' : rules[match][1];
  }
  Object.assign(globalThis.Lab = {}, {bins,downtown,harbour,testSet,fit,measure,borrowers,kmeans,
    grid,rewards,learn,inputs,initialWeights,network,chat,rules,infer});
})();
