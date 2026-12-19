import {sound} from './sfx.js';

// The ledger is already committed. Never delay dismissing or navigating a slip.
export function animatePay(modal,slip,wallet,money,reduced){
  if(slip.practice||reduced.matches)return;
  const amounts=[...modal.querySelectorAll('[data-amount]')];
  const total=amounts.at(-1);
  const balance=document.getElementById('balance');
  const header=document.getElementById('wallet');
  const coins=[];
  const start=performance.now();
  let frame,paid=false;
  function finish(){
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    reduced.removeEventListener('change',finish);
    coins.forEach(c=>c.remove());
    amounts.forEach(el=>el.textContent=el.dataset.final);
    balance.textContent=header.textContent=money(wallet);
  }
  function fly(){
    const from=total.getBoundingClientRect(),to=balance.getBoundingClientRect();
    for(let i=0;i<6;i++){
      const coin=document.createElement('i');
      coin.className='coin';
      coin.setAttribute('aria-hidden','true');
      modal.append(coin);
      coin.style.left=from.left+'px';coin.style.top=from.top+'px';
      coin.animate([{transform:'scale(.55)',opacity:0},
        {transform:'translate('+(-45-i*12)+'px, -35px)',opacity:1,offset:.42},
        {transform:'translate('+(to.left-from.left)+'px,'+(to.top-from.top)+'px) scale(.8)',opacity:0}],
        {duration:440,delay:i*48,fill:'both',easing:'ease-out'});
      coins.push(coin);
    }
    sound('coin');
  }
  function tick(now){
    const t=now-start;
    if(t>=1450 || !modal.open || !balance.isConnected)return finish();
    amounts.forEach((el,i)=>{
      const n=Number(el.dataset.amount),f=Math.min(1,Math.max(0,(t-i*105)/275));
      el.textContent=(i<amounts.length-1 && n>0?'+':'')+money(Math.round(n*f));
    });
    if(t>=700&&!paid){paid=true;fly();}
    balance.textContent=header.textContent=money(wallet-slip.total+Math.round(slip.total*Math.min(1,Math.max(0,(t-920)/420))));
    frame=requestAnimationFrame(tick);
  }
  amounts.forEach(el=>el.dataset.final=el.textContent);
  reduced.addEventListener('change',finish);
  const deadline=setTimeout(finish,1500);
  tick(start);
  return finish;
}
