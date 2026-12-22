(function initStoryMode(){
  const CHAPTERS = [
    { id:0, t:'Глава 1: Первый эфир', d:'Разгонись до 100+ км/ч и держись 25 сек.', r:250,
      lines:['Оператор: Камера пишет! Венсус, давай газ до сотки!', 'Венсус: Погнали! Главное — не слететь на повороте!'],
      ok:s=>s.t100>=25, pr:s=>`Эфир: ${Math.floor(s.t100)}/25 сек` },
    { id:1, t:'Глава 2: Рейд на депо', d:'Отобей 2 охранников после стоп-крана.', r:500,
      lines:['Оператор: Внимание, впереди депо! Охрана уже наготове!', 'Венсус: Пусть тормозят — встанем и отобьёмся!'],
      ok:s=>s.kicks>=2, pr:s=>`Отбито охраны: ${s.kicks}/2` },
    { id:2, t:'Глава 3: Ледяной перевал', d:'Набери 145+ км/ч и продержись 30 сек.', r:1000,
      lines:['Оператор: Туннели и ветер! Не забывай вовремя ложиться!', 'Венсус: Вижу знаки! Жмём 145 км/ч!'],
      ok:s=>s.t145>=30, pr:s=>`Перевал: ${Math.floor(s.t145)}/30 сек` },
    { id:3, t:'Глава 4: Легенда 700', d:'5-й вагон + 40 сек на скорости 160+ км/ч.', r:2500,
      lines:['Оператор: Нас смотрят 100 тысяч человек! Вперёд к рекорду!', 'Венсус: Пятый вагон и полный газ — делаем историю!'],
      ok:s=>s.w5>=40, pr:s=>`Ваг:${g.car}/5 | ${Math.floor(s.w5)}/40 сек` }
  ];
  let stProg = Number(localStorage.getItem('z_story') || 0), curCh = -1, stStat = { t100:0, kicks:0, t145:0, w5:0, done:false };

  const stBtn = document.createElement('button');
  stBtn.className = 'btn';
  stBtn.style.cssText = 'position:fixed;top:148px;left:14px;background:linear-gradient(135deg,#7c3aed,#db2777);border:1px solid #f0abfc;pointer-events:auto';
  stBtn.textContent = '📖 Сюжет';
  document.getElementById('lobby')?.appendChild(stBtn);

  const stScr = document.createElement('div');
  stScr.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(9,13,22,0.95);z-index:55;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px';
  document.body.appendChild(stScr);
  function openStory(){
    stScr.innerHTML = `<div style="font-size:20px;font-weight:900;color:#f0abfc">📖 СЮЖЕТНАЯ КАМПАНИЯ</div>`;
    CHAPTERS.forEach((c, i) => {
      const lock = i > stProg, card = document.createElement('div');
      card.style.cssText = 'background:#1e293b;padding:10px;border-radius:12px;width:90%;max-width:340px;border:1px solid #475569';
      card.innerHTML = `<b>${lock?'🔒 ':''}${c.t}</b><div style="font-size:12px;color:#cbd5e1;margin:4px 0">${c.d}</div>
        <button class="btn" style="background:${lock?'#475569':'#10b981'};padding:6px 14px">${lock?'Закрыто':'▶ Играть (+'+c.r+'💎)'}</button>`;
      if(!lock) card.querySelector('button').onclick = () => {
        curCh = i; stStat = { t100:0, kicks:0, t145:0, w5:0, done:false };
        stScr.style.display = 'none'; startGame(false, -1);
      };
      stScr.appendChild(card);
    });
    const cl = document.createElement('button'); cl.className = 'btn'; cl.style.background = '#ef4444'; cl.textContent = 'Закрыть';
    cl.onclick = () => stScr.style.display = 'none'; stScr.appendChild(cl); stScr.style.display = 'flex';
  }
  stBtn.onclick = openStory;
  const dlg = document.createElement('div');
  dlg.style.cssText = 'display:none;position:fixed;top:48px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);border:2px solid #f0abfc;border-radius:12px;padding:8px 14px;width:90%;max-width:340px;font-size:12px;z-index:47;text-align:center';
  document.body.appendChild(dlg);

  document.getElementById('kickBtn')?.addEventListener('click', () => { if(g.play && curCh >= 0 && g.pose === 0) stStat.kicks++; });

  let lt = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(0.1, (now - lt) / 1000); lt = now;
    if(!g.play || curCh < 0 || g.intro > 0){ dlg.style.display = 'none'; return; }
    const C = CHAPTERS[curCh];
    if(!stStat.done){
      if(g.spd >= 100) stStat.t100 += dt;
      if(g.spd >= 145) stStat.t145 += dt;
      if(g.car >= 5 && g.spd >= 160) stStat.w5 += dt;
      const line = C.lines[Math.floor(now / 4000) % C.lines.length];
      dlg.innerHTML = `<div style="color:#f0abfc;font-weight:800">${C.t} (${C.pr(stStat)})</div><div style="color:#fff;margin-top:3px">💬 ${line}</div>`;
      dlg.style.display = 'block';
      if(C.ok(stStat)){
        stStat.done = true; save.coins += C.r; saveGame();
        if(curCh === stProg && stProg < 3){ stProg++; localStorage.setItem('z_story', stProg); }
      }
    } else {
      dlg.innerHTML = `<b style="color:#10b981">🏆 ${C.t} ПРОЙДЕНА! (+${C.r}💎)</b>`;
    }
  }, 150);
})();
(function makeStoryHorizontalCards(){
  // 1. Прячем дублирующую кнопку "📖 Сюжет" слева и привязываем выбор глав к главной зелёной кнопке
  document.querySelectorAll('#lobby button').forEach(b => {
    if(b.textContent.includes('Сюжет')) b.style.display = 'none';
  });

  const playB = document.getElementById('playBtn');
  if(playB){
    playB.onclick = () => {
      document.querySelectorAll('#lobby button').forEach(b => {
        if(b.textContent.includes('Сюжет')) b.click();
      });
    };
  }

  // 2. Перестраиваем список глав из столбика в горизонтальный ряд карточек со свайпом
  setInterval(() => {
    const scr = Array.from(document.querySelectorAll('div')).find(d => d.innerHTML.includes('СЮЖЕТНАЯ КАМПАНИЯ') && d.style.display === 'flex');
    if(!scr || scr.dataset.rowDone) return;
    scr.dataset.rowDone = '1';

    const title = scr.firstElementChild;
    const closeBtn = scr.lastElementChild;
    const cards = Array.from(scr.children).filter(el => el !== title && el !== closeBtn);

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:row;gap:12px;overflow-x:auto;width:94%;max-width:680px;padding:10px 6px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch';

    cards.forEach(c => {
      c.style.cssText = 'flex:0 0 215px;scroll-snap-align:center;background:#1e293b;padding:14px;border-radius:16px;border:2px solid #475569;display:flex;flex-direction:column;justify-content:space-between;min-height:165px;text-align:left';
      row.appendChild(c);
    });

    scr.insertBefore(row, closeBtn);
  }, 100);
})();
