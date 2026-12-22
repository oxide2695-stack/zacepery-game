(function addMythicDetails(){
  const iceMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.15, transparent: true, opacity: 0.9 });
  const waveMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, emissive: 0x1d4ed8, emissiveIntensity: 0.4, roughness: 0.3, side: THREE.DoubleSide });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });

  const grp = new THREE.Group();

  // 1. Многослойный волнистый шлейф (как нижняя часть наряда на скриншоте)
  for(let i = 0; i < 6; i++){
    const ang = (i / 6) * Math.PI * 2;
    const flap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 4), i % 2 === 0 ? waveMat : iceMat);
    flap.position.set(Math.cos(ang) * 0.16, 0.36, Math.sin(ang) * 0.22);
    flap.rotation.set(Math.sin(ang) * 0.35, ang, -Math.cos(ang) * 0.35);
    grp.add(flap);
  }

  // 2. Острые ледяные кристаллы на плечах и спине + золотой корсет-пояс
  [-0.26, 0.26].forEach(z => {
    const spike1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), iceMat);
    spike1.scale.set(0.7, 1.9, 0.7); spike1.position.set(0, 1.18, z); spike1.rotation.x = z > 0 ? -0.5 : 0.5;
    const hipGold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.04), goldMat);
    hipGold.position.set(0.04, 0.56, z * 0.72); hipGold.rotation.y = z > 0 ? -0.4 : 0.4;
    grp.add(spike1, hipGold);
  });

  // 3. Парящие ледяные кристаллы вокруг героя
  const shards = [];
  for(let i = 0; i < 4; i++){
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), iceMat);
    grp.add(s); shards.push(s);
  }

  vens.g.add(grp);

  // Превью-кнопка в лобби, чтобы сразу увидеть детализацию на персонаже
  const prevBtn = document.createElement('button');
  prevBtn.className = 'btn';
  prevBtn.style.cssText = 'position:fixed;bottom:110px;left:14px;background:linear-gradient(135deg,#0284c7,#38bdf8);border:1px solid #bae6fd;pointer-events:auto;z-index:35';
  prevBtn.textContent = '❄️ Превью образа';
  let forcePreview = false;
  prevBtn.onclick = () => {
    forcePreview = !forcePreview;
    prevBtn.textContent = forcePreview ? '✅ Превью ВКЛ' : '❄️ Превью образа';
  };
  document.getElementById('lobby')?.appendChild(prevBtn);

  setInterval(() => {
    const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
    const show = forcePreview || sel.v === 'ice_veil';
    grp.visible = show;
    if(show){
      const t = performance.now() * 0.003;
      shards.forEach((s, i) => {
        const a = t + (i * Math.PI / 2);
        s.position.set(Math.cos(a) * 0.38, 0.9 + Math.sin(t * 1.5 + i) * 0.22, Math.sin(a) * 0.38);
        s.rotation.y = a * 2;
      });
    }
  }, 40);
})();
(function initPubgInvAndBag(){
  // 1. Объёмный 3D-рюкзак «Ночной ужас» (как на 2-м скриншоте)
  const horrorBag = new THREE.Group();
  const bagBody = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 });
  const bagTrim = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.5 });
  const glowOrg = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.1 });
  const mouthYel = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.6 });

  function edgeMesh(geo, mat){
    const m = new THREE.Mesh(geo, mat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.85 })));
    return m;
  }

  // Основной объёмный корпус, верхний клапан, боковые карманы и лямки
  const main = edgeMesh(new THREE.BoxGeometry(0.24, 0.44, 0.32), bagBody); main.position.set(-0.29, 0.88, 0);
  const topCap = edgeMesh(new THREE.BoxGeometry(0.22, 0.12, 0.30), bagTrim); topCap.position.set(-0.28, 1.12, 0);
  const sideL = edgeMesh(new THREE.BoxGeometry(0.16, 0.28, 0.06), bagTrim); sideL.position.set(-0.29, 0.84, 0.18);
  const sideR = edgeMesh(new THREE.BoxGeometry(0.16, 0.28, 0.06), bagTrim); sideR.position.set(-0.29, 0.84, -0.18);

  // Светящиеся оранжевые глаза-карманы и зубчатая улыбка «Ночного ужаса» на спинке
  const eyeL = edgeMesh(new THREE.BoxGeometry(0.04, 0.07, 0.07), glowOrg); eyeL.position.set(-0.41, 0.98, 0.07); eyeL.rotation.x = 0.25;
  const eyeR = edgeMesh(new THREE.BoxGeometry(0.04, 0.07, 0.07), glowOrg); eyeR.position.set(-0.41, 0.98, -0.07); eyeR.rotation.x = -0.25;
  const buckle = edgeMesh(new THREE.BoxGeometry(0.05, 0.05, 0.06), bagTrim); buckle.position.set(-0.41, 1.01, 0);
  const smile = edgeMesh(new THREE.BoxGeometry(0.04, 0.06, 0.22), mouthYel); smile.position.set(-0.41, 0.85, 0);

  // Плечевые лямки
  [-0.11, 0.11].forEach(z => {
    const strap = edgeMesh(new THREE.BoxGeometry(0.24, 0.42, 0.04), bagBody);
    strap.position.set(-0.16, 0.92, z);
    horrorBag.add(strap);
  });

  horrorBag.add(main, topCap, sideL, sideR, eyeL, eyeR, buckle, smile);
  vens.g.add(horrorBag);
