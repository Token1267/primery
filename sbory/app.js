'use strict';
const D = window.Dannye, KLYUCH = 'sbory-prototip-1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ekran = $('#ekran'), bank = $('#bank');
const nazvanie = 'Ваш фонд';
$('#fond').textContent = nazvanie;
document.title = nazvanie + ', прототип платформы сборов';

let st = prochitat();
const vybor = { val: 'KGS', summa: 500, svoya: '', imya: '' };
let proshlyi = '', svezhee = 0;

function prochitat() {
  try { return Object.assign(D.novoe(), JSON.parse(localStorage.getItem(KLYUCH) || '{}')); } catch (e) { return D.novoe(); }
}
function sohranit() { try { localStorage.setItem(KLYUCH, JSON.stringify(st)); } catch (e) { /* частный режим: живём до закрытия вкладки */ } }

function put() {
  const [p, q] = location.hash.replace(/^#\/?/, '').split('?'), [str, id] = p.split('/'), u = new URLSearchParams(q || '');
  return { str: ['sbor', 'ssylka', 'kabinet', 'fond'].includes(str) ? str : 'sbor', id: D.sbor(id).id, kod: id || '', ot: u.get('ot') || '', i: u.get('i') || '' };
}
const adres = l => `${location.href.split('#')[0]}#/sbor/${l.sbor}?ot=${encodeURIComponent(l.kod)}&i=${encodeURIComponent(l.imya)}`;
const lyudi = n => D.chislo(n) + '\u00a0' + D.forma(n, 'человек', 'человека', 'человек');

function davno(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'только что';
  if (m < 60) return `${m} ${D.forma(m, 'минуту', 'минуты', 'минут')} назад`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} ${D.forma(h, 'час', 'часа', 'часов')} назад` : new Date(t).toLocaleDateString('ru', { day: 'numeric', month: 'long' });
}
const spisok = (a, chya) => `<ul class="lenta">${a.map(x => `<li${x.t === svezhee ? ' class="novoe"' : ''}><b>${esc(x.imya || 'Без имени')}</b><small>${davno(x.t)}${chya && x.kod ? ', по ссылке ' + esc(D.ssylka(st, x.kod).imya) : ''}</small><span class="skolko cifra">${D.dengi(x.summa, x.val)}</span></li>`).join('')}</ul>`;

/* Сбор */
function ekranSbor(p) {
  const s = D.sbor(p.id), i = D.itogSbora(st, s.id), l = p.ot && D.ssylka(st, p.ot), li = l && D.itogSsylki(st, l.kod);
  return `<nav class="deti" aria-label="Сборы">${D.SBORY.map(x => `<a href="#/sbor/${x.id}"${x.id === s.id ? ' aria-current="page"' : ''}>${x.imya}</a>`).join('')}</nav>
  <div class="sbor">
    <div class="zag">
      ${l ? `<p class="pozval">Вы пришли по ссылке: <b>${esc(l.imya)}</b>. ${li.sobrano ? `По ней уже собрали ${D.dengi(li.sobrano, 'KGS')}.` : 'Станьте первым, кто поможет по ней.'}</p>` : ''}
      <h1>${s.zag}</h1>
    </div>
    <figure class="risunok">${window.Risunki[s.id]}<figcaption>Здесь будет фото, с согласия родителей</figcaption></figure>
    <div class="kolonka">
      <form class="pomoch" id="pomoch" novalidate>
        <p class="sobrano cifra" data-schet="sbor-${s.id}" data-do="${i.sobrano}">${D.dengi(i.sobrano, 'KGS')}</p>
        <p class="iz">из ${D.dengi(s.cel, 'KGS')}, ${i.ostalos ? 'осталось ' + D.dengi(i.ostalos, 'KGS') : 'собрали всё'}</p>
        <div class="polosa" role="img" aria-label="Собрано ${Math.floor(i.dolya * 100)}%"><i style="--d:${i.dolya}"></i></div>
        <p class="iz">Помогли ${lyudi(i.lyudi)}</p>
        <fieldset><legend class="tiho">Валюта</legend><div class="valyuta">${Object.keys(D.KURS).map(v => `<label><input type="radio" name="val" value="${v}"${v === vybor.val ? ' checked' : ''}><span>${D.ZNAK[v]}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend class="tiho">Сумма</legend><div class="summy" id="summy">${knopkiSumm()}</div></fieldset>
        <div class="polya"><label class="pole"><span>Своя сумма</span><input id="svoya" inputmode="numeric" autocomplete="off" maxlength="9" value="${esc(vybor.svoya)}"></label>
        <label class="pole"><span>Имя, если хотите</span><input id="imya" autocomplete="off" maxlength="40" value="${esc(vybor.imya)}"></label></div>
        <p class="oshibka" id="oshibka" role="alert" hidden></p>
        <button class="glavnaya cifra" id="knopka">${nadpis()}</button>
        <p class="melko">Спишем ровно столько, сколько вы выбрали. Номер карты вводят на странице банка, фонд его не видит.</p>
      </form>
    </div>
    <p class="rasskaz">${s.text}</p>
    <div class="niz">
      <section class="drug"><h2>Можно помочь и без денег</h2><p>Сделайте свою ссылку и отправьте друзьям. Вам будет видно, сколько человек пришло и сколько они собрали.</p><a class="vtoraya" href="#/ssylka">Сделать свою ссылку</a></section>
      <section><h2>Последние пожертвования</h2>${spisok(D.lenta(st, x => x.sbor === s.id, Date.now()).slice(0, 6), true)}</section>
      <section><h2>Что уже оплачено</h2><ul class="lenta">${s.oplacheno.map(([d, z, n]) => `<li><b>${z}</b><small>${d}</small><span class="skolko cifra">${D.dengi(n, 'KGS')}</span></li>`).join('')}</ul></section>
    </div>
  </div>`;
}
const knopkiSumm = () => D.SUMMY[vybor.val].map(n => `<label><input type="radio" name="summa" value="${n}"${!vybor.svoya && n === vybor.summa ? ' checked' : ''}><span class="cifra">${D.dengi(n, vybor.val)}</span></label>`).join('');
const skolko = () => vybor.svoya ? Number(vybor.svoya) : vybor.summa;
const nadpis = () => skolko() >= 1 ? `Помочь на ${D.dengi(skolko(), vybor.val)}` : 'Помочь';

/* Своя ссылка */
function ekranSsylka() {
  const l = st.moya && D.ssylka(st, st.moya);
  return `<div class="uzko"><h1>Соберите вместе с друзьями</h1><p>Выберите, кому помочь, и напишите имя или название команды. Ссылка появится сразу.</p>
  <form id="novaya" novalidate><fieldset class="komu"><legend class="tiho">Кому помочь</legend>${D.SBORY.map((s, n) => `<label><input type="radio" name="komu" value="${s.id}"${(l ? l.sbor === s.id : !n) ? ' checked' : ''}><span>${s.imya} <small>${s.korotko}</small></span></label>`).join('')}</fieldset>
  <label class="pole"><span>Имя или команда</span><input id="ch" autocomplete="off" maxlength="40" placeholder="Например, Класс 11 Б"></label><p class="oshibka" id="oshibka" role="alert" hidden></p>
  <button class="${l ? 'vtoraya' : 'glavnaya'}">${l ? 'Сделать ещё одну' : 'Получить ссылку'}</button><p class="melko">В прототипе вход не нужен. В готовой версии вход по номеру телефона.</p></form>
  ${l ? `<section class="moya" id="moya"><h2>Ссылка готова: ${esc(l.imya)}</h2>${blokSsylki(l)}<a class="vtoraya" href="#/kabinet">Открыть кабинет</a></section>` : ''}</div>`;
}
function blokSsylki(l) {
  const u = adres(l), t = `Пример из прототипа, сбор ненастоящий. ${D.sbor(l.sbor).zag}. Помочь можно по моей ссылке: ${u}`;
  return `<p class="adres" id="adres">${esc(nazvanie.toLowerCase().replace(/\s+/g, '-'))}/${l.sbor}/${esc(l.kod)}</p>
  <button type="button" class="glavnaya" data-kopiya="${esc(u)}">Скопировать ссылку</button>
  <a class="vtoraya" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">Отправить в WhatsApp</a>
  <a class="vtoraya" href="${esc(u)}" target="_blank">Открыть, как увидит друг</a>
  <p class="melko">В прототипе счёт идёт только в этом браузере, с чужого телефона цифры сюда не дойдут. В готовой версии дойдут от всех.</p>`;
}

/* Кабинет того, кто позвал */
function ekranKabinet(p) {
  const l = D.ssylka(st, p.kod) || D.ssylka(st, st.moya) || D.SSYLKI[0], svoya = l.kod === st.moya, i = D.itogSsylki(st, l.kod), s = D.sbor(l.sbor), n = Math.min(i.otkryli, 400), da = i.otkryli ? Math.round(Math.min(i.pomogli, i.otkryli) * n / i.otkryli) : 0;
  let t = ''; for (let k = 0; k < n; k++) t += Math.floor((k + 1) * da / n) > Math.floor(k * da / n) ? '<i class="da"></i>' : '<i></i>';
  const a = D.lenta(st, x => x.kod === l.kod, Date.now()).slice(0, 8);
  return `${svoya ? '' : `<p class="pozval" style="margin-bottom:22px">Так видит свои цифры тот, кто поделился ссылкой. <a href="#/ssylka">Сделайте свою</a>, и здесь будут ваши.</p>`}
  <div class="kab"><div><h1>${esc(l.imya)}: <span class="cifra" data-schet="kab-${esc(l.kod)}" data-do="${i.sobrano}">${D.dengi(i.sobrano, 'KGS')}</span></h1>
  <p class="itog">${i.otkryli ? `Ссылку открыли <b>${D.chislo(i.otkryli)} ${D.forma(i.otkryli, 'раз', 'раза', 'раз')}</b>, пожертвований <b>${D.chislo(i.pomogli)}</b>. Всё пошло ${s.komu}: ${s.korotko}.` : `Ссылку пока никто не открыл. Отправьте её друзьям, деньги пойдут ${s.komu}.`}</p>
  ${n ? `<div class="tochki" aria-hidden="true">${t}</div><p class="legenda"><span>открыли ссылку</span><span class="da">и помогли</span></p>` : ''}
  <section style="margin-top:36px"><h2>Кто помог</h2>${a.length ? spisok(a) : '<p class="iz">Здесь появятся имена и суммы.</p>'}</section></div>
  <section class="moya"><h2>Ссылка</h2>${blokSsylki(l)}</section></div>`;
}

/* Кабинет фонда */
function ekranFond() {
  const v = D.svodka(st);
  return `<h1>Собрали <span class="cifra" data-schet="fond" data-do="${v.sobrano}">${D.dengi(v.sobrano, 'KGS')}</span></h1><p class="itog">Пожертвований <b>${D.chislo(v.lyudi)}</b>, открытых сборов <b>${D.SBORY.length}</b>.</p>
  <ul class="sbory">${D.SBORY.map(s => { const i = D.itogSbora(st, s.id); return `<li><div><a href="#/sbor/${s.id}">${s.imya}</a><span class="cifra">${D.dengi(i.sobrano, 'KGS')}, ${i.ostalos ? 'осталось ' + D.dengi(i.ostalos, 'KGS') : 'собрали всё'}</span></div><div class="polosa" role="img" aria-label="Собрано ${Math.floor(i.dolya * 100)}%"><i style="--d:${i.dolya}"></i></div></li>`; }).join('')}</ul>
  <section style="margin-top:40px"><h2>Кто сколько привёл</h2><table><thead><tr><th>По чьей ссылке</th><th>Открыли</th><th>Помогли</th><th>Собрали</th></tr></thead><tbody>
  ${v.stroki.map(x => `<tr><td><b><a href="#/kabinet/${esc(x.kod)}">${esc(x.imya)}</a>${x.kod === st.moya ? '<span class="vy">вы</span>' : ''}</b><small>${D.sbor(x.sbor).imya}<span class="uzkaya">, открыли&nbsp;${D.chislo(x.otkryli)}, помогли&nbsp;${D.chislo(x.pomogli)}</span></small></td><td class="cifra tolko-shir">${D.chislo(x.otkryli)}</td><td class="cifra tolko-shir">${D.chislo(x.pomogli)}</td><td class="cifra">${D.dengi(x.sobrano, 'KGS')}</td></tr>`).join('')}
  <tr><td><b>Пришли сами</b><small>без ссылки<span class="uzkaya">, помогли ${D.chislo(v.sami.pomogli)}</span></small></td><td class="tolko-shir"></td><td class="cifra tolko-shir">${D.chislo(v.sami.pomogli)}</td><td class="cifra">${D.dengi(v.sami.sobrano, 'KGS')}</td></tr></tbody></table>
  <div style="max-width:380px"><button type="button" class="glavnaya" id="excel">Скачать отчёт для Excel</button><p class="melko">Каждое пожертвование отдельной строкой: дата, сбор, сумма, валюта и по чьей ссылке пришёл человек. В прототипе последние записи.</p></div></section>`;
}

/* Оплата, ненастоящая */
function otkrytBank(p) {
  const s = D.sbor(p.sbor), l = D.ssylka(st, p.kod);
  bank.innerHTML = `<h2 id="bank-zag">Страница банка</h2><p class="skolko-platit cifra">${D.dengi(p.summa, p.val)}</p>${p.val === 'KGS' ? '' : `<p class="iz cifra">это ${D.dengi(D.vSom(p.summa, p.val), 'KGS')}</p>`}
  <p>В готовой версии здесь откроется защищённая страница банка с картой и кодом. В прототипе вводить ничего не надо, деньги не спишутся.</p>
  <button type="button" class="glavnaya" id="oplatit">Представим, что оплатили</button><button type="button" class="vtoraya" id="otmena">Назад</button>`;
  $('#otmena').onclick = () => bank.close();
  $('#oplatit').onclick = e => {
    e.target.disabled = true; e.target.textContent = 'Банк проводит платёж';
    setTimeout(() => {
      st = prochitat();
      const d = D.pozhertvovat(st, { ...p, t: Date.now() }); sohranit();
      if (!d) return bank.close();
      svezhee = d.t; vybor.svoya = ''; vybor.imya = ''; narisovat(true);
      $('#vsluh').textContent = `Спасибо, ${D.dengi(d.summa, d.val)} в сборе ${s.kogo}`;
      bank.innerHTML = `<h2 id="bank-zag">Спасибо!</h2><p class="skolko-platit cifra">${D.dengi(d.summa, d.val)}</p><p>Деньги в сборе ${s.kogo}.${l ? ` В кабинете у «${esc(l.imya)}» они уже видны.` : ''}</p>
      <a class="glavnaya" href="${l ? '#/kabinet/' + esc(l.kod) : '#/ssylka'}">${l ? 'Посмотреть кабинет' : 'Позвать друзей'}</a><button type="button" class="vtoraya" id="otmena">Вернуться к сбору</button>`;
      $('#otmena').onclick = () => bank.close(); $('.glavnaya', bank).onclick = () => bank.close(); $('.glavnaya', bank).focus();
    }, 850);
  };
  bank.showModal();
}

/* Числа не прыгают, а досчитывают */
const bylo = {};
function schet() {
  const tiho = matchMedia('(prefers-reduced-motion:reduce)').matches;
  ekran.querySelectorAll('[data-schet]').forEach(el => {
    const k = el.dataset.schet, kon = +el.dataset.do, nach = bylo[k]; bylo[k] = kon;
    if (nach === undefined || nach === kon || tiho) return;
    const t0 = performance.now(), shag = t => { const x = Math.min(1, (t - t0) / 900), y = 1 - Math.pow(1 - x, 3); el.textContent = D.dengi(nach + (kon - nach) * y, 'KGS'); if (x < 1 && el.isConnected) requestAnimationFrame(shag); };
    requestAnimationFrame(shag);
  });
}

function narisovat(naMeste) {
  const p = put(), klyuch = p.str + p.id + (p.str === 'kabinet' ? p.kod : '');
  if (p.str === 'sbor' && p.ot) {
    if (!D.ssylka(st, p.ot) && p.i) { D.novayaSsylka(st, p.i, p.id, p.ot.slice(0, 32)); sohranit(); }
    if (D.ssylka(st, p.ot) && !sessionStorage.getItem('otkryl-' + p.ot)) { sessionStorage.setItem('otkryl-' + p.ot, '1'); D.otkryli(st, p.ot); sohranit(); }
  }
  ekran.innerHTML = { sbor: ekranSbor, ssylka: ekranSsylka, kabinet: ekranKabinet, fond: ekranFond }[p.str](p);
  document.querySelectorAll('.pult a').forEach(a => a.dataset.str === p.str ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  schet();
  if (!naMeste && klyuch !== proshlyi) { scrollTo(0, 0); if (proshlyi) ekran.focus({ preventScroll: true }); }
  proshlyi = klyuch;
}
function oshibka(t) { const o = $('#oshibka'); o.textContent = t; o.hidden = !t; }

ekran.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'val') { vybor.val = t.value; vybor.summa = D.SUMMY[t.value][1]; vybor.svoya = ''; $('#svoya').value = ''; $('#summy').innerHTML = knopkiSumm(); }
  else if (t.name === 'summa') { vybor.summa = +t.value; vybor.svoya = ''; $('#svoya').value = ''; }
  else if (t.id === 'svoya') { t.value = vybor.svoya = t.value.replace(/\D/g, '').replace(/^0+/, ''); $('#summy').querySelectorAll('input').forEach(x => { x.checked = !vybor.svoya && +x.value === vybor.summa; }); }
  else if (t.id === 'imya') vybor.imya = t.value;
  else return;
  oshibka(''); $('#knopka').textContent = nadpis();
});
ekran.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'pomoch') {
    const n = skolko();
    if (n > D.MAKS[vybor.val]) return oshibka(`За один раз можно до ${D.dengi(D.MAKS[vybor.val], vybor.val)}`);
    const p = put(); otkrytBank({ sbor: p.id, kod: p.ot, summa: n, val: vybor.val, imya: vybor.imya });
  } else {
    const l = D.novayaSsylka(st, $('#ch').value, new FormData(e.target).get('komu'));
    if (!l) { oshibka('Напишите имя или название команды'); return $('#ch').focus(); }
    st.moya = l.kod; sohranit(); narisovat(true); $('#moya').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
});
document.addEventListener('click', async e => {
  const k = e.target.closest('[data-kopiya]');
  if (k) {
    let ok = true;
    try { await navigator.clipboard.writeText(k.dataset.kopiya); }
    catch (x) { const i = document.createElement('textarea'); i.value = k.dataset.kopiya; document.body.append(i); i.select(); ok = document.execCommand('copy'); i.remove(); }
    k.textContent = ok ? 'Скопировано' : 'Не вышло, откройте кнопкой ниже'; setTimeout(() => { k.textContent = 'Скопировать ссылку'; }, 1800);
  }
  if (e.target.id === 'excel') {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([D.csv(st, Date.now())], { type: 'text/csv' })); a.download = 'pozhertvovaniya.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  if (e.target.id === 'kak') { const o = $('#podskazka'); o.hidden = !o.hidden; e.target.setAttribute('aria-expanded', String(!o.hidden)); if (!o.hidden) scrollTo(0, 0); }
  if (e.target.id === 'zanovo') { st = D.novoe(); sohranit(); sessionStorage.clear(); $('#podskazka').hidden = true; $('#kak').setAttribute('aria-expanded', 'false'); location.hash = '#/sbor/aidana'; narisovat(); }
});
bank.addEventListener('close', () => { const k = $('#knopka'); if (k) k.focus({ preventScroll: true }); });
addEventListener('hashchange', () => { if (bank.open) bank.close(); narisovat(); });
/* Друг помог в соседней вкладке: цифры здесь обновятся сами */
addEventListener('storage', e => { if (e.key === KLYUCH) { const ran = st.dengi.length; st = prochitat(); svezhee = st.dengi.length > ran ? st.dengi[0].t : 0; if (!bank.open && put().str !== 'ssylka') narisovat(true); } });
narisovat();
