import { picture } from '../lesson/activities/coin-pictures.js';
import { note } from '../lesson/activities/naira-notes.js';
import { token, wallet } from '../lesson/activities/coin-board.js';
import { playMoney, moneyLabel } from '../lesson/activities/money-models.js';
import { matchesMoneyBuild } from './attempt.js';

export function reviewMoney(value) {
  if (value.startsWith('₦')) return note(Number(value.slice(1).replace(',','')));
  if (value.endsWith('k')) return token(value);
  return playMoney(value,'gb');
}

export function drawMoney(box,money) {
  box.classList.add('review-money');
  if (money.coin) box.innerHTML = picture(money.coin);
  if (money.note) box.innerHTML = note(money.note,money.back);
  if (money.goods) box.innerHTML = money.goods.map(([icon,name,value]) =>
    `<div><span aria-hidden="true">${icon}</span>${name}<strong>${value}</strong></div>`).join('');
  if (money.toys) box.innerHTML = ['🧸','🐰','🐶','🐻'].slice(0,money.toys).map(icon=>`<span>${icon}</span>`).join('');
  if (money.wallets) box.innerHTML = money.wallets.map((values,i) =>
    wallet(values.map(n=>n+'k'),money.wallets.length===1?'':['Ada','Tobi'][i])).join('');
}

export function basketMatches(items, selected, price) {
  return selected.length===2 && selected[0]!==selected[1] &&
    items[selected[0]].value + items[selected[1]].value === price;
}

export function moneyTask({question,content,add,button,submit}) {
  const {payment,basket} = question;
  const choices = add('div','');
  choices.className = 'choices review-shop';
  const display = add('strong','');
  display.className = 'review-till';
  display.setAttribute('aria-live','polite');
  const controls = add('div','');
  controls.className = 'choices';
  const picked = [];
  if (payment) {
    const label = n => moneyLabel(payment.code,n);
    const buttons = payment.values.map(value => {
      const tile = button('',()=>{ picked.push(value); update(); },choices);
      tile.setAttribute('aria-label',label(value));
      tile.innerHTML = reviewMoney(label(value));
      if (payment.code==='ng') add('b',label(value),tile);
      return tile;
    });
    const undo = button('Undo',()=>{ picked.pop(); update(); },controls);
    const check = button('Check my payment',()=>{
      submit(matchesMoneyBuild(picked.join('+'),payment) ? question.answer : '');
    },controls,'primary');
    function update() {
      const sum = picked.reduce((a,b)=>a+b,0);
      display.textContent = picked.length ? picked.map(label).join(' + ') : 'Till is empty';
      undo.disabled = check.disabled = !picked.length;
      buttons.forEach(tile=>{tile.disabled = sum > payment.target;});
    }
    return update();
  }

  const tiles = basket.items.map(({icon,value},i)=>{
    const tile = button('',()=>{
      const index = picked.indexOf(i);
      if (index===-1) picked.push(i);
      else picked.splice(index,1);
      update();
    },choices);
    tile.innerHTML = `<span>${icon}</span><b>${value}k</b>`;
    return tile;
  });
  const check = button('Check my basket',()=>{
    submit(basketMatches(basket.items,picked,basket.price) ? question.answer : '');
  },controls,'primary');
  function update() {
    check.disabled = picked.length!==2;
    tiles.forEach((tile,i)=>{
      tile.setAttribute('aria-pressed',String(picked.includes(i)));
      tile.disabled = picked.length===2 && !picked.includes(i);
    });
    display.textContent = picked.length ? picked.map(i=>basket.items[i].value+'k').join(' + ') : 'Basket is empty';
  }
  update();
}
