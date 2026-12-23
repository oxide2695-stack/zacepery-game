(function initPantographsAndWires(){
  const metalM = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
  const redInsM = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  const sparkM = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const wireM = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  // 1. Ставим токоприёмники (пантографы) на 2-й и 4-й вагоны (индексы 1 и 3)
  const pantos = [];
  [1, 3].forEach(wIdx => {
    const wag = train.children[wIdx];
    if(!wag) return;
    const pGrp = new THREE.Group();
    pGrp.position.set(0, 3.04, 0);

    [-0.45, 0.45].forEach(x => [-0.45, 0.45].forEach(z => {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 8), redInsM);
      ins.position.set(x, 0.08, z); pGrp.add(ins);
    }));

    const armLow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), metalM);
    armLow.position.set(-0.2, 0.42, 0); armLow.rotation.z = 0.55;
    const armHigh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.05), metalM);
    armHigh.position.set(-0.2, 0.92, 0); armHigh.rotation.z = -0.55;
    const ski = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.35), metalM);
    ski.position.set(0.22, 1.22, 0);
    pGrp.add(armLow, armHigh, ski);

    wag.add(pGrp);
    pantos.push({ wIdx, grp: pGrp, ski });
  });

  // 2. Опоры контактной сети и натянутые провода вдоль путей
  const poles = [];
  for(let i = 0; i < 24; i++){
    const px = -140 + i * 12;
    const pole = new THREE.Group();
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.2, 8), metalM); mast.position.y = 2.6;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 5.4), metalM); beam.position.set(0, 4.9, -2.1);
    const wire1 = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.03, 0.03), wireM); wire1.position.set(6, 4.3, -2.5);
    const wire2 = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.03, 0.03), wireM); wire2.position.set(6, 4.3, -6.1);
    pole.add(mast, beam, wire1, wire2);
    pole.position.set(px, 0, 4.3);
    scn.add(pole); poles.push(pole);
  }
  const sparks = [];
  for(let i = 0; i < 16; i++){
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), sparkM);
    sp.visible = false; scn.add(sp);
    sparks.push({ m: sp, vx: 0, vy: 0, vz: 0, life: 0 });
  }

  let spTimer = 0, lastT = performance.now();
  const baseRnd = rnd.render.bind(rnd);

  rnd.render = function(sc, cm){
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if(g.play && g.intro <= 0){
      const move = g.spd * dt * 0.25;
            poles.forEach(p => {
        p.position.x -= move;
        if(p.position.x < -140) p.position.x += 288;
        let bestT = null, minD = 999;
        for(let i = 0; i < ties.length; i += 2){
          const d = Math.abs(ties[i].position.x - p.position.x);
          if(d < minD){ minD = d; bestT = ties[i]; }
        }
        if(bestT){
          p.position.z = bestT.position.z + 2.5;
          p.rotation.y = bestT.rotation.y;
        }
      });
      

      spTimer -= dt;
      if(spTimer <= 0 && g.spd > 40){
        spTimer = Math.max(0.05, 0.35 - g.spd * 0.0004);
        const p = pantos[Math.floor(Math.random() * pantos.length)];
        const wag = train.children[p.wIdx];
        if(wag){
          const wx = wag.position.x + 0.22, wz = train.position.z + wag.position.z;
          for(let k = 0; k < 3; k++){
            const s = sparks.find(item => item.life <= 0);
            if(s){
              s.life = 0.25; s.m.visible = true;
              s.m.position.set(wx, 4.26, wz + (Math.random() - 0.5) * 0.8);
              s.vx = -move * 15 - Math.random() * 4;
              s.vy = (Math.random() - 0.3) * 3;
              s.vz = (Math.random() - 0.5) * 3;
            }
          }
        }
      }

      if((g.car === 2 || g.car === 4) && g.pose === 0 && !g.free){
        g.risk = Math.min(100, g.risk + 28 * dt);
      }
    }

    sparks.forEach(s => {
      if(s.life > 0){
        s.life -= dt;
        s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt;
        s.m.scale.setScalar(s.life * 4);
        if(s.life <= 0) s.m.visible = false;
      }
    });

    baseRnd(sc, cm);
  };
})();
