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
