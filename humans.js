(function cleanHumansAndPoses(){
  const skin = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.48 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
  const sole = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const hairs = [0x92400e, 0x1e293b, 0x0f172a];

  function limb(r1, r2, r3, m1, m2, leg){
    const g = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(r1, 12, 12), m1);
    const u = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, 0.25, 14), m1); u.position.y = -0.125;
    const j = new THREE.Group(); j.position.y = -0.25;
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(r2 * 0.96, 12, 12), m2);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(r2 * 0.94, r3, 0.25, 14), m2); l.position.y = -0.125;
    j.add(s2, l);
    if(leg){
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.13), dark); sh.position.set(0.04, -0.26, 0);
      const sl = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 0.14), sole); sl.position.set(0.04, -0.30, 0);
      j.add(sh, sl);
    } else {
      const pm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.05), skin); pm.position.set(0, -0.27, 0);
      j.add(pm);
    }
    g.add(s1, u, j); g.joint = j; return g;
  }

  [vens, oper, guard].forEach((ch, i) => {
    ch.g.children.slice().forEach(c => { if(!c.isSprite && !c.isGroup) ch.g.remove(c); });
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.145, 0.35, 16), ch.coatMat); chest.scale.set(0.86, 1, 1.32); chest.position.y = 0.98;
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.24, 16), ch.coatMat); waist.scale.set(0.86, 1, 1.25); waist.position.y = 0.70;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.11, 12), skin); neck.position.y = 1.20;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), skin); head.scale.set(0.95, 1.08, 0.92); head.position.y = 1.36;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.157, 16, 12, 0, 6.28, 0, 1.15), new THREE.MeshStandardMaterial({ color: hairs[i] })); hair.scale.set(0.98, 0.85, 0.95); hair.position.set(-0.02, 1.41, 0);
    ch.g.add(chest, waist, neck, head, hair);
    [-0.055, 0.055].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), dark); e.position.set(0.145, 1.38, z); ch.g.add(e); });
    [ch.legL, ch.legR, ch.armL, ch.armR].forEach(p => ch.g.remove(p));
    ch.legL = limb(0.115, 0.088, 0.068, ch.pantsMat, dark, true); ch.legL.position.set(0, 0.58, 0.115);
    ch.legR = limb(0.115, 0.088, 0.068, ch.pantsMat, dark, true); ch.legR.position.set(0, 0.58, -0.115);
    ch.armL = limb(0.088, 0.072, 0.058, ch.coatMat, skin, false); ch.armL.position.set(0, 1.10, 0.27);
    ch.armR = limb(0.088, 0.072, 0.058, ch.coatMat, skin, false); ch.armR.position.set(0, 1.10, -0.27);
    ch.g.add(ch.legL, ch.legR, ch.armL, ch.armR);
  });
  const POSES = [
    { y: 3.12, rz: 0.0,   l: 0.0,  k: 0.0,   a: 0.15, e: 0.25 }, // 0: Стоя
    { y: 2.68, rz: -0.1,  l: 1.5,  k: -1.55, a: 0.5,  e: 0.35 }, // 1: Сидя
    { y: 3.48, rz: -1.52, l: 1.5,  k: -1.55, a: 1.52, e: 0.0  }, // 2: На четвереньках (ровно на крыше)
    { y: 3.28, rz: -1.57, l: 0.0,  k: 0.0,   a: 2.8,  e: 0.15 }  // 3: Лёжа на крыше (не проваливаются)
  ];

  const cur = new Map();
  let visCar = g.car, prevCar = g.car, runT = 0, lastT = performance.now();
  const baseRnd = rnd.render.bind(rnd);

  rnd.render = function(sc, cm){
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;

    if(g.play && g.intro <= 0){
      const carX = (3 - g.car) * 9.5;

            // 1. Сцена спасения за руки (когда нажата кнопка ПОМОЧЬ)
      if(g.rescue > 0 && g.victim){
        const r = g.victim === 'oper' ? vens : oper;
        const f = g.victim === 'oper' ? oper : vens;
        const p = 1 - Math.max(0, Math.min(1, g.rescue / 1.5));

        r.g.position.set(carX, 3.12, 2.75);
        r.g.rotation.set(0, -Math.PI / 2, p < 0.7 ? 0.55 : 0.1);
        r.legL.rotation.z = r.legR.rotation.z = 1.48;
        if(r.legL.joint) r.legL.joint.rotation.z = r.legR.joint.rotation.z = -1.55;
        r.armL.rotation.z = r.armR.rotation.z = p < 0.7 ? 1.35 : 0.6;
        if(r.armL.joint) r.armL.joint.rotation.z = r.armR.joint.rotation.z = 0.1;

        f.g.rotation.set(0, Math.PI / 2, THREE.MathUtils.lerp(0.05, 0.95, p));
        f.g.position.set(carX, THREE.MathUtils.lerp(2.15, 3.15, p), THREE.MathUtils.lerp(3.32, 2.45, Math.max(0, (p - 0.35) / 0.65)));
        f.armL.rotation.z = f.armR.rotation.z = 2.75;
        if(f.armL.joint) f.armL.joint.rotation.z = f.armR.joint.rotation.z = 0.1;
        cur.clear();

      } else if(g.risk < 95){
        // 2. Плавный перебег на другой вагон + обычные позы
        if(g.car !== prevCar){ prevCar = g.car; runT = 1.0; g.pose = 0; }
        visCar = THREE.MathUtils.lerp(visCar, g.car, dt * 4.5);
        if(Math.abs(visCar - g.car) < 0.02) visCar = g.car;
        const shiftX = ((3 - visCar) * 9.5) - carX;
        const running = runT > 0 || Math.abs(visCar - g.car) > 0.03;
        if(running) runT = Math.max(0, runT - dt);

        vens.g.position.set(carX + shiftX, vens.g.position.y, THREE.MathUtils.lerp(vens.g.position.z, 1.35, 0.15));
        oper.g.position.set(carX + shiftX, oper.g.position.y, THREE.MathUtils.lerp(oper.g.position.z, 2.25, 0.15));
        cam.position.x += shiftX;

        const tgt = POSES[g.pose] || POSES[0];
        const spd = Math.min(1, dt * 9);

        [vens, oper].forEach((ch, idx) => {
          if(running){
            const s = Math.sin(now * 0.016 + idx);
            ch.g.position.y = 3.12; ch.g.rotation.set(0, g.car > visCar ? Math.PI : 0, 0);
            ch.legL.rotation.z = s * 0.85; ch.legR.rotation.z = -s * 0.85;
            ch.armL.rotation.z = -s * 0.75; ch.armR.rotation.z = s * 0.75;
            if(ch.legL.joint) ch.legL.joint.rotation.z = Math.min(0, -s * 0.9);
            if(ch.legR.joint) ch.legR.joint.rotation.z = Math.min(0, s * 0.9);
            cur.delete(ch);
          } else {
            if(!cur.has(ch)) cur.set(ch, { ...tgt });
            const c = cur.get(ch);
            for(let k in tgt) c[k] = THREE.MathUtils.lerp(c[k], tgt[k], spd);
            ch.g.position.y = c.y;
            ch.g.rotation.set(0, THREE.MathUtils.lerp(ch.g.rotation.y, 0, spd), c.rz);
            ch.legL.rotation.z = ch.legR.rotation.z = c.l;
            ch.armL.rotation.z = ch.armR.rotation.z = c.a;
            if(ch.legL.joint) ch.legL.joint.rotation.z = ch.legR.joint.rotation.z = c.k;
            if(ch.armL.joint) ch.armL.joint.rotation.z = ch.armR.joint.rotation.z = c.e;
          }
        });
      }
    } else {
      visCar = g.car; prevCar = g.car; runT = 0; cur.clear();
    }
    baseRnd(sc, cm);
  };
})();
