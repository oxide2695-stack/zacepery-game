(function initBridgesAndCrossings(){
  const steelM = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.3 });
  const waterM = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15, metalness: 0.6 });
  const roadM  = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const redM   = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const darkM  = new THREE.MeshLambertMaterial({ color: 0x090d16 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.8 });
  const headM  = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // 1. Речной мост
  const bridgeGrp = new THREE.Group();
  const river = new THREE.Mesh(new THREE.PlaneGeometry(38, 260), waterM);
  river.rotation.x = -Math.PI / 2; river.position.y = 0.06; bridgeGrp.add(river);
  [-4.4, 4.4].forEach(z => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(38, 0.35, 0.35), steelM); beam.position.set(0, 4.6, z); bridgeGrp.add(beam);
    for(let x = -16; x <= 16; x += 4){
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.5, 0.25), steelM); post.position.set(x, 2.35, z); bridgeGrp.add(post);
    }
  });
  bridgeGrp.position.x = 110; scn.add(bridgeGrp);

  // 2. Узнаваемый ж/д переезд с разметкой, настилом, крестами, шлагбаумами и машинами
  const crossGrp = new THREE.Group();
  const road = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.28, 180), roadM); road.position.y = 0.14;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.32, 6.2), steelM); deck.position.y = 0.16;
  crossGrp.add(road, deck);

  for(let z = -80; z <= 80; z += 6){
    if(Math.abs(z) < 5) continue;
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.30, 2.8), whiteM); line.position.set(0, 0.15, z); crossGrp.add(line);
  }
  const lamps = [];
  [-1, 1].forEach(side => {
    const stopL = new THREE.Mesh(new THREE.MeshBasicMaterial({ color: 0xf8fafc }), new THREE.BoxGeometry(3.8, 0.31, 0.35));
    stopL.position.set(side * 2.1, 0.15, side * 5.6);

    // Полосатый красно-белый шлагбаум на тумбе
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), whiteM);
    box.position.set(side * 4.1, 0.7, side * 6.4);
    for(let s = 0; s < 6; s++){
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.72), s % 2 ? redM : whiteM);
      seg.position.set(side * 4.1, 1.25, side * (6.1 - s * 0.72));
      crossGrp.add(seg);
    }

    // Светофор со знаком «Андреевский крест» (X)
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8), darkM);
    mast.position.set(side * 4.1, 1.7, side * 5.2);
    const x1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.16), redM); x1.position.set(side * 4.1, 3.1, side * 5.2); x1.rotation.x = 0.78;
    const x2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.16), redM); x2.position.set(side * 4.1, 3.1, side * 5.2); x2.rotation.x = -0.78;
    const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), redM); l1.position.set(side * 4.1, 2.45, side * 5.0);
    const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), redM); l2.position.set(side * 4.1, 2.45, side * 5.4);
    crossGrp.add(stopL, box, mast, x1, x2, l1, l2);
    lamps.push(l1, l2);

    // Детализированная машина: кузов, салон со стёклами, 4 колеса и светящиеся фары
    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 3.8), side > 0 ? whiteM : redM); body.position.y = 0.65;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 1.9), glassM); cabin.position.set(0, 1.28, -side * 0.15);
    car.add(body, cabin);
    [-0.95, 0.95].forEach(wx => [-1.15, 1.15].forEach(wz => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 10), darkM);
      wh.rotation.z = 1.57; wh.position.set(wx, 0.34, wz); car.add(wh);
    }));
    [-0.6, 0.6].forEach(fx => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), headM);
      hl.position.set(fx, 0.68, -side * 1.92); car.add(hl);
    });
    car.position.set(side * 1.9, 0.15, side * 9.5);
    crossGrp.add(car);
  });
  crossGrp.position.x = 240; scn.add(crossGrp);

  let lastT = performance.now();
  const prevRnd = rnd.render.bind(rnd);

  rnd.render = function(sc, cm){
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if(g.play && g.intro <= 0){
      const move = g.spd * dt * 0.25;
      [bridgeGrp, crossGrp].forEach((grp, idx) => {
        grp.position.x -= move;
        if(grp.position.x < -150) grp.position.x = 260 + idx * 120;
        let bestT = null, minD = 999;
        for(let i = 0; i < ties.length; i += 2){
          const d = Math.abs(ties[i].position.x - grp.position.x);
          if(d < minD){ minD = d; bestT = ties[i]; }
        }
        if(bestT){ grp.position.z = bestT.position.z - 1.8; grp.rotation.y = bestT.rotation.y; }
      });

      // Убираем городские дома и ёлки с воды реки и с полотна переезда!
      scn.traverse(o => {
        if(o.isGroup && o !== train && o !== oppTrain && o !== bridgeGrp && o !== crossGrp && o !== vens.g && o !== oper.g && o !== guard.g && Math.abs(o.position.z) > 4.2){
          const onWater = Math.abs(o.position.x - bridgeGrp.position.x) < 23;
          const onRoad  = Math.abs(o.position.x - crossGrp.position.x) < 8;
          o.visible = !(onWater || onRoad);
        }
      });

      const blink = Math.floor(now / 350) % 2 === 0;
      lamps.forEach((l, i) => l.visible = (i % 2 === 0) ? blink : !blink);
    }
    prevRnd(sc, cm);
  };
})();
