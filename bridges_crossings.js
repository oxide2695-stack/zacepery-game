(function initBridgesAndCrossings(){
  const steelM = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.3 });
  const waterM = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15, metalness: 0.6 });
  const roadM = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const redM = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const whiteM = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // 1. Большой речной мост (широкая река + ажурные стальные фермы по бокам)
  const bridgeGrp = new THREE.Group();
  const river = new THREE.Mesh(new THREE.PlaneGeometry(36, 260), waterM);
  river.rotation.x = -Math.PI / 2; river.position.y = 0.06;
  bridgeGrp.add(river);

  [-4.4, 4.4].forEach(z => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(36, 0.35, 0.35), steelM);
    beam.position.set(0, 4.6, z); bridgeGrp.add(beam);
    for(let x = -16; x <= 16; x += 4){
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.5, 0.25), steelM);
      post.position.set(x, 2.35, z); bridgeGrp.add(post);
    }
  });
  bridgeGrp.position.x = 110;
  scn.add(bridgeGrp);
  const crossGrp = new THREE.Group();
  const road = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.28, 180), roadM);
  road.position.y = 0.14; crossGrp.add(road);

  const lamps = [];
  [-1, 1].forEach(side => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.4), redM);
    bar.position.set(side * 3.8, 1.35, side * 6.8);
    const car = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 3.6), side > 0 ? whiteM : redM);
    car.position.set(side * 1.6, 0.75, side * 9.5);
    const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), redM);
    l1.position.set(side * 3.8, 2.6, side * 5.2);
    crossGrp.add(bar, car, l1); lamps.push(l1);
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
      const blink = Math.floor(now / 350) % 2 === 0;
      lamps.forEach((l, i) => l.visible = (i % 2 === 0) ? blink : !blink);
    }
    prevRnd(sc, cm);
  };
})();
