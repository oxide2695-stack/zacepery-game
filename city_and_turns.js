(function initCityAndCurves(){
  // 1. Текстура светящихся окон для городских высоток
  const winC = document.createElement('canvas'); winC.width = 128; winC.height = 256;
  const wCtx = winC.getContext('2d');
  wCtx.fillStyle = '#0f172a'; wCtx.fillRect(0, 0, 128, 256);
  for(let y = 12; y < 245; y += 22){
    for(let x = 12; x < 115; x += 24){
      wCtx.fillStyle = (x * 7 + y * 13) % 5 === 0 ? '#1e293b' : ((x + y) % 3 === 0 ? '#fef08a' : '#38bdf8');
      wCtx.fillRect(x, y, 14, 14);
    }
  }
  const winTex = new THREE.CanvasTexture(winC);
  winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;

  // 2. Создаём 3D-здания и фонари города
  const cityGrp = new THREE.Group(); scn.add(cityGrp);
  const cityObjs = [];
  const bMats = [0x1e293b, 0x334155, 0x1e1b4b].map(c => new THREE.MeshStandardMaterial({ color: c, map: winTex, roughness: 0.5 }));
  const poleM = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 });
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  for(let i = 0; i < 44; i++){
    const side = i % 2 === 0 ? 1 : -1;
    const h = 7 + (i % 5) * 4.5, w = 4.5 + (i % 3) * 2, d = 4.5 + (i % 4) * 1.5;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMats[i % 3]);
    const bx = -140 + i * 6.5, bz = side * (10 + (i % 4) * 4.5);
    b.position.set(bx, h / 2, bz);
    cityGrp.add(b); cityObjs.push({ m: b, bz });

    if(i % 2 === 0){
      const lamp = new THREE.Group();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 6), poleM); p.position.y = 2.3;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bulbM); l.position.set(0, 4.6, -side * 0.4);
      lamp.add(p, l);
      const lz = side * 4.6;
      lamp.position.set(bx + 2, 0, lz);
      cityGrp.add(lamp); cityObjs.push({ m: lamp, bz: lz });
    }
  }

  // 3. Прячем прямые длинные рельсы и строим гибкие сегменты рельсов под повороты
  scn.children.forEach(o => { if(o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.width === 300 && o.position.y > 0.3) o.visible = false; });
  ties.forEach(t => t._bz = t.position.z);

  const flexRails = [];
  const segM = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75 });
  for(let i = 0; i < 60; i++){
    const rx = -145 + i * 5;
    [1.8, -1.8].forEach(zOff => [-0.75, 0.75].forEach(r => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.12, 0.1), segM);
      seg.position.set(rx, 0.34, zOff + r);
      scn.add(seg); flexRails.push({ m: seg, bz: zOff + r });
    }));
  }
  // 4. Переключение 3 локаций: Зима -> Лето -> Город
  const locB = document.getElementById('locBtn');
  if(locB){
    locB.onclick = () => {
      save.loc = save.loc === 'snow' ? 'summer' : save.loc === 'summer' ? 'city' : 'snow';
      saveGame();
      updLobby();
    };
  }

  let distTotal = 0, lastT = performance.now();
  const baseRnd = rnd.render.bind(rnd);

  rnd.render = function(sc, cm){
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const isCity = save.loc === 'city';
    cityGrp.visible = isCity;

    // Применяем городской стиль в лобби и в заезде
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

      // Плавная кривая поворота: дорога плавно уходит влево и вправо по синусоиде
      const curveVal = Math.sin(distTotal * 0.011);
      const curveZ = x => Math.pow((x - carX) * 0.042, 2) * curveVal * 3.8;
      const curveAng = x => -Math.atan(2 * (x - carX) * 0.042 * 0.042 * curveVal * 3.8);

      // Изгибаем гибкие рельсы и шпалы по дуге поворота
      flexRails.forEach(r => {
        r.m.position.z = r.bz + curveZ(r.m.position.x);
        r.m.rotation.y = curveAng(r.m.position.x);
      });
      ties.forEach(t => {
        t.position.z = t._bz + curveZ(t.position.x);
        t.rotation.y = curveAng(t.position.x);
      });

      // Двигаем здания города и поворачиваем их вдоль дороги
      if(isCity){
        cityObjs.forEach(o => {
          o.m.position.x -= move;
          if(o.m.position.x < -140) o.m.position.x += 286;
          o.m.position.z = o.bz + curveZ(o.m.position.x);
        });
      }

      // Изгибаем каждый из 5 вагонов поезда вслед за поворотом рельсов
      train.children.forEach((w, i) => {
        const wx = (2 - i) * 9.5;
        w.position.z = curveZ(wx);
        w.rotation.y = curveAng(wx);
      });

      // Сдвигаем героев вместе с крышей текущего вагона
      const curWagZ = curveZ(carX);
      vens.g.position.z += curWagZ;
      oper.g.position.z += curWagZ;
      if(guard.g.visible) guard.g.position.z += curveZ(g.gdX);
    } else {
      // Возвращаем прямой состав в лобби и кат-сцене
      train.children.forEach(w => { w.position.z = 0; w.rotation.y = 0; });
    }

    baseRnd(sc, cm);
  };
})();
