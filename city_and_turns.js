(function initCityAndCurves(){
  // 1. Яркие текстуры жилых домов с тёплыми окнами
  const wallCols = ['#9a3412', '#1e40af', '#b45309', '#3730a3', '#0f766e', '#7c2d12'];
  const bMats = wallCols.map((bg, idx) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for(let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 128, 3);
    for(let y = 10; y < 245; y += 26){
      for(let x = 12; x < 115; x += 26){
        const lit = (x + y + idx) % 3 !== 0;
        ctx.fillStyle = lit ? ((x * y + idx) % 2 ? '#fef08a' : '#bae6fd') : '#0f172a';
        ctx.fillRect(x, y, 14, 16);
      }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
  });

  // 2. Красочные здания с крышами и неоновыми вывесками + уличные фонари
  const cityGrp = new THREE.Group(); scn.add(cityGrp);
  const cityObjs = [];
  const roofM = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const poleM = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  for(let i = 0; i < 46; i++){
    const side = i % 2 === 0 ? 1 : -1;
    const h = 6.5 + (i % 5) * 4.2, w = 4.6 + (i % 3) * 1.8, d = 4.6 + (i % 4) * 1.4;
    const grp = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMats[i % bMats.length]); b.position.y = h / 2;
    const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.3, d + 0.25), roofM); rf.position.y = h + 0.15;
    grp.add(b, rf);
    if(i % 3 === 0){
      const sign = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.55, 0.15), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x38bdf8 : 0xf43f5e }));
      sign.position.set(0, 3.2, -side * (d / 2 + 0.08)); grp.add(sign);
    }
    const bx = -140 + i * 6.3, bz = side * (9.8 + (i % 4) * 4.4);
    grp.position.set(bx, 0, bz);
    cityGrp.add(grp); cityObjs.push({ m: grp, bz });

    if(i % 2 === 0){
      const lamp = new THREE.Group();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 6), poleM); p.position.y = 2.3;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bulbM); l.position.set(0, 4.6, -side * 0.4);
      lamp.add(p, l);
      const lz = side * 4.7; lamp.position.set(bx + 2, 0, lz);
      cityGrp.add(lamp); cityObjs.push({ m: lamp, bz: lz });
    }
  }

  // 3. Прячем прямую дорогу и рельсы — заменяем на 60 гибких сегментов насыпи и путей
  scn.children.forEach(o => { if(o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.width === 300 && o.position.y > 0.05) o.visible = false; });
  ties.forEach(t => t._bz = t.position.z);

  const flexBeds = [], flexRails = [];
  const bedM = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const segM = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75 });
  for(let i = 0; i < 60; i++){
    const rx = -145 + i * 5;
    const bSeg = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 8.2), bedM);
    bSeg.position.set(rx, 0.12, 0); scn.add(bSeg); flexBeds.push(bSeg);

    [1.8, -1.8].forEach(zOff => [-0.75, 0.75].forEach(r => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.12, 0.1), segM);
      seg.position.set(rx, 0.34, zOff + r); scn.add(seg); flexRails.push({ m: seg, bz: zOff + r });
    }));
  }
  // 4. Переключение локаций с защитой выбранного скина от перекраски
  const vCols = { default:[0x2563eb,0xf8fafc,0x1e293b], fire:[0x18181b,0xf97316,0x451a03], cyber:[0x3b0764,0x06b6d4,0x0f172a], oxide:[0x090d16,0xfacc15,0x171717] };
  function keepSkin(){
    try {
      const s = JSON.parse(localStorage.getItem('z_inv') || '{}');
      const v = vCols[s.v] || vCols.default;
      vens.coatMat.color.setHex(v[0]); vens.chestMat.color.setHex(v[1]); vens.pantsMat.color.setHex(v[2]);
    } catch(e){}
  }

  const locB = document.getElementById('locBtn');
  if(locB){
    locB.onclick = () => {
      save.loc = save.loc === 'snow' ? 'summer' : save.loc === 'summer' ? 'city' : 'snow';
      saveGame(); updLobby(); keepSkin();
    };
  }

  let distTotal = 0, lastT = performance.now();
  const baseRnd = rnd.render.bind(rnd);

  rnd.render = function(sc, cm){
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const isCity = save.loc === 'city';
    cityGrp.visible = isCity;

    if(isCity){
      if(locB) locB.textContent = '🏙 Локация: Город';
      if(g.play){
        scn.background.setHex(0x1e1b4b); scn.fog.color.setHex(0x1e1b4b);
        gndMat.color.setHex(0x1e293b);
        trees.forEach(t => t.g.visible = false);
        winterObjs.forEach(o => o.visible = false);
      }
    } else if(g.play){
      trees.forEach(t => t.g.visible = true);
    }

    if(g.play && g.intro <= 0){
      const carX = (3 - g.car) * 9.5;
      const move = g.spd * dt * 0.25;
      distTotal += move;

      const curveVal = Math.sin(distTotal * 0.011);
      const curveZ = x => Math.pow((x - carX) * 0.042, 2) * curveVal * 3.8;
      const curveAng = x => -Math.atan(2 * (x - carX) * 0.042 * 0.042 * curveVal * 3.8);

      // Изгибаем серую насыпь, рельсы и шпалы
      flexBeds.forEach(b => { b.position.z = curveZ(b.position.x); b.rotation.y = curveAng(b.position.x); });
      flexRails.forEach(r => { r.m.position.z = r.bz + curveZ(r.m.position.x); r.m.rotation.y = curveAng(r.m.position.x); });
      ties.forEach(t => { t.position.z = t._bz + curveZ(t.position.x); t.rotation.y = curveAng(t.position.x); });

      if(isCity){
        cityObjs.forEach(o => {
          o.m.position.x -= move;
          if(o.m.position.x < -140) o.m.position.x += 286;
          o.m.position.z = o.bz + curveZ(o.m.position.x);
        });
      }

      // Изгибаем наш поезд по дуге
      train.children.forEach((w, i) => {
        const wx = (2 - i) * 9.5;
        w.position.z = curveZ(wx); w.rotation.y = curveAng(wx);
      });

      // Настоящий ВСТРЕЧНЫЙ поезд: летит навстречу (-X) со скоростью основного поезда + встречной и изгибается по рельсам!
      oppTrain.position.x -= move * 2.0;
      if(oppTrain.position.x < -150) oppTrain.position.x = 160;
      oppTrain.children.forEach((w, i) => {
        const wx = oppTrain.position.x + (2 - i) * 9.5;
        w.position.z = curveZ(wx); w.rotation.y = curveAng(wx);
      });

      const curWagZ = curveZ(carX);
      vens.g.position.z += curWagZ;
      oper.g.position.z += curWagZ;
      if(guard.g.visible) guard.g.position.z += curveZ(g.gdX);
    } else {
      train.children.forEach(w => { w.position.z = 0; w.rotation.y = 0; });
      oppTrain.children.forEach(w => { w.position.z = 0; w.rotation.y = 0; });
    }

    baseRnd(sc, cm);
  };
})();
(function hardFixCityAndOppTrain(){
  oppTrain.rotation.y = 0;
  let oppX = 145;

  // Находим серые арки-препятствия («недо-туннели») из updates.js и прячем их
  const obsArr = [];
  scn.children.forEach(o => {
    if(o.isGroup && o.children.length === 3 && o.children[0].geometry && o.children[0].geometry.parameters && o.children[0].geometry.parameters.height === 4.2){
      obsArr.push(o);
    }
  });

  const vSkins = {
    default: [0x2563eb, 0xf8fafc, 0x1e293b],
    fire:    [0x18181b, 0xf97316, 0x451a03],
    cyber:   [0x3b0764, 0x06b6d4, 0x0f172a],
    oxide:   [0x090d16, 0xfacc15, 0x171717]
  };
  const oSkins = {
    o_def:  [0xdc2626, 0x1e293b],
    o_cam:  [0x4d7c0f, 0x1a2e05],
    o_neon: [0x9333ea, 0x06b6d4],
    o_pro:  [0xf8fafc, 0x0f172a]
  };

  setInterval(() => {
    // Скрываем серые арки-кубики
    obsArr.forEach(o => o.visible = false);
    const warn = document.getElementById('obsWarn');
    if(warn) warn.style.display = 'none';

    try {
      const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
      const v = vSkins[sel.v];
      if(v){ vens.coatMat.color.setHex(v[0]); vens.chestMat.color.setHex(v[1]); vens.pantsMat.color.setHex(v[2]); }
      const o = oSkins[sel.o];
      if(o){ oper.coatMat.color.setHex(o[0]); oper.chestMat.color.setHex(o[1]); }
    } catch(e){}
  }, 150);

  // Ставим каждый вагон встречного поезда строго по геометрии соседней рельсовой колеи (z = -1.8)
  const wrapRnd = rnd.render.bind(rnd);
  let lastT = performance.now();

  rnd.render = function(sc, cm){
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if(g.play && g.intro <= 0){
      const move = g.spd * dt * 0.25;
      oppX -= move * 2.0; // Встречное движение справа налево
      if(oppX < -150) oppX = 160;
      oppTrain.position.x = oppX;
      oppTrain.position.z = -1.8;

      // Берём точный изгиб от соседних шпал (ties), которые лежат строго на колее -1.8!
      oppTrain.children.forEach((w, i) => {
        const wx = oppX + (2 - i) * 9.5;
        let bestTie = null, minD = 999;
        for(let k = 1; k < ties.length; k += 2){
          const d = Math.abs(ties[k].position.x - wx);
          if(d < minD){ minD = d; bestTie = ties[k]; }
        }
        if(bestTie){
          w.position.z = bestTie.position.z + 1.8; // Смещение относительно oppTrain.position.z (-1.8)
          w.rotation.y = bestTie.rotation.y;
        }
      });
    }
    wrapRnd(sc, cm);
  };
})();
