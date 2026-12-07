// Shows a screen's tip cards. The words themselves live in tips.js.
import { TIPS } from './tips.js';

export function renderTips(container, screen) {
  const tips = TIPS[screen] || [];
  container.className = 'tips';
  container.innerHTML = '';
  if (!tips.length) return;
  const h = document.createElement('h2');
  h.textContent = 'Tips';
  container.append(h);
  const list = document.createElement('div');
  list.className = 'tip-cards';
  for (const text of tips) {
    const card = document.createElement('p');
    card.className = 'tip';
    card.textContent = text;
    list.append(card);
  }
  container.append(list);
}
