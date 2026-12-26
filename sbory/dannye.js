/* Данные и счёт прототипа. Всё вымышлено. Работает и на странице, и в node (test.js). */
(function (g) {
  'use strict';

  // Сомов за одну единицу валюты, курс на 26.12.2026
  const KURS = { KGS: 1, USD: 87.45, KZT: 87.45 / 463.77 };
  const ZNAK = { KGS: 'сом', USD: '$', KZT: '₸' };
  const SUMMY = { KGS: [200, 500, 1000, 3000], USD: [5, 10, 25, 50], KZT: [1000, 2500, 5000, 15000] };
  const MAKS = { KGS: 1000000, USD: 12000, KZT: 5500000 };

  const SBORY = [
    {
      id: 'aidana', imya: 'Айдана', komu: 'Айдане', kogo: 'Айданы', korotko: 'операция на сердце',
      zag: 'Айдане нужна операция на сердце',
      text: 'Айдане 6 лет, она живёт в Оше и осенью собирается в первый класс. У неё порок сердца, операцию назначили на март. Клиника ждёт оплату заранее, поэтому собираем сейчас.',
      cel: 1400000, bylo: 612400, lyudi: 489,
      oplacheno: [['19 декабря', 'Анализы и дорога', 61500], ['12 декабря', 'Обследование', 84000]]
    },
    {
      id: 'timur', imya: 'Тимур', komu: 'Тимуру', kogo: 'Тимура', korotko: 'слуховые аппараты',
      zag: 'Тимур услышит маму со слуховыми аппаратами',
      text: 'Тимуру 9 лет, он из Каракола. Слух пропадает, на уроках он читает по губам. Нужны два аппарата и настройка у врача, осталось совсем немного.',
      cel: 260000, bylo: 201300, lyudi: 212,
      oplacheno: [['8 декабря', 'Приём и подбор', 12800]]
    },
    {
      id: 'adel', imya: 'Адель', komu: 'Адель', kogo: 'Адель', korotko: 'реабилитация',
      zag: 'Адель учится ходить, нужен курс реабилитации',
      text: 'Адель 3 года, она из Нарына. После первого курса она стоит у опоры и делает шаги за руку. Врачи советуют второй курс без перерыва.',
      cel: 480000, bylo: 96700, lyudi: 104,
      oplacheno: [['2 декабря', 'Первый курс', 140000]]
    }
  ];

  // Ссылки с историей. Их суммы уже сидят внутри bylo у сборов.
  const SSYLKI = [
    { kod: 'nurbek', imya: 'Нурбек', sbor: 'aidana', otkryli: 214, pomogli: 31, sobrano: 48600 },
    { kod: 'klass-11-b', imya: 'Класс 11 Б', sbor: 'aidana', otkryli: 158, pomogli: 22, sobrano: 36200 },
    { kod: 'gulzat', imya: 'Гүлзат', sbor: 'timur', otkryli: 96, pomogli: 17, sobrano: 21400 },
    { kod: 'kofeinya', imya: 'Кофейня у парка', sbor: 'adel', otkryli: 73, pomogli: 9, sobrano: 12300 },
    { kod: 'ruslan', imya: 'Руслан', sbor: 'timur', otkryli: 40, pomogli: 2, sobrano: 1500 }
  ];

  // Последние пожертвования, минут назад. Тоже уже внутри bylo.
  const NEDAVNO = [
    [12, 'aidana', '', 500, 'KGS', 'nurbek'], [41, 'aidana', 'Асель', 20, 'USD', ''],
    [66, 'aidana', 'Данияр', 5000, 'KZT', 'klass-11-b'], [128, 'aidana', '', 1000, 'KGS', 'nurbek'],
    [190, 'aidana', 'Мээрим', 300, 'KGS', 'nurbek'], [25, 'timur', 'Айбек', 1000, 'KGS', 'gulzat'],
    [88, 'timur', '', 200, 'KGS', ''], [240, 'timur', 'Жанна', 2500, 'KZT', 'gulzat'],
    [53, 'adel', '', 500, 'KGS', 'kofeinya'], [170, 'adel', 'Бакыт', 10, 'USD', ''], [305, 'adel', '', 1000, 'KGS', 'kofeinya']
  ];

  const novoe = () => ({ ssylki: [], dengi: [], otkryli: {}, moya: '' });
  const sbor = id => SBORY.find(s => s.id === id) || SBORY[0];
  const vSom = (summa, val) => Math.round(summa * KURS[val]);
  const chislo = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const dengi = (summa, val) => val === 'USD' ? '$' + chislo(summa) : chislo(summa) + '\u00a0' + ZNAK[val];

  // 1 человек, 2 человека, 5 человек
  function forma(n, odin, dva, pyat) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return pyat;
    return b === 1 ? odin : b > 1 && b < 5 ? dva : pyat;
  }

  const summa = (a, f) => a.reduce((s, x) => s + f(x), 0);

  function itogSbora(st, id) {
    const s = sbor(id), d = st.dengi.filter(x => x.sbor === s.id);
    const sobrano = s.bylo + summa(d, x => x.som);
    return { sobrano, lyudi: s.lyudi + d.length, ostalos: Math.max(0, s.cel - sobrano), dolya: Math.min(1, sobrano / s.cel) };
  }

  const vseSsylki = st => SSYLKI.concat(st.ssylki);
  const ssylka = (st, kod) => vseSsylki(st).find(x => x.kod === kod);

  function itogSsylki(st, kod) {
    const l = ssylka(st, kod); if (!l) return null;
    const d = st.dengi.filter(x => x.kod === kod);
    return { otkryli: (l.otkryli || 0) + (st.otkryli[kod] || 0), pomogli: (l.pomogli || 0) + d.length, sobrano: (l.sobrano || 0) + summa(d, x => x.som) };
  }

  const BUKVY = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ң: 'n', ө: 'o', ү: 'u', ұ: 'u', қ: 'k', ғ: 'g', ә: 'a', і: 'i', һ: 'h' };

  function kodIzImeni(st, imya) {
    const k = [...imya.toLowerCase()].map(c => c in BUKVY ? BUKVY[c] : /[a-z0-9]/.test(c) ? c : '-').join('').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'drug';
    if (!ssylka(st, k)) return k;
    let n = 2; while (ssylka(st, k + '-' + n)) n++;
    return k + '-' + n;
  }

  function novayaSsylka(st, imya, sborId, kod) {
    const chisto = String(imya).replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!chisto) return null;
    const l = { kod: kod || kodIzImeni(st, chisto), imya: chisto, sbor: sbor(sborId).id };
    st.ssylki.push(l);
    return l;
  }

  function otkryli(st, kod) { if (ssylka(st, kod)) st.otkryli[kod] = (st.otkryli[kod] || 0) + 1; }

  function pozhertvovat(st, p) {
    const s = Math.round(Number(p.summa));
    if (!KURS[p.val] || !(s >= 1) || s > MAKS[p.val]) return null;
    const d = { t: p.t, sbor: sbor(p.sbor).id, imya: String(p.imya || '').trim().slice(0, 40), summa: s, val: p.val, som: vSom(s, p.val), kod: ssylka(st, p.kod) ? p.kod : '' };
    st.dengi.unshift(d);
    return d;
  }

  // Свежие сверху: сначала то, что сделали в прототипе, потом история
  function lenta(st, f, sejchas) {
    const staroe = NEDAVNO.map(([min, sb, imya, s, val, kod]) => ({ t: sejchas - min * 60000, sbor: sb, imya, summa: s, val, som: vSom(s, val), kod }));
    return st.dengi.concat(staroe).filter(f || (() => true)).sort((a, b) => b.t - a.t);
  }

  function svodka(st) {
    const stroki = vseSsylki(st).map(l => Object.assign({ kod: l.kod, imya: l.imya, sbor: l.sbor }, itogSsylki(st, l.kod))).sort((a, b) => b.sobrano - a.sobrano || b.otkryli - a.otkryli);
    const vse = SBORY.map(s => itogSbora(st, s.id));
    const sobrano = summa(vse, x => x.sobrano), lyudi = summa(vse, x => x.lyudi);
    return { stroki, sobrano, lyudi, sami: { pomogli: lyudi - summa(stroki, x => x.pomogli), sobrano: sobrano - summa(stroki, x => x.sobrano) } };
  }

  // Точка с запятой и метка в начале, чтобы Excel сразу разложил по столбцам
  function csv(st, sejchas) {
    const yach = v => { let s = String(v); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const d2 = n => String(n).padStart(2, '0');
    const data = t => { const d = new Date(t); return `${d2(d.getDate())}.${d2(d.getMonth() + 1)}.${d.getFullYear()} ${d2(d.getHours())}:${d2(d.getMinutes())}`; };
    const st2 = lenta(st, null, sejchas).map(x => [data(x.t), sbor(x.sbor).imya, x.imya || 'без имени', x.summa, ZNAK[x.val], x.som, x.kod ? ssylka(st, x.kod).imya : 'без ссылки']);
    return '\ufeff' + [['Дата', 'Сбор', 'Кто помог', 'Сумма', 'Валюта', 'В сомах', 'По чьей ссылке']].concat(st2).map(r => r.map(yach).join(';')).join('\r\n');
  }

  g.Dannye = { KURS, ZNAK, SUMMY, MAKS, SBORY, SSYLKI, novoe, sbor, vSom, chislo, dengi, forma, itogSbora, itogSsylki, ssylka, novayaSsylka, otkryli, pozhertvovat, lenta, svodka, csv };
})(typeof window !== 'undefined' ? window : globalThis);
