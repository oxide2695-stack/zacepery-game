(function buildRealisticHumans(){
  const skin = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.48 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
  const sole = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const hairs = [0x92400e, 0x1e293b, 0x0f172a];

  function createLimb(rTop, rMid, rBot, topMat, botMat, isLeg){
    const root = new THREE.Group();
    const hipShoulder = new THREE.Mesh(new THREE.SphereGeometry(rTop, 14, 14), topMat);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rMid, 0.25, 16), topMat);
    upper.position.y = -0.125;

    const midJoint = new THREE.Group(); midJoint.position.y = -0.25;
    const kneeElbow = new THREE.Mesh(new THREE.SphereGeometry(rMid * 0.98, 14, 14), botMat);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(rMid * 0.96, rBot, 0.25, 16), botMat);
    lower.position.y = -0.125;
    midJoint.add(kneeElbow, lower);

    if(isLeg){
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.13), dark); shoe.position.set(0.04, -0.26, 0);
      const whiteSole = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.14), sole); whiteSole.position.set(0.04, -0.30, 0);
      midJoint.add(shoe, whiteSole);
    } else {
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.095, 0.055), skin); palm.position.set(0, -0.27, 0);
      midJoint.add(palm);
    }
    root.add(hipShoulder, upper, midJoint);
    root.joint = midJoint;
    return root;
  }
  [vens, oper, guard].forEach((ch, idx) => {
    ch.g.children.slice().forEach(c => { if(!c.isSprite && !c.isGroup) ch.g.remove(c); });
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.145, 0.35, 16), ch.coatMat);
    chest.scale.set(0.86, 1, 1.32); chest.position.y = 0.98;
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.24, 16), ch.coatMat);
    waist.scale.set(0.86, 1, 1.25); waist.position.y = 0.70;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.11, 12), skin); neck.position.y = 1.20;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), skin);
    head.scale.set(0.95, 1.08, 0.92); head.position.y = 1.36;

    // Аккуратная плоская причёска сверху, не похожая на каску
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.157, 16, 12, 0, 6.28, 0, 1.15), new THREE.MeshStandardMaterial({ color: hairs[idx] }));
    hair.scale.set(0.98, 0.85, 0.95); hair.position.set(-0.02, 1.41, 0);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.045, 6), skin);
    nose.position.set(0.15, 1.35, 0); nose.rotation.z = -1.57;
    ch.g.add(chest, waist, neck, head, hair, nose);

    [-0.055, 0.055].forEach(z => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), dark); eye.position.set(0.145, 1.38, z);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skin); ear.position.set(0, 1.35, z * 2.5);
      ch.g.add(eye, ear);
    });

    // Утолщённые руки и ноги (нормальные пропорции)
    [ch.legL, ch.legR, ch.armL, ch.armR].forEach(p => ch.g.remove(p));
    ch.legL = createLimb(0.115, 0.088, 0.068, ch.pantsMat, dark, true); ch.legL.position.set(0, 0.58, 0.115);
    ch.legR = createLimb(0.115, 0.088, 0.068, ch.pantsMat, dark, true); ch.legR.position.set(0, 0.58, -0.115);
    ch.armL = createLimb(0.088, 0.072, 0.058, ch.coatMat, skin, false); ch.armL.position.set(0, 1.10, 0.27);
    ch.armR = createLimb(0.088, 0.072, 0.058, ch.coatMat, skin, false); ch.armR.position.set(0, 1.10, -0.27);
    ch.g.add(ch.legL, ch.legR, ch.armL, ch.armR);
  });
  let visCar = g.car, prevCar = g.car, runT = 0, lastT = performance.now();
  const prevRnd = rnd.render.bind(rnd);

  rnd.render = function(sc, cm){
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if(g.play && g.intro <= 0){
      if(g.car !== prevCar){
        prevCar = g.car;
        runT = 1.0;
        if(g.pose !== 0){
          g.pose = 0;
          const pb = document.getElementById('poseBtn');
          if(pb) pb.textContent = 'Поза: Стоя';
        }
      }

      // Плавное перемещение позиции по крыше от старого вагона к новому без телепорта
      visCar = THREE.MathUtils.lerp(visCar, g.car, dt * 4.5);
      if(Math.abs(visCar - g.car) < 0.02) visCar = g.car;

      const smoothX = (3 - visCar) * 9.5;
      const dir = g.car > visCar ? -1 : 1;

      if(runT > 0 || Math.abs(visCar - g.car) > 0.03){
        runT = Math.max(0, runT - dt);
        const freq = g.spd > 80 ? 18 : 10;
        const t = now * 0.001 * freq;
        const speedShift = smoothX - ((3 - g.car) * 9.5);

        [vens, oper].forEach((ch, idx) => {
          ch.g.position.x += speedShift;
          ch.g.rotation.y = dir < 0 ? Math.PI : 0;
          const s = Math.sin(t + idx);
          ch.legL.rotation.z = s * 0.9; ch.legR.rotation.z = -s * 0.9;
          ch.armL.rotation.z = -s * 0.8; ch.armR.rotation.z = s * 0.8;
          if(ch.legL.joint) ch.legL.joint.rotation.z = Math.min(0, -s * 0.95);
          if(ch.legR.joint) ch.legR.joint.rotation.z = Math.min(0, s * 0.95);
        });
        cam.position.x += speedShift;
      } else {
        [vens, oper, guard].forEach(ch => {
          const sit = ch.legL.rotation.z > 0.8;
          if(ch.legL.joint) ch.legL.joint.rotation.z = sit ? -1.45 : -0.1;
          if(ch.legR.joint) ch.legR.joint.rotation.z = sit ? -1.45 : -0.1;
        });
      }
    } else {
      visCar = g.car; prevCar = g.car; runT = 0;
    }

    prevRnd(sc, cm);
  };
})();
(function smoothHumanPoses(){
  const POSES = [
    // 0: Стоя (уверенная стойка с легким приседом на коленях)
    { y: 3.00, rz: 0.05, lL: -0.1, lR: 0.1, kL: -0.15, kR: -0.15, aL: 0.2, aR: -0.2, eL: 0.3, eR: 0.3 },
    // 1: Сидя на крыше (ноги согнуты в коленях, руки упираются сзади/на коленях)
    { y: 2.52, rz: -0.15, lL: 1.45, lR: 1.45, kL: -1.65, kR: -1.65, aL: 0.65, aR: 0.65, eL: 0.4, eR: 0.4 },
    // 2: На четвереньках (спина параллельно крыше, упор на колени и прямые руки)
    { y: 2.48, rz: -1.45, lL: 1.45, lR: 1.45, kL: -1.55, kR: -1.55, aL: 1.45, aR: 1.45, eL: 0.05, eR: 0.05 },
    // 3: Лёжа на животе (плотно прижаты к крыше от ветра и туннелей)
    { y: 2.22, rz: -1.56, lL: 0.05, lR: 0.05, kL: -0.05, kR: -0.05, aL: 2.8, aR: 2.8, eL: 0.2, eR: 0.2 }
  ];

  // Добавляем сгиб в локтях при создании рук, если его еще нет
  [vens, oper, guard].forEach(ch => {
    if(ch.armL && !ch.armL.elbow) ch.armL.elbow = ch.armL.joint;
    if(ch.armR && !ch.armR.elbow) ch.armR.elbow = ch.armR.joint;
  });

  const state = new Map();
  let lastT = performance.now();

  const origRender = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if(g.play && g.intro <= 0 && g.risk < 95){
      const target = POSES[g.pose] || POSES[0];
      const lerpSpd = Math.min(1, dt * 8.5); // Плавность анимации

      [vens, oper].forEach((ch, idx) => {
        // Не ломаем анимацию бега, если герой прямо сейчас перебегает на другой вагон
        const isRunning = Math.abs(ch.legL.rotation.z) > 0.4 && g.pose === 0 && (Math.abs(ch.legL.rotation.z + ch.legR.rotation.z) < 0.2);
        if(isRunning) { state.delete(ch); return; }

        if(!state.has(ch)){
          state.set(ch, { ...target });
        }
        const cur = state.get(ch);

        // Плавный переход всех суставов
        for(let k in target){
          cur[k] = THREE.MathUtils.lerp(cur[k], target[k], lerpSpd);
        }

        // Лёгкое покачивание от скорости поезда
        const sway = Math.sin(now * 0.012 + idx) * (g.spd / 160) * 0.04;

        ch.g.position.y = cur.y;
        ch.g.rotation.z = cur.rz + sway;
        ch.legL.rotation.z = cur.lL;
        ch.legR.rotation.z = cur.lR;
        ch.armL.rotation.z = cur.aL;
        ch.armR.rotation.z = cur.aR;

        if(ch.legL.joint) ch.legL.joint.rotation.z = cur.kL;
        if(ch.legR.joint) ch.legR.joint.rotation.z = cur.kR;
        if(ch.armL.elbow) ch.armL.elbow.rotation.z = cur.eL;
        if(ch.armR.elbow) ch.armR.elbow.rotation.z = cur.eR;
      });
    } else {
      state.clear();
    }

    origRender(sc, cm);
  };
})();

(function smoothPosesAndRescue(){
  // Крыша вагона находится на высоте y = 3.05 — все позы теперь строго НАД крышей
  const POSES = [
    // 0: Стоя
    { y: 3.05, rz: 0.04, lL: -0.08, lR: 0.08, kL: -0.12, kR: -0.12, aL: 0.18, aR: -0.18, eL: 0.25, eR: 0.25 },
    // 1: Сидя на крыше (ноги согнуты, сидят на поверхности)
    { y: 3.12, rz: -0.12, lL: 1.48, lR: 1.48, kL: -1.55, kR: -1.55, aL: 0.55, aR: 0.55, eL: 0.35, eR: 0.35 },
    // 2: На четвереньках (колени и ладони упираются ровно в крышу y=3.05)
    { y: 3.42, rz: -1.48, lL: 1.48, lR: 1.48, kL: -1.52, kR: -1.52, aL: 1.48, aR: 1.48, eL: 0.05, eR: 0.05 },
    // 3: Лёжа на животе прямо на крыше (хорошо видны сверху)
    { y: 3.18, rz: -1.56, lL: 0.04, lR: 0.04, kL: -0.04, kR: -0.04, aL: 2.75, aR: 2.75, eL: 0.15, eR: 0.15 }
  ];

  [vens, oper, guard].forEach(ch => {
    if(ch.armL && !ch.armL.elbow) ch.armL.elbow = ch.armL.joint;
    if(ch.armR && !ch.armR.elbow) ch.armR.elbow = ch.armR.joint;
  });

  const state = new Map();
  let lastT = performance.now();
  const origRender = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if(g.play && g.intro <= 0){
      // --- 1. Сцена спасения напарника за руки (g.rescue > 0) ---
      if(g.rescue > 0 && g.victim){
        const rescuer = g.victim === 'oper' ? vens : oper;
        const fallen  = g.victim === 'oper' ? oper : vens;
        const p = 1 - Math.max(0, Math.min(1, g.rescue / 1.5)); // Прогресс от 0 до 1

        // Спасатель подходит к правому краю крыши (z = 2.85) и разворачивается лицом к висящему
        rescuer.g.position.x = fallen.g.position.x;
        rescuer.g.position.z = THREE.MathUtils.lerp(1.8, 2.82, Math.min(1, p * 2.5));
        rescuer.g.position.y = 3.12;
        rescuer.g.rotation.y = -Math.PI / 2; // Лицом к краю крыши!
        rescuer.g.rotation.z = p < 0.65 ? -0.85 : THREE.MathUtils.lerp(-0.85, -0.1, (p - 0.65) / 0.35);

        // Садится на колени у края и протягивает обе руки вниз к рукам напарника
        rescuer.legL.rotation.z = 1.45; rescuer.legR.rotation.z = 1.45;
        if(rescuer.legL.joint) rescuer.legL.joint.rotation.z = -1.55;
        if(rescuer.legR.joint) rescuer.legR.joint.rotation.z = -1.55;
        rescuer.armL.rotation.z = p < 0.65 ? 1.75 : 0.9;
        rescuer.armR.rotation.z = p < 0.65 ? 1.75 : 0.9;
        if(rescuer.armL.elbow) rescuer.armL.elbow.rotation.z = 0.1;
        if(rescuer.armR.elbow) rescuer.armR.elbow.rotation.z = 0.1;

        // Повисший напарник тянет руки вверх к спасателю и поднимается на крышу
        fallen.g.rotation.y = Math.PI / 2; // Лицом к спасателю
        fallen.g.rotation.z = THREE.MathUtils.lerp(-0.15, -1.2, p);
        fallen.g.position.y = THREE.MathUtils.lerp(2.05, 3.18, Math.max(0, (p - 0.25) / 0.75));
        fallen.g.position.z = THREE.MathUtils.lerp(3.45, 2.55, Math.max(0, (p - 0.35) / 0.65));
        fallen.armL.rotation.z = 2.85; fallen.armR.rotation.z = 2.85;
        if(fallen.armL.elbow) fallen.armL.elbow.rotation.z = 0.1;
        if(fallen.armR.elbow) fallen.armR.elbow.rotation.z = 0.1;

        state.clear();
        origRender(sc, cm);
        return;
      }

      // --- 2. Плавная смена обычных поз строго над крышей ---
      if(g.risk < 95){
        const target = POSES[g.pose] || POSES[0];
        const lerpSpd = Math.min(1, dt * 8.5);

        [vens, oper].forEach((ch, idx) => {
          const isRunning = Math.abs(ch.legL.rotation.z) > 0.4 && g.pose === 0 && (Math.abs(ch.legL.rotation.z + ch.legR.rotation.z) < 0.2);
          if(isRunning){ state.delete(ch); return; }

          if(!state.has(ch)) state.set(ch, { ...target });
          const cur = state.get(ch);
          for(let k in target) cur[k] = THREE.MathUtils.lerp(cur[k], target[k], lerpSpd);

          const sway = Math.sin(now * 0.012 + idx) * (g.spd / 160) * 0.04;
          ch.g.position.y = cur.y;
          ch.g.rotation.z = cur.rz + sway;
          ch.legL.rotation.z = cur.lL; ch.legR.rotation.z = cur.lR;
          ch.armL.rotation.z = cur.aL; ch.armR.rotation.z = cur.aR;
          if(ch.legL.joint) ch.legL.joint.rotation.z = cur.kL;
          if(ch.legR.joint) ch.legR.joint.rotation.z = cur.kR;
          if(ch.armL.elbow) ch.armL.elbow.rotation.z = cur.eL;
          if(ch.armR.elbow) ch.armR.elbow.rotation.z = cur.eR;
        });
      }
    } else {
      state.clear();
    }

    origRender(sc, cm);
  };
})();
(function finalPoseAndRescueFix(){
  const finalRender = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    if(g.play && g.intro <= 0){
      if(g.rescue > 0 && g.victim){
        const rescuer = g.victim === 'oper' ? vens : oper;
        const fallen  = g.victim === 'oper' ? oper : vens;
        const p = 1 - Math.max(0, Math.min(1, g.rescue / 1.5));

        // Спасатель подходит к правому краю крыши, поворачивается лицом к борту (rotation.y = -PI/2) и тянет руки вниз
        rescuer.g.position.set(fallen.g.position.x, 3.18, 2.85);
        rescuer.g.rotation.set(0, -Math.PI / 2, p < 0.65 ? -0.95 : -0.15);
        rescuer.armL.rotation.z = p < 0.65 ? 1.85 : 0.8;
        rescuer.armR.rotation.z = p < 0.65 ? 1.85 : 0.8;

        // Повисший напарник развёрнут лицом к спасателю (rotation.y = PI/2), тянет руки вверх и поднимается на крышу
        fallen.g.rotation.set(0, Math.PI / 2, THREE.MathUtils.lerp(-0.1, -1.4, p));
        fallen.g.position.set(
          fallen.g.position.x,
          THREE.MathUtils.lerp(2.15, 3.25, Math.max(0, (p - 0.2) / 0.8)),
          THREE.MathUtils.lerp(3.48, 2.35, Math.max(0, (p - 0.3) / 0.7))
        );
        fallen.armL.rotation.z = 2.9;
        fallen.armR.rotation.z = 2.9;
      } else if(g.risk < 95){
        // Возвращаем героев на свои полосы (1.35 и 2.25), чтобы не слипались в одну модельку
        vens.g.position.z = THREE.MathUtils.lerp(vens.g.position.z, 1.35, 0.15);
        oper.g.position.z = THREE.MathUtils.lerp(oper.g.position.z, 2.25, 0.15);

        // Жёстко держим персонажей НАД крышей в позах «На четвереньках» (2) и «Лёжа» (3)
        [vens, oper].forEach(ch => {
          const isRunning = Math.abs(ch.legL.rotation.z) > 0.4 && g.pose === 0 && (Math.abs(ch.legL.rotation.z + ch.legR.rotation.z) < 0.2);
          if(!isRunning) ch.g.rotation.y = THREE.MathUtils.lerp(ch.g.rotation.y, 0, 0.2);

          if(g.pose === 2){
            ch.g.position.y = 3.55;
            ch.g.rotation.z = -1.52;
          } else if(g.pose === 3){
            ch.g.position.y = 3.22;
            ch.g.rotation.z = -1.57;
          }
        });
      }
    }
    finalRender(sc, cm);
  };
})();
