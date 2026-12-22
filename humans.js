(function buildRealisticHumans(){
  const skin = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.48 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
  const sole = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const hairs = [0xd97706, 0x1e293b, 0x0f172a];

  function createLimb(rTop, rMid, rBot, topMat, botMat, isLeg){
    const root = new THREE.Group();
    const hipShoulder = new THREE.Mesh(new THREE.SphereGeometry(rTop, 14, 14), topMat);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rMid, 0.25, 16), topMat);
    upper.position.y = -0.125;

    const midJoint = new THREE.Group();
    midJoint.position.y = -0.25;
    const kneeElbow = new THREE.Mesh(new THREE.SphereGeometry(rMid * 0.96, 14, 14), botMat);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(rMid * 0.94, rBot, 0.25, 16), botMat);
    lower.position.y = -0.125;
    midJoint.add(kneeElbow, lower);

    if(isLeg){
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.075, 0.115), dark); shoe.position.set(0.04, -0.26, 0);
      const whiteSole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.125), sole); whiteSole.position.set(0.04, -0.30, 0);
      midJoint.add(shoe, whiteSole);
    } else {
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.085, 0.045), skin); palm.position.set(0, -0.27, 0);
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.025), skin); thumb.position.set(0.035, -0.25, 0.02);
      midJoint.add(palm, thumb);
    }
    root.add(hipShoulder, upper, midJoint);
    root.joint = midJoint;
    return root;
  }
  [vens, oper, guard].forEach((ch, idx) => {
    ch.g.children.slice().forEach(c => { if(!c.isSprite && !c.isGroup) ch.g.remove(c); });
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.135, 0.35, 16), ch.coatMat);
    chest.scale.set(0.84, 1, 1.3); chest.position.y = 0.98;
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.24, 16), ch.coatMat);
    waist.scale.set(0.85, 1, 1.24); waist.position.y = 0.70;
    ch.g.add(chest, waist);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.11, 12), skin); neck.position.y = 1.20;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 18, 16), skin);
    head.scale.set(0.94, 1.1, 0.9); head.position.y = 1.36;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14, 0, 6.28, 0, 1.8), new THREE.MeshStandardMaterial({ color: hairs[idx] }));
    hair.position.set(-0.01, 1.37, 0);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.045, 6), skin);
    nose.position.set(0.15, 1.35, 0); nose.rotation.z = -1.57;
    ch.g.add(neck, head, hair, nose);
    [-0.055, 0.055].forEach(z => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), dark); eye.position.set(0.145, 1.38, z);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skin); ear.position.set(0, 1.35, z * 2.5);
      ch.g.add(eye, ear);
    });
    [ch.legL, ch.legR, ch.armL, ch.armR].forEach(p => ch.g.remove(p));
    ch.legL = createLimb(0.095, 0.068, 0.05, ch.pantsMat, dark, true); ch.legL.position.set(0, 0.58, 0.11);
    ch.legR = createLimb(0.095, 0.068, 0.05, ch.pantsMat, dark, true); ch.legR.position.set(0, 0.58, -0.11);
    ch.armL = createLimb(0.068, 0.055, 0.042, ch.coatMat, skin, false); ch.armL.position.set(0, 1.10, 0.26);
    ch.armR = createLimb(0.068, 0.055, 0.042, ch.coatMat, skin, false); ch.armR.position.set(0, 1.10, -0.26);
    ch.g.add(ch.legL, ch.legR, ch.armL, ch.armR);
  });
  let lastCar = g.car, runT = 0;
  setInterval(() => {
    if(g.play && g.car !== lastCar){
      lastCar = g.car; runT = 1.2;
      if(g.pose !== 0){ g.pose = 0; const pb = document.getElementById('poseBtn'); if(pb) pb.textContent = 'Поза: Стоя'; }
    }
    const t = performance.now() * (g.spd > 80 ? 0.018 : 0.009);
    if(runT > 0){
      runT -= 0.05;
      [vens, oper].forEach((ch, idx) => {
        const s = Math.sin(t + idx);
        ch.legL.rotation.z = s * 0.85; ch.legR.rotation.z = -s * 0.85;
        ch.armL.rotation.z = -s * 0.75; ch.armR.rotation.z = s * 0.75;
        if(ch.legL.joint) ch.legL.joint.rotation.z = Math.min(0, -s * 0.9);
        if(ch.legR.joint) ch.legR.joint.rotation.z = Math.min(0, s * 0.9);
      });
    } else {
      [vens, oper, guard].forEach(ch => {
        const sit = ch.legL.rotation.z > 0.8;
        if(ch.legL.joint) ch.legL.joint.rotation.z = sit ? -1.45 : -0.1;
        if(ch.legR.joint) ch.legR.joint.rotation.z = sit ? -1.45 : -0.1;
      });
    }
  }, 50);
})();
