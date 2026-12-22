const hub = document.getElementById('lobby');
if(hub){
  hub.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none';
  if(hub.firstElementChild) hub.firstElementChild.style.display = 'none';
}
const posMap = {
  playBtn: 'position:fixed;right:16px;bottom:18px;padding:16px 24px;font-size:16px;box-shadow:0 6px 20px rgba(16,185,129,0.5);pointer-events:auto',
  balTxt: 'position:fixed;top:14px;left:14px;pointer-events:auto',
  locBtn: 'position:fixed;top:14px;right:14px;pointer-events:auto',
  lvlOpenBtn: 'position:fixed;top:56px;left:14px;pointer-events:auto',
  freeBtn: 'position:fixed;top:102px;left:14px;pointer-events:auto',
  shopBtn: 'position:fixed;left:14px;bottom:64px;pointer-events:auto',
  promoBtn: 'position:fixed;left:14px;bottom:18px;pointer-events:auto'
};
Object.entries(posMap).forEach(([k, css]) => { const e = document.getElementById(k); if(e) e.style.cssText += ';' + css; });

// Сглаживаем квадратные руки, ноги и туловище всех персонажей (делаем округлыми с чётким контуром)
[vens, oper, guard].forEach(ch => {
  ch.g.traverse(o => {
    if(o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry'){
      const p = o.geometry.parameters;
      if(p.height >= 0.42 && p.width <= 0.5 && p.depth <= 0.35){
        o.geometry.dispose();
        o.geometry = new THREE.CylinderGeometry(p.width * 0.48, p.width * 0.45, p.height, 12);
        o.children.slice().forEach(c => { if(c.isLineSegments) o.remove(c); });
        o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.5 })));
      }
    }
  });
});

// Строим уютный домик с вырезами досок, лесом за окном и живым огнём в печке
const cab = new THREE.Group(); cab.position.set(0, 30, 0); scn.add(cab);
const m = (col, em=0, op=1) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, emissive: em, emissiveIntensity: em ? 0.85 : 0, transparent: op < 1, opacity: op });
const box = (w, h, d, mat, x, y, z, edge=true) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z);
  if(edge) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), new THREE.LineBasicMaterial({ color: 0x1c0a00, transparent: true, opacity: 0.45 })));
  cab.add(o); return o;
};

// Пол, потолок и коврик
box(8, 0.2, 7, m(0x78350f), 0, 0, 0);
box(8, 0.2, 7, m(0x451a03), 0, 4, 0);
box(3.2, 0.04, 2.4, m(0xb91c1c), 0.3, 0.11, 0.2);

// Стены из отдельных досок с реальными зазорами и вырезом под окно!
const seamM = m(0x290f02);
for(let y = 0.25; y < 3.9; y += 0.45){
  // Боковые стены из досок с тёмными стыками
  box(0.2, 0.41, 7, m(0x78350f), -3.9, y, 0);
  box(0.2, 0.04, 7, seamM, -3.88, y + 0.225, 0, false);
  box(0.2, 0.41, 7, m(0x78350f), 3.9, y, 0);
  box(0.2, 0.04, 7, seamM, 3.88, y + 0.225, 0, false);

  // Задняя стена с настоящим сквозным вырезом под окно (x от -2.2 до -0.4, y от 1.5 до 2.9)
  if(y > 1.4 && y < 2.9){
    box(1.8, 0.41, 0.2, m(0x92400e), -3.1, y, -3.4);
    box(4.4, 0.41, 0.2, m(0x92400e), 1.8, y, -3.4);
  } else {
    box(8.0, 0.41, 0.2, m(0x92400e), 0, y, -3.4);
  }
  box(8.0, 0.04, 0.22, seamM, 0, y + 0.225, -3.4, false);
}

// Прозрачное стекло окна, рама и настоящий 3D-лес снаружи
box(1.8, 1.4, 0.04, m(0xbae6fd, 0, 0.28), -1.3, 2.2, -3.38, false);
box(1.9, 0.1, 0.16, m(0x451a03), -1.3, 2.2, -3.35);
box(0.1, 1.5, 0.16, m(0x451a03), -1.3, 2.2, -3.35);

const outSky = box(16, 8, 0.2, m(0x7dd3fc, 0x38bdf8), -1.3, 3.5, -11.5, false);
const outGnd = box(16, 0.2, 9, m(0xf1f5f9), -1.3, 0.2, -7.5, false);
const outTrees = [];
for(let i = 0; i < 10; i++){
  const tx = -4.2 + i * 0.72, tz = -5.0 - (i % 3) * 1.3;
  box(0.16, 1.4, 0.16, m(0x451a03), tx, 0.9, tz, false);
  const cr = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.1, 7), m(0x1e3a5f));
  cr.position.set(tx, 2.3, tz); cab.add(cr); outTrees.push(cr);
}

// Печка с кованой решёткой, углями и анимированными языками пламени
box(1.3, 1.5, 1.2, m(0x1e293b), 2.7, 0.85, -2.4);
box(0.32, 2.5, 0.32, m(0x0f172a), 2.7, 2.7, -2.4);
box(0.76, 0.54, 0.06, m(0x090d16), 2.7, 0.65, -1.78, false);
box(0.64, 0.1, 0.08, m(0x991b1b, 0xef4444), 2.7, 0.43, -1.76, false);
const flames = [0xef4444, 0xf97316, 0xfacc15].map((col, idx) => {
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.15 - idx * 0.02, 0.42 - idx * 0.05, 5), m(col, col));
  fl.position.set(2.53 + idx * 0.17, 0.64, -1.75); cab.add(fl); return fl;
});
[-0.22, 0, 0.22].forEach(dx => box(0.03, 0.52, 0.04, m(0x0f172a), 2.7 + dx, 0.65, -1.72, false));
const cabLight = new THREE.PointLight(0xff8c24, 1.5, 11); cabLight.position.set(1.5, 2.4, -1.2); cab.add(cabLight);

// Стол с ноутбуком, кружкой и кровать
box(1.8, 0.1, 1.1, m(0xb45309), -1.3, 0.95, -1.5);
[[-2.1,-1.95],[-0.5,-1.95],[-2.1,-1.05],[-0.5,-1.05]].forEach(([x,z]) => box(0.12, 0.9, 0.12, m(0x78350f), x, 0.5, z));
box(0.55, 0.35, 0.05, m(0x334155, 0x0284c7), -1.5, 1.18, -1.65);
box(0.16, 0.2, 0.16, m(0xf8fafc), -0.8, 1.1, -1.3);
box(1.5, 0.45, 2.4, m(0x78350f), -2.8, 0.32, 1.1);
box(1.36, 0.2, 2.26, m(0x1d4ed8), -2.8, 0.62, 1.1);
box(1.1, 0.18, 0.55, m(0xf8fafc), -2.8, 0.76, 0.25);

const baseRender = rnd.render.bind(rnd);
rnd.render = function(sc, cm){
  cab.visible = !g.play;
  if(!g.play){
    const t = performance.now() * 0.002;
    flames.forEach((fl, i) => {
      fl.scale.y = 0.8 + Math.sin(t * 5 + i * 2.1) * 0.35;
      fl.position.y = 0.58 + fl.scale.y * 0.08;
    });
    cabLight.intensity = 1.4 + Math.sin(t * 8) * 0.2;
    const isSnow = save.loc === 'snow';
    outSky.material.color.setHex(isSnow ? 0xdbeafe : 0x7dd3fc);
    outGnd.material.color.setHex(isSnow ? 0xf1f5f9 : 0x22c55e);
    outTrees.forEach(c => c.material.color.setHex(isSnow ? 0x1e3a5f : 0x15803d));

    vens.g.position.set(0.4, 30.1, -0.9);
    vens.g.rotation.set(0, -0.55 + Math.sin(t * 0.8) * 0.25, 0);
    vens.legL.rotation.set(0,0,0); vens.legR.rotation.set(0,0,0);
    vens.armL.rotation.set(0, 0, 0.25 + Math.sin(t * 1.5) * 0.2);
    vens.armR.rotation.set(0, 0, -0.25 - Math.cos(t * 1.5) * 0.2);

    oper.g.position.set(-1.95, 29.75, 1.1);
    oper.g.rotation.set(0, 0.35 + Math.cos(t * 0.7) * 0.2, 0);
    oper.legL.rotation.set(0, 0, 1.45); oper.legR.rotation.set(0, 0, 1.45);
    oper.armL.rotation.set(0, 0, 0.8 + Math.sin(t * 2) * 0.15);
    oper.armR.rotation.set(0, 0, 0.9);

    cam.position.set(1.3, 32.35, 3.05);
    cam.lookAt(-0.4, 31.3, -1.2);
  }
  baseRender(sc, cm);
};
(function upgradeInvTable(){
  const INV_COLS = [
    { id:'v', title:'СКИН (Венсус)', items:[
      {k:'default', n:'Классика', p:0, c:0x2563eb, ch:0xf8fafc, pt:0x1e293b},
      {k:'fire', n:'Огненный', p:250, c:0x18181b, ch:0xf97316, pt:0x451a03},
      {k:'cyber', n:'Киберпанк', p:500, c:0x3b0764, ch:0x06b6d4, pt:0x0f172a},
      {k:'oxide', n:'OXIDE ⚡', p:1500, c:0x090d16, ch:0xfacc15, pt:0x171717}
    ]},
    { id:'a', title:'АКСЕССУАР', items:[
      {k:'none', n:'Без акс.', p:0},
      {k:'bag', n:'Рюкзак PRO', p:200, col:0x0284c7},
      {k:'cap', n:'Кепка 700', p:350, col:0xef4444},
      {k:'halo', n:'Неон-нимб', p:800, col:0x22c55e}
    ]},
    { id:'g', title:'СКИН (Охранник)', items:[
      {k:'g_def', n:'Стандарт', p:0, c:0x1e293b, v:0xeab308},
      {k:'g_swat', n:'ОМОН', p:300, c:0x090d16, v:0x1e3a8a},
      {k:'g_gold', n:'Элита', p:600, c:0x78350f, v:0xfacc15},
      {k:'g_snow', n:'Зимний', p:450, c:0x475569, v:0x38bdf8}
    ]},
    { id:'o', title:'СКИН (Оператор)', items:[
      {k:'o_def', n:'Красный', p:0, c:0xdc2626, ch:0x1e293b},
      {k:'o_cam', n:'Хаки', p:250, c:0x3f6212, ch:0x1c1917},
      {k:'o_neon', n:'Неон', p:550, c:0x4c1d95, ch:0x22d3ee},
      {k:'o_pro', n:'Студия', p:900, c:0x0f172a, ch:0xf8fafc}
    ]}
  ];
  const sb = document.getElementById('shopBtn');
  if(sb) sb.innerHTML = '🎒 Инвентарь';
  const sc = document.getElementById('shopScr');
  if(sc) sc.innerHTML = `<div style="font-size:18px;font-weight:900;color:#38bdf8;margin-bottom:8px">🎒 ИНВЕНТАРЬ И СКИНЫ</div>
    <div id="invGrid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:96%;max-width:480px;background:#0f172a;padding:8px;border-radius:14px;border:2px solid #334155"></div>
    <button id="invClose" class="btn" style="background:#ef4444;margin-top:10px">Закрыть</button>`;
  document.getElementById('invClose').onclick = () => sc.style.display = 'none';
  const sel = JSON.parse(localStorage.getItem('z_inv') || '{"v":"default","a":"none","g":"g_def","o":"o_def"}');
  const own = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
  function paint(){
    const vI = INV_COLS[0].items.find(x=>x.k===sel.v) || INV_COLS[0].items[0];
    vens.coatMat.color.setHex(vI.c); vens.chestMat.color.setHex(vI.ch); vens.pantsMat.color.setHex(vI.pt);
    const gI = INV_COLS[2].items.find(x=>x.k===sel.g) || INV_COLS[2].items[0];
    guard.coatMat.color.setHex(gI.c); guard.chestMat.color.setHex(gI.v);
    const oI = INV_COLS[3].items.find(x=>x.k===sel.o) || INV_COLS[3].items[0];
    oper.coatMat.color.setHex(oI.c); oper.chestMat.color.setHex(oI.ch);
  }
  function renderGrid(){
    const gEl = document.getElementById('invGrid'); gEl.innerHTML = '';
    INV_COLS.forEach(col => {
      const box = document.createElement('div');
      box.innerHTML = `<div style="font-size:10px;font-weight:900;color:#38bdf8;text-align:center;margin-bottom:4px">${col.title}</div>`;
      col.items.forEach(it => {
        const b = document.createElement('button');
        const has = own.has(it.k), act = sel[col.id] === it.k;
        b.style.cssText = `width:100%;margin-bottom:4px;padding:6px 2px;border-radius:8px;border:1px solid ${act?'#10b981':'#475569'};background:${act?'#064e3b':'#1e293b'};color:#fff;font-size:10px;font-weight:700`;
        b.innerHTML = `${it.n}<br><span style="color:#fbbf24">${act?'✓ Надето':has?'Выбрать':it.p+'💎'}</span>`;
        b.onclick = () => {
          if(!has && save.coins >= it.p){ save.coins -= it.p; own.add(it.k); saveGame(); localStorage.setItem('z_own', JSON.stringify([...own])); }
          if(own.has(it.k)){ sel[col.id] = it.k; localStorage.setItem('z_inv', JSON.stringify(sel)); paint(); renderGrid(); }
        };
        box.appendChild(b);
      });
      gEl.appendChild(box);
    });
  }
  if(sb) sb.onclick = () => { renderGrid(); sc.style.display = 'flex'; };
  paint();
})();
(function upgradeObstacles(){
  // 1. Кнопка-предупреждение "🛌 ЛЕЧЬ!" при приближении к знаку или туннелю
  const lieBtn = document.createElement('button');
  lieBtn.className = 'btn';
  lieBtn.style.cssText = 'display:none;position:fixed;bottom:78px;left:50%;transform:translateX(-50%);background:#ea580c;color:#fff;border:2px solid #fde047;padding:12px 24px;font-size:15px;z-index:45;box-shadow:0 0 20px rgba(234,88,12,0.85);white-space:nowrap';
  lieBtn.textContent = '🛌 ЛЕЧЬ!';
  document.body.appendChild(lieBtn);

  lieBtn.onclick = () => {
    g.pose = 3; // Переводим в позу "Лёжа"
    const pb = document.getElementById('poseBtn');
    if(pb) pb.textContent = 'Поза: Лёжа';
  };

  // 2. Создаём 3D-модели препятствий (П-образный знак и туннель)
  const obsGrp = new THREE.Group();
  scn.add(obsGrp);

  const postMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
  const signMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const tunMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

  // Вариант А: П-образная опора со знаком ограничения высоты над путями
  const signObj = new THREE.Group();
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 0.25), postMat); p1.position.set(0, 2.2, 3.4);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 0.25), postMat); p2.position.set(0, 2.2, 0.2);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 3.5), postMat); bar.position.set(0, 3.75, 1.8);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 1.4), signMat); plate.position.set(0, 3.75, 1.8);
  signObj.add(p1, p2, bar, plate);

  // Вариант Б: Длинный бетонный туннель
  const tunObj = new THREE.Group();
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(16, 4.3, 0.4), tunMat); wallL.position.set(0, 2.15, 3.5);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(16, 4.3, 0.4), tunMat); wallR.position.set(0, 2.15, 0.1);
  const roofT = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 3.8), tunMat); roofT.position.set(0, 4.05, 1.8);
  tunObj.add(wallL, wallR, roofT);

  obsGrp.add(signObj, tunObj);
  obsGrp.visible = false;

  let obsX = 120, obsCd = 9, isTunnel = false, hitDone = false, lastT = performance.now();

  const prevRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if(g.play && g.intro <= 0){
      const carX = (3 - g.car) * 9.5;
      const move = g.spd * dt * 0.25;

      if(!obsGrp.visible){
        lieBtn.style.display = 'none';
        if(g.spd > 20){
          obsCd -= dt;
          if(obsCd <= 0){
            obsCd = 11 + Math.random() * 5;
            isTunnel = Math.random() < 0.45;
            signObj.visible = !isTunnel;
            tunObj.visible = isTunnel;
            obsX = carX + 85;
            obsGrp.position.x = obsX;
            obsGrp.visible = true;
            hitDone = false;
          }
        }
      } else {
        obsX -= move;
        obsGrp.position.x = obsX;
        const dist = obsX - carX;
        const halfLen = isTunnel ? 8.0 : 0.8;

        // Показываем кнопку "ЛЕЧЬ!" когда препятствие впереди (от 38м до конца туннеля)
        if(dist < 38 && dist > -halfLen){
          lieBtn.style.display = 'block';
          if(g.pose === 3){
            lieBtn.textContent = '✅ БЕЗОПАСНО (Лёжа)';
            lieBtn.style.background = '#10b981';
          } else {
            lieBtn.textContent = isTunnel ? '🛌 ТУННЕЛЬ! ЛЕЧЬ!' : '🛌 ЗНАК! ЛЕЧЬ!';
            lieBtn.style.background = '#ea580c';
          }
        } else {
          lieBtn.style.display = 'none';
        }

        // Проверка столкновения, если игрок не лёг под препятствием
        if(!hitDone && Math.abs(dist) <= halfLen){
          if(g.pose !== 3 && !g.free){
            hitDone = true;
            g.risk = Math.min(100, g.risk + 55);
            if(!g.victim) g.victim = Math.random() < 0.5 ? 'vens' : 'oper';
          }
        }

        // Убираем препятствие, когда оно ушло далеко назад за состав
        if(dist < -22){
          obsGrp.visible = false;
          lieBtn.style.display = 'none';
        }
      }
    } else {
      obsGrp.visible = false;
      lieBtn.style.display = 'none';
    }

    prevRnd(sc, cm);
  };
})();

(function fixGuardAndKickRules(){
  let guardAllowed = false;

  // 1. Запрещаем отбивать охранника не стоя (обязательно нужно встать: g.pose === 0)
  const kickBtn = document.getElementById('kickBtn');
  if(kickBtn){
    kickBtn.addEventListener('click', e => {
      if(g.pose !== 0){
        e.stopImmediatePropagation();
        const prevTxt = kickBtn.textContent;
        kickBtn.textContent = '⚠️ Встань!';
        kickBtn.style.background = '#64748b';
        setTimeout(() => { kickBtn.textContent = prevTxt; kickBtn.style.background = '#f59e0b'; }, 900);
      }
    }, true);
  }

  // 2. Блокируем появление охранника на скорости (он появляется только после стоп-крана)
  const prevRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    if(g.play){
      if(g.spd > 15 && !guardAllowed){
        guard.g.visible = false;
        g.gdTimer = 5;
      }
      if(g.spd <= 15 && g.tgtSpd === 0 && !g.free){
        guardAllowed = true;
      }
      if(!guard.g.visible && g.spd > 20){
        guardAllowed = false;
      }
      if(kickBtn){
        kickBtn.style.opacity = g.pose === 0 ? '1' : '0.55';
      }
    }
    prevRnd(sc, cm);
  };
})();
(function hardBlockGuardAtSpeed(){
  let rawVis = false, climbWarnT = 0;

  const climbBanner = document.createElement('div');
  climbBanner.style.cssText = 'display:none;position:fixed;top:52px;left:50%;transform:translateX(-50%);background:rgba(234,88,12,0.95);color:#fff;padding:8px 16px;border-radius:12px;font-size:12px;font-weight:900;z-index:48;border:2px solid #fde047;box-shadow:0 4px 16px rgba(234,88,12,0.7);white-space:nowrap';
  climbBanner.textContent = '⚠️ ОХРАННИК ЛЕЗЕТ НА КРЫШУ! ВСТАНЬ!';
  document.body.appendChild(climbBanner);

  Object.defineProperty(guard.g, 'visible', {
    get(){ return rawVis && g.spd <= 8 && !g.free; },
    set(v){
      if(v && (g.spd > 8 || g.free)){
        rawVis = false;
      } else {
        if(v && !rawVis) climbWarnT = 3.5; // Запускаем предупреждение при появлении
        rawVis = Boolean(v);
      }
    }
  });

  setInterval(() => {
    if(!g.play || g.free){
      rawVis = false;
      climbBanner.style.display = 'none';
      return;
    }
    if(g.spd > 8){
      rawVis = false;
      g.gdTimer = 3;
    } else if(g.tgtSpd === 0 && !rawVis && g.intro <= 0){
      rawVis = true;
      climbWarnT = 3.5;
      g.gdX = ((3 - g.car) * 9.5) - 3.8;
    }

    if(climbWarnT > 0 && rawVis){
      climbWarnT -= 0.15;
      climbBanner.style.display = 'block';
    } else {
      climbBanner.style.display = 'none';
    }
  }, 150);
})();
(function upgradeFallGameOver(){
  const overScr = document.createElement('div');
  overScr.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(9,13,22,0.92);backdrop-filter:blur(6px);z-index:60;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center';
  overScr.innerHTML = `
    <div style="font-size:28px;font-weight:900;color:#ef4444">💥 СРЫВ С ПОЕЗДА!</div>
    <div id="overDesc" style="font-size:14px;color:#e2e8f0;max-width:300px"></div>
    <div style="display:flex;gap:10px;margin-top:6px">
      <button id="overRetry" class="btn" style="background:#10b981;padding:12px 20px;font-size:14px">🔄 Заново</button>
      <button id="overLobby" class="btn" style="background:#475569;padding:12px 20px;font-size:14px">🏠 В лобби</button>
    </div>
  `;
  document.body.appendChild(overScr);

  document.getElementById('overRetry').onclick = () => {
    overScr.style.display = 'none';
    startGame(g.free, g.lvlIdx);
  };
  document.getElementById('overLobby').onclick = () => {
    overScr.style.display = 'none';
    document.getElementById('exitBtn')?.click();
  };

  let hangTimer = 0, falling = false, fallY = 2.1, fallenWho = 'Венсус', lastT = performance.now();
  const helpBtn = document.getElementById('helpBtn');

  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;

    if(!g.play || g.free || g.intro > 0){
      hangTimer = 0; falling = false;
      return;
    }

    if(falling){
      const vC = fallenWho === 'Оператор' ? oper : vens;
      fallY -= dt * 8.0;
      vC.g.position.y = fallY;
      vC.g.rotation.z += dt * 5;
      if(fallY <= -0.8){
        falling = false;
        g.play = false;
        document.getElementById('hud').style.display = 'none';
        document.getElementById('overDesc').textContent = `${fallenWho} сорвался на скорости ${Math.round(g.spd)} км/ч! Вы продержались ${Math.floor(ls.tm)} сек.`;
        overScr.style.display = 'flex';
      }
      return;
    }

    if(g.risk >= 95 && g.rescue === 0){
      hangTimer += dt;
      const left = Math.max(0, 3.5 - hangTimer).toFixed(1);
      if(helpBtn) helpBtn.textContent = `🤝 ПОМОЧЬ! (${left}с)`;

      if(hangTimer >= 3.5){
        fallenWho = g.victim === 'oper' ? 'Оператор' : 'Венсус';
        hangTimer = 0;
        falling = true;
        fallY = 2.1;
        if(helpBtn) helpBtn.style.display = 'none';
      }
    } else {
      hangTimer = 0;
      if(helpBtn && g.risk < 95) helpBtn.textContent = '🤝 ПОМОЧЬ!';
    }
  }, 50);
})();
(function upgradeChallengesAndGems(){
  // 1. Плашка предупреждения о порыве ветра или встречке
  const eventTag = document.createElement('div');
  eventTag.style.cssText = 'display:none;position:fixed;top:88px;left:50%;transform:translateX(-50%);background:rgba(14,165,233,0.92);color:#fff;padding:6px 14px;border-radius:10px;font-size:12px;font-weight:900;z-index:46;border:1px solid #bae6fd;white-space:nowrap';
  document.body.appendChild(eventTag);

  // 2. Вращающийся 3D-кристалл на крыше случайного вагона для сбора монет
  const gemMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.2 })
  );
  scn.add(gemMesh);
  let gemCar = 3, gemActive = true;

  let windCd = 14, windTimer = 0, oppHitCd = 0, lastT = performance.now();

  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;

    if(!g.play || g.intro > 0){
      eventTag.style.display = 'none';
      gemMesh.visible = false;
      return;
    }

    const carX = (3 - g.car) * 9.5;

    // --- Механика 1: Порывы шквального ветра ---
    if(!g.free && g.spd > 90){
      if(windTimer <= 0){
        windCd -= dt;
        if(windCd <= 0){
          windTimer = 4.5;
          windCd = 16 + Math.random() * 8;
        }
      } else {
        windTimer -= dt;
        eventTag.textContent = g.pose === 0 ? '💨 ШКВАЛЬНЫЙ ВЕТЕР! ПРИГНИСЬ!' : '🛡️ Ветер нипочём (Вы пригнулись)';
        eventTag.style.background = g.pose === 0 ? 'rgba(234,88,12,0.94)' : 'rgba(16,185,129,0.9)';
        eventTag.style.display = 'block';

        // Тряска камеры и ускоренный срыв, если игрок стоит в полный рост
        cam.position.y += Math.sin(now * 0.06) * 0.08;
        if(g.pose === 0 && g.rescue === 0){
          g.risk = Math.min(100, g.risk + 11 * dt);
        }
        if(windTimer <= 0) eventTag.style.display = 'none';
      }
    } else if(windTimer > 0){
      windTimer = 0;
      eventTag.style.display = 'none';
    }

    // --- Механика 2: Воздушный удар при разъезде со встречным поездом ---
    if(oppHitCd > 0) oppHitCd -= dt;
    if(!g.free && g.spd > 110 && oppHitCd <= 0){
      if(Math.abs(oppTrain.position.x - carX) < 12){
        oppHitCd = 6;
        if(g.pose === 0 && g.rescue === 0){
          g.risk = Math.min(100, g.risk + 14);
          eventTag.textContent = '🚄 ВОЗДУШНАЯ ВОЛНА ОТ ВСТРЕЧКИ! +14% СРЫВ';
          eventTag.style.background = 'rgba(220,38,38,0.92)';
          eventTag.style.display = 'block';
          setTimeout(() => { if(windTimer <= 0) eventTag.style.display = 'none'; }, 2000);
        }
      }
    }

    // --- Механика 3: Сбор 3D-кристаллов на крышах разных вагонов ---
    if(gemActive){
      gemMesh.visible = true;
      const gX = (3 - gemCar) * 9.5;
      gemMesh.position.set(gX, 3.65 + Math.sin(now * 0.005) * 0.12, 1.8);
      gemMesh.rotation.y += dt * 3.2;

      if(g.car === gemCar){
        gemActive = false;
        gemMesh.visible = false;
        save.coins += 25;
        saveGame();
        eventTag.textContent = '💎 КРИСТАЛЛ СОБРАН! +25 монет';
        eventTag.style.background = 'rgba(2,132,199,0.95)';
        eventTag.style.display = 'block';
        setTimeout(() => { if(windTimer <= 0) eventTag.style.display = 'none'; }, 1800);
        setTimeout(() => {
          gemCar = (gemCar % 5) + 1;
          if(gemCar === g.car) gemCar = (gemCar % 5) + 1;
          gemActive = true;
        }, 4000);
      }
    }
  }, 50);
})();
(function upgradeSkinDetails(){
  function outline(m){
    m.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(m.geometry, 20),
      new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.9 })
    ));
    return m;
  }

  const vTrims = { default: 0x38bdf8, fire: 0xfacc15, cyber: 0xf43f5e, oxide: 0x22c55e };
  const gTrims = { g_def: 0xfef08a, g_swat: 0x3b82f6, g_gold: 0xfde047, g_snow: 0xe0f2fe };
  const oTrims = { o_def: 0xfef08a, o_cam: 0xa3e635, o_neon: 0xe879f9, o_pro: 0x38bdf8 };

  [vens, oper, guard].forEach(ch => {
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    ch.trimMat = trimMat;

    const collar = outline(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.34), trimMat));
    collar.position.set(0, 1.18, 0);
    const buckle = outline(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.14), trimMat));
    buckle.position.set(0.24, 0.56, 0);
    ch.g.add(collar, buckle);

    [ch.legL, ch.legR].forEach((lg, idx) => {
      const side = idx === 0 ? 1 : -1;
      const knee = outline(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.21), darkMat));
      knee.position.set(0.03, -0.22, 0);
      const stripe = outline(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.05), trimMat));
      stripe.position.set(0, -0.24, side * 0.095);
      lg.add(knee, stripe);
    });

    [ch.armL, ch.armR].forEach(ar => {
      const cuff = outline(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.2), trimMat));
      cuff.position.set(0, -0.35, 0);
      const pad = outline(new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.13, 0.21), darkMat));
      pad.position.set(0, -0.05, 0);
      ar.add(cuff, pad);
    });
  });

  function syncTrims(){
    try {
      const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
      vens.trimMat.color.setHex(vTrims[sel.v] || 0x38bdf8);
      guard.trimMat.color.setHex(gTrims[sel.g] || 0xfef08a);
      oper.trimMat.color.setHex(oTrims[sel.o] || 0xfef08a);
    } catch(e) {}
  }
  syncTrims();
  setInterval(syncTrims, 400);
})();
(function forceRoofPosesAndRescue(){
  function tick(){
    requestAnimationFrame(tick);
    if(!g.play || g.intro > 0) return;

    // 1. Сцена спасения напарника за руки
    if(g.rescue > 0 && g.victim){
      const rescuer = g.victim === 'oper' ? vens : oper;
      const fallen  = g.victim === 'oper' ? oper : vens;
      const p = 1 - Math.max(0, Math.min(1, g.rescue / 1.5));

      rescuer.g.position.set(fallen.g.position.x, 3.22, 2.85);
      rescuer.g.rotation.set(0, -Math.PI / 2, p < 0.65 ? -0.95 : -0.15);
      rescuer.armL.rotation.z = p < 0.65 ? 1.85 : 0.8;
      rescuer.armR.rotation.z = p < 0.65 ? 1.85 : 0.8;

      fallen.g.rotation.set(0, Math.PI / 2, THREE.MathUtils.lerp(-0.1, -1.4, p));
      fallen.g.position.set(
        fallen.g.position.x,
        THREE.MathUtils.lerp(2.15, 3.25, Math.max(0, (p - 0.2) / 0.8)),
        THREE.MathUtils.lerp(3.48, 2.35, Math.max(0, (p - 0.3) / 0.7))
      );
      fallen.armL.rotation.z = 2.9;
      fallen.armR.rotation.z = 2.9;
      return;
    }

    // 2. Разделяем героев по полосам и держим строго НАД крышей в позах 2 и 3
    if(g.risk < 95){
      vens.g.position.z = THREE.MathUtils.lerp(vens.g.position.z, 1.35, 0.15);
      oper.g.position.z = THREE.MathUtils.lerp(oper.g.position.z, 2.25, 0.15);

      [vens, oper].forEach(ch => {
        if(g.pose === 2){
          ch.g.position.y = 3.58;
          ch.g.rotation.z = -1.52;
        } else if(g.pose === 3){
          ch.g.position.y = 3.24;
          ch.g.rotation.z = -1.57;
        }
      });
    }
  }
  requestAnimationFrame(tick);
})();
