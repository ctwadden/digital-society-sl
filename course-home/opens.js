// Opens dated links on the course home. Same dates, school time zone and ?today= test as the Journey.
import {activeTerm,classDay,waiting} from '../journey/stops.js';
function update() {
  const today = classDay(location.search);
  const test = location.search.includes('today=') ? '?today='+today : '';
  const withTest = href => test && href.startsWith('journey/') ? href.replace('journey/','journey/'+test) : href;
  for (const el of document.querySelectorAll('[data-opens]')) {
    if (waiting({opens:el.dataset.opens},today)) continue;
    const a = document.createElement('a');
    a.className = 'card-link';
    a.href = withTest(el.dataset.href);
    a.textContent = el.dataset.label+' ↗';
    el.replaceWith(a);
  }
  const term = activeTerm(today);
  document.getElementById('now-title').textContent = term ? 'You are here: '+term.title : 'See where you are today';
  document.getElementById('now-note').textContent = term ? term.question : 'Open the Journey to find today’s route and your next stop.';
}
update();
// A tab left open overnight catches up when the student comes back to it.
window.addEventListener('focus',update);
window.addEventListener('pageshow',update);
document.addEventListener('visibilitychange',update);
