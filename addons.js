(function attachAcc3D(){
  function mk(geo, col, em = 0){
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: col, emissive: em, emissiveIntensity: em ? 0.9 : 0, roughness: 0.35
    }));
    m.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 25),
      new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.85 })
    ));
    return m;
  }

  // 1. Рюкзак PRO (синий с неоновой полосой на спине)
  const bag = new THREE.Group();
  const bagMain = mk(new THREE.BoxGeometry(0.28, 0.48, 0.34), 0x0284c7);
  bagMain.position.set(-0.31, 0.88, 0);
  const bagStripe = mk(new THREE.BoxGeometry(0.05, 0.36, 0.24), 0x38bdf8, 0x0284c7);
  bagStripe.position.set(-0.44, 0.88, 0);
  bag.add(bagMain, bagStripe);

  // 2. Кепка 700 (красная бейсболка с козырьком)
  const cap = new THREE.Group();
  const cTop = mk(new THREE.BoxGeometry(0.36, 0.12, 0.36), 0xef4444);
  cTop.position.set(0, 1.56, 0);
  const cVis = mk(new THREE.BoxGeometry(0.22, 0.04, 0.34), 0xdc2626);
  cVis.position.set(0.22, 1.51, 0);
  cap.add(cTop, cVis);

  // 3. Неон-нимб (вращающееся зелёное светящееся кольцо над головой)
  const halo = mk(new THREE.TorusGeometry(0.22, 0.035, 8, 24), 0x22c55e, 0x16a34a);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 1.72, 0);

  vens.g.add(bag, cap, halo);

  setInterval(() => {
    const a = JSON.parse(localStorage.getItem('z_inv') || '{}').a || 'none';
    bag.visible = a === 'bag';
    cap.visible = a === 'cap';
    halo.visible = a === 'halo';
    if(halo.visible) halo.rotation.z += 0.08;
  }, 50);
})();

(function fixSkinOnWeatherChange(){
  const vSkins = {
    default: { c: 0x2563eb, ch: 0xf8fafc, pt: 0x1e293b },
    fire:    { c: 0x18181b, ch: 0xf97316, pt: 0x451a03 },
    cyber:   { c: 0x3b0764, ch: 0x06b6d4, pt: 0x0f172a },
    oxide:   { c: 0x090d16, ch: 0xfacc15, pt: 0x171717 }
  };

  function keepEquippedSkin(){
    try {
      const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
      const v = vSkins[sel.v] || vSkins.default;
      vens.coatMat.color.setHex(v.c);
      vens.chestMat.color.setHex(v.ch);
      vens.pantsMat.color.setHex(v.pt);
    } catch(e) {}
  }

  const locB = document.getElementById('locBtn');
  if(locB) locB.addEventListener('click', () => setTimeout(keepEquippedSkin, 20));
  keepEquippedSkin();
})();
(function upgradeAnatomy3D(){
  const skinM = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.5 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
  const soleM = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const hairM = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });

  function makeLimb(topR, midR, botR, upperM, lowerM, isLeg){
    const root = new THREE.Group();
    const joint1 = new THREE.Mesh(new THREE.SphereGeometry(topR, 12, 12), upperM);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(topR, midR, 0.24, 14), upperM);
    upper.position.y = -0.12;
    const kneeElbow = new THREE.Group(); kneeElbow.position.y = -0.24;
    const joint2 = new THREE.Mesh(new THREE.SphereGeometry(midR * 0.96, 12, 12), lowerM);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(midR * 0.92, botR, 0.24, 14), lowerM);
    lower.position.y = -0.12;
    kneeElbow.add(joint2, lower);

    if(isLeg){
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.11), darkM); foot.position.set(0.04, -0.26, 0);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.03, 0.12), soleM); sole.position.set(0.04, -0.3, 0);
      kneeElbow.add(foot, sole);
    } else {
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.045), skinM); palm.position.set(0, -0.27, 0);
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.03), skinM); thumb.position.set(0.035, -0.25, 0.02);
      kneeElbow.add(palm, thumb);
    }
    root.add(joint1, upper, kneeElbow);
    root.subJoint = kneeElbow;
    return root;
  }

  [vens, oper, guard].forEach((ch, idx) => {
    ch.g.children.slice().forEach(c => {
      if(c !== ch.legL && c !== ch.legR && c !== ch.armL && c !== ch.armR && !c.isSprite && !c.isGroup) ch.g.remove(c);
    });

    // Скульптурный торс: широкие плечи, сужение к талии и таз
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.34, 16), ch.coatMat);
    chest.scale.set(0.82, 1, 1.32); chest.position.y = 0.98;
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.155, 0.24, 16), ch.coatMat);
    waist.scale.set(0.85, 1, 1.25); waist.position.y = 0.70;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.11, 12), skinM); neck.position.y = 1.20;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), skinM);
    head.scale.set(0.94, 1.1, 0.9); head.position.y = 1.36;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14, 0, Math.PI*2, 0, Math.PI*0.58), idx === 0 ? hairM : darkM);
    hair.position.set(-0.01, 1.37, 0);
    ch.g.add(chest, waist, neck, head, hair);

    // Заменяем руки и ноги на двухсуставные конечности (с коленями, локтями и ладонями)
    const oldParts = [ch.legL, ch.legR, ch.armL, ch.armR];
    oldParts.forEach(p => ch.g.remove(p));
    ch.legL = makeLimb(0.095, 0.068, 0.05, ch.pantsMat, darkM, true); ch.legL.position.set(0, 0.58, 0.11);
    ch.legR = makeLimb(0.095, 0.068, 0.05, ch.pantsMat, darkM, true); ch.legR.position.set(0, 0.58, -0.11);
    ch.armL = makeLimb(0.068, 0.055, 0.042, ch.coatMat, skinM, false); ch.armL.position.set(0, 1.10, 0.26);
    ch.armR = makeLimb(0.068, 0.055, 0.042, ch.coatMat, skinM, false); ch.armR.position.set(0, 1.10, -0.26);
    ch.g.add(ch.legL, ch.legR, ch.armL, ch.armR);
  });

  // Сгибаем колени и локти при сидении и в движении
  setInterval(() => {
    [vens, oper, guard].forEach(ch => {
      const sit = ch.legL.rotation.z > 0.8;
      if(ch.legL.subJoint) ch.legL.subJoint.rotation.z = sit ? -1.45 : -0.12;
      if(ch.legR.subJoint) ch.legR.subJoint.rotation.z = sit ? -1.45 : -0.12;
      if(ch.armL.subJoint) ch.armL.subJoint.rotation.z = 0.35;
      if(ch.armR.subJoint) ch.armR.subJoint.rotation.z = 0.35;
    });
  }, 60);
})();

(function addIceVeilSkin(){
  // 1. Создаём 3D-элементы мифического костюма «Ледяная вуаль» (без длинных волос)
  const iceGlow = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.75, roughness: 0.25 });
  const deepBlue = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, emissive: 0x1d4ed8, emissiveIntensity: 0.35, roughness: 0.3 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.25 });

  const veilGroup = new THREE.Group();
  // Короткая серебристая стрижка + ледяная диадема
  const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 8, 18, Math.PI * 1.2), iceGlow);
  tiara.rotation.set(Math.PI / 2, 0, -Math.PI * 0.1);
  tiara.position.set(0.02, 1.46, 0);

  // Острые ледяные наплечники
  [-0.25, 0.25].forEach(z => {
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), iceGlow);
    sh.position.set(0, 1.18, z);
    sh.rotation.x = z > 0 ? -0.45 : 0.45;
    veilGroup.add(sh);
  });

  // Золотой пояс и боковые синие шлейфы-ленты
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 8, 18), goldTrim);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(0.86, 1.25, 1);
  belt.position.y = 0.62;

  [-0.17, 0.17].forEach(z => {
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.03), deepBlue);
    drape.position.set(-0.04, 0.38, z);
    drape.rotation.x = z > 0 ? -0.18 : 0.18;
    drape.rotation.z = 0.15;
    veilGroup.add(drape);
  });

  veilGroup.add(tiara, belt);
  vens.g.add(veilGroup);

  // Светящиеся ледяные перчатки-наручи на руках
  const bracers = [vens.armL, vens.armR].map(ar => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.052, 0.22, 12), iceGlow);
    br.position.y = -0.34;
    ar.add(br);
    return br;
  });

  // 2. Добавляем кнопку покупки «❄️ Ледяная вуаль» в первую колонку инвентаря
  function injectIceCard(){
    const grid = document.getElementById('invGrid');
    if(!grid || !grid.firstElementChild || document.getElementById('iceVeilBtn')) return;

    const own = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
    const sel = JSON.parse(localStorage.getItem('z_inv') || '{"v":"default"}');
    const has = own.has('ice_veil'), act = sel.v === 'ice_veil';

    const btn = document.createElement('button');
    btn.id = 'iceVeilBtn';
    btn.style.cssText = `width:100%;margin-bottom:4px;padding:6px 2px;border-radius:8px;border:1px solid ${act ? '#38bdf8' : '#0284c7'};background:${act ? '#0c4a6e' : '#1e293b'};color:#fff;font-size:10px;font-weight:700`;
    btn.innerHTML = `❄️ Ледяная вуаль<br><span style="color:#38bdf8">${act ? '✓ Надето' : has ? 'Выбрать' : '2000💎'}</span>`;

    btn.onclick = () => {
      const curOwn = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
      if(!curOwn.has('ice_veil') && save.coins >= 2000){
        save.coins -= 2000;
        curOwn.add('ice_veil');
        saveGame();
        localStorage.setItem('z_own', JSON.stringify([...curOwn]));
      }
      if(curOwn.has('ice_veil')){
        const curSel = JSON.parse(localStorage.getItem('z_inv') || '{}');
        curSel.v = 'ice_veil';
        localStorage.setItem('z_inv', JSON.stringify(curSel));
        document.getElementById('shopBtn')?.click();
      }
    };
    grid.firstElementChild.appendChild(btn);
  }

  document.getElementById('shopBtn')?.addEventListener('click', () => setTimeout(injectIceCard, 20));

  // 3. Применяем цвета и включаем 3D-детали, когда выбран скин «Ледяная вуаль»
  setInterval(() => {
    const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
    const active = sel.v === 'ice_veil';
    veilGroup.visible = active;
    bracers.forEach(b => b.visible = active);
    if(active){
      vens.coatMat.color.setHex(0x1d4ed8);
      vens.chestMat.color.setHex(0x38bdf8);
      vens.pantsMat.color.setHex(0x1e3a8a);
    }
  }, 150);
})();
(function fixIceVeilMenu(){
  setInterval(() => {
    const sc = document.getElementById('shopScr');
    const grid = document.getElementById('invGrid');
    if(!sc || sc.style.display === 'none' || !grid || !grid.firstElementChild) return;
    if(document.getElementById('iceVeilBtn')) return;

    const own = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
    const sel = JSON.parse(localStorage.getItem('z_inv') || '{"v":"default"}');
    const has = own.has('ice_veil'), act = sel.v === 'ice_veil';

    const btn = document.createElement('button');
    btn.id = 'iceVeilBtn';
    btn.style.cssText = `width:100%;margin-bottom:4px;padding:6px 2px;border-radius:8px;border:1px solid ${act ? '#38bdf8' : '#0284c7'};background:${act ? '#0c4a6e' : '#1e293b'};color:#fff;font-size:10px;font-weight:700`;
    btn.innerHTML = `❄️ Ледяная вуаль<br><span style="color:#38bdf8">${act ? '✓ Надето' : has ? 'Выбрать' : '2000💎'}</span>`;

    btn.onclick = () => {
      const curOwn = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
      if(!curOwn.has('ice_veil') && save.coins >= 2000){
        save.coins -= 2000;
        curOwn.add('ice_veil');
        saveGame();
        localStorage.setItem('z_own', JSON.stringify([...curOwn]));
      }
      if(curOwn.has('ice_veil')){
        const curSel = JSON.parse(localStorage.getItem('z_inv') || '{}');
        curSel.v = 'ice_veil';
        localStorage.setItem('z_inv', JSON.stringify(curSel));
        btn.remove(); // Перерисуется мгновенно в следующем тике
      }
    };
    grid.firstElementChild.appendChild(btn);
  }, 150);
})();
(function addPaintedContours(){
  function makePatternTex(baseHex, lineHex, accentHex, isPants){
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    const toCol = h => '#' + h.toString(16).padStart(6, '0');
    const c1 = toCol(baseHex), c2 = toCol(accentHex), ln = toCol(lineHex);

    const grd = ctx.createLinearGradient(0, 0, 128, 128);
    grd.addColorStop(0, c1);
    grd.addColorStop(1, c2);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = ln;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 122, 122);
    ctx.lineWidth = 3;

    if(isPants){
      // Вертикальные лампасы с контуром
      ctx.fillStyle = c2;
      ctx.fillRect(12, 0, 14, 128); ctx.strokeRect(12, 0, 14, 128);
      ctx.fillRect(102, 0, 14, 128); ctx.strokeRect(102, 0, 14, 128);

      // Защитные наколенники с заклёпками по центру штанин
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(36, 46, 56, 36);
      ctx.strokeRect(36, 46, 56, 36);
      ctx.fillStyle = '#94a3b8';
      [[44,54],[84,54],[44,74],[84,74]].forEach(([x,y]) => ctx.fillRect(x-3, y-3, 6, 6));
    } else {
      // Молния, швы и наплечники сверху
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 128, 22); ctx.strokeRect(0, 0, 128, 22);
      ctx.beginPath(); ctx.moveTo(64, 22); ctx.lineTo(64, 102); ctx.stroke();

      // Нагрудные карманы и эмблема-шеврон
      ctx.fillStyle = c2;
      ctx.fillRect(18, 36, 32, 26); ctx.strokeRect(18, 36, 32, 26);
      ctx.fillRect(78, 36, 32, 26); ctx.strokeRect(78, 36, 32, 26);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(34, 42); ctx.lineTo(42, 54); ctx.lineTo(26, 54); ctx.closePath(); ctx.fill();

      // Ремень внизу куртки с металлической бляшкой по центру
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 102, 128, 26); ctx.strokeRect(0, 102, 128, 26);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(46, 104, 36, 22); ctx.strokeRect(46, 104, 36, 22);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(58, 110, 12, 10);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  let lastSig = '';
  setInterval(() => {
    const sel = localStorage.getItem('z_inv') || 'def';
    if(sel === lastSig) return;
    lastSig = sel;

    [
      { ch: vens, acc: 0x38bdf8 },
      { ch: oper, acc: 0xfacc15 },
      { ch: guard, acc: 0xfde047 }
    ].forEach(({ ch, acc }) => {
      const coatCol = ch.coatMat.color.getHex();
      const pantsCol = ch.pantsMat.color.getHex();
      const chestCol = ch.chestMat.color.getHex();

      ch.coatMat.map = makePatternTex(coatCol, 0x090d16, chestCol || acc, false);
      ch.coatMat.color.setHex(0xffffff);
      ch.coatMat.needsUpdate = true;

      ch.pantsMat.map = makePatternTex(pantsCol, 0x090d16, acc, true);
      ch.pantsMat.color.setHex(0xffffff);
      ch.pantsMat.needsUpdate = true;
    });
  }, 300);
})();
(function addIceVeilPromo(){
  const pBtn = document.getElementById('promoBtn');
  if(!pBtn) return;

  const origClick = pBtn.onclick;
  pBtn.onclick = () => {
    const code = (prompt('Введи промокод:') || '').trim().toUpperCase();
    if(!code) return;

    if(code === '#ICEVEIL'){
      const own = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
      own.add('ice_veil');
      localStorage.setItem('z_own', JSON.stringify([...own]));

      const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
      sel.v = 'ice_veil';
      localStorage.setItem('z_inv', JSON.stringify(sel));

      alert('❄️ Промокод активирован! Скин «Ледяная вуаль» получен и надет!');
      return;
    }

    if(PROMOS[code] && !save.used.includes(code)){
      save.coins += PROMOS[code];
      save.used.push(code);
      saveGame();
      if(typeof updLobby === 'function') updLobby();
      alert(`+${PROMOS[code]} монет!`);
    } else {
      alert('Неверный или уже активированный код');
    }
  };
})();
(function rotateLobbyChars(){
  let rotOffset = 0, dragging = false, lastX = 0;
  const gl = document.getElementById('gl');

  gl.addEventListener('pointerdown', e => {
    if(!g.play){ dragging = true; lastX = e.clientX; }
  });
  window.addEventListener('pointerup', () => dragging = false);
  window.addEventListener('pointermove', e => {
    if(dragging && !g.play){
      rotOffset += (e.clientX - lastX) * 0.015;
      lastX = e.clientX;
    }
  });

  // Применяем поворот поверх стандартной анимации в домике
  const prevRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    prevRnd(sc, cm);
    if(!g.play){
      vens.g.rotation.y += rotOffset;
      oper.g.rotation.y += rotOffset;
    } else {
      rotOffset = 0;
    }
  };
})();
(function sharpenContoursAndAcc(){
  // 1. Делаем текстуры одежды сверхчёткими (512x512 + NearestFilter без мыла)
  function makeCrispTex(baseHex, accentHex, isPants){
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const hex = h => '#' + h.toString(16).padStart(6, '0');
    const c1 = hex(baseHex), c2 = hex(accentHex);

    ctx.fillStyle = c1; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#090d16'; ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 498);

    if(isPants){
      // Чёткие лампасы и наколенники с заклёпками
      [48, 420].forEach(x => {
        ctx.fillStyle = c2; ctx.fillRect(x, 0, 44, 512); ctx.strokeRect(x, 0, 44, 512);
      });
      ctx.fillStyle = '#0f172a'; ctx.fillRect(150, 190, 212, 130); ctx.strokeRect(150, 190, 212, 130);
      ctx.fillStyle = '#e2e8f0';
      [[175,215],[337,215],[175,295],[337,295]].forEach(([x,y]) => ctx.fillRect(x-8, y-8, 16, 16));
    } else {
      // Наплечники, молния, карманы с шевроном и ремень с золотой бляшкой
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 85); ctx.strokeRect(0, 0, 512, 85);
      ctx.beginPath(); ctx.moveTo(256, 85); ctx.lineTo(256, 410); ctx.stroke();

      [[72,140],[310,140]].forEach(([x,y]) => {
        ctx.fillStyle = c2; ctx.fillRect(x, y, 130, 105); ctx.strokeRect(x, y, 130, 105);
      });
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(137, 165); ctx.lineTo(170, 215); ctx.lineTo(104, 215); ctx.closePath(); ctx.fill();

      // Пояс и бляшка
      ctx.fillStyle = '#090d16'; ctx.fillRect(0, 410, 512, 102); ctx.strokeRect(0, 410, 512, 102);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(190, 420, 132, 82); ctx.strokeRect(190, 420, 132, 82);
      ctx.fillStyle = '#090d16'; ctx.fillRect(236, 442, 40, 38);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  // 2. Поправляем посадку кепки, рюкзака и нимба на анатомическую модель + повышаем чёткость рендера
  rnd.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
  vens.g.children.forEach(obj => {
    if(obj.isGroup && obj.children.length === 2){
      const first = obj.children[0];
      if(first.position.y > 1.5){ // Это кепка — опускаем плотно на голову
        obj.position.y = -0.07;
        obj.scale.set(0.92, 0.9, 0.92);
      } else if(first.position.x < -0.25){ // Это рюкзак — прижимаем ближе к спине
        obj.position.x = 0.08;
      }
    } else if(obj.isMesh && obj.geometry && obj.geometry.type === 'TorusGeometry' && obj.position.y > 1.65){
      obj.position.y = 1.63; // Опускаем неон-нимб чуть ниже к голове
    }
  });

  // Перерисовываем текстуры в высоком разрешении (512x512)
  const vMap = { default:[0x2563eb,0x38bdf8], fire:[0x18181b,0xf97316], cyber:[0x3b0764,0x06b6d4], oxide:[0x090d16,0xfacc15], ice_veil:[0x1d4ed8,0x38bdf8] };
  let prev = '';
  setInterval(() => {
    const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
    const key = sel.v || 'default';
    if(key === prev) return;
    prev = key;
    const [c1, c2] = vMap[key] || vMap.default;
    vens.coatMat.map = makeCrispTex(c1, c2, false); vens.coatMat.needsUpdate = true;
    vens.pantsMat.map = makeCrispTex(0x1e293b, c2, true); vens.pantsMat.needsUpdate = true;
    oper.coatMat.map = makeCrispTex(0xdc2626, 0xfacc15, false); oper.coatMat.needsUpdate = true;
    guard.coatMat.map = makeCrispTex(0x1e293b, 0xfde047, false); guard.coatMat.needsUpdate = true;
  }, 350);
})();
(function fixCapAndSmooth360(){
  // 1. Поправляем посадку кепки ровно на макушку и лоб (без просвечивания волос сверху)
  vens.g.children.forEach(obj => {
    if(obj.isGroup && obj.children.length === 2 && obj.children[0].position.y > 1.5){
      obj.position.set(0.01, -0.02, 0);
      obj.scale.set(1.05, 1.05, 1.05);
    }
  });

  // 2. Вращение Венсуса пальцем/мышью на 360° + плавный возврат через 1.5 сек
  let spinY = 0, isDrag = false, startX = 0, idleTime = 0, lastT = performance.now();
  const gl = document.getElementById('gl');

  function onDown(x){ if(!g.play){ isDrag = true; startX = x; idleTime = 0; } }
  function onMove(x){
    if(!isDrag || g.play) return;
    spinY += (x - startX) * 0.022;
    startX = x;
    idleTime = 0;
  }
  function onUp(){ if(isDrag){ isDrag = false; idleTime = 1.5; } }

  gl.addEventListener('touchstart', e => { if(e.touches[0]) onDown(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchmove', e => { if(e.touches[0]) onMove(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchend', onUp);

  gl.addEventListener('mousedown', e => onDown(e.clientX));
  window.addEventListener('mousemove', e => onMove(e.clientX));
  window.addEventListener('mouseup', onUp);

  const prevRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    prevRnd(sc, cm);

    if(!g.play){
      if(!isDrag && Math.abs(spinY) > 0.001){
        if(idleTime > 0){
          idleTime -= dt;
        } else {
          // Плавно возвращаем Венсуса лицом в исходное направление
          spinY = THREE.MathUtils.lerp(spinY, 0, dt * 4.5);
          if(Math.abs(spinY) < 0.01) spinY = 0;
        }
      }
      vens.g.rotation.y += spinY;
    } else {
      spinY = 0;
    }
  };
})();
