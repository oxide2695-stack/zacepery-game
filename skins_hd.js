(function initCrispSkins(){
  // 1. 3D-капюшон и чёрная маска-балаклава для скина «Классика»
  const stealthM = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.7 });
  const maskM = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.85 });

  const classicGear = new THREE.Group();
  // Объёмный чёрный капюшон поверх головы
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.182, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.68), stealthM);
  hood.position.set(-0.015, 1.38, 0);
  hood.rotation.z = 0.15;
  // Чёрная маска на нижнюю половину лица (оставляет открытой полосу глаз)
  const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.145, 0.13, 16), maskM);
  mask.scale.set(0.96, 1, 0.92);
  mask.position.set(0.01, 1.31, 0);
  classicGear.add(hood, mask);
  vens.g.add(classicGear);

  // 2. Генератор сверхчётких текстур (512x512, НОЛЬ размытия: NearestFilter + без мипмапов)
  function crispTex(drawFn){
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }

  // Текстуры для фулл-чёрной «Классики» (угольно-чёрная ткань + графитовые швы, карманы и наколенники)
  const clsCoat = crispTex(ctx => {
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 504);
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 420); ctx.stroke(); // Молния
    ctx.fillStyle = '#111827';
    ctx.fillRect(68, 130, 135, 110); ctx.strokeRect(68, 130, 135, 110);   // Левый карман
    ctx.fillRect(309, 130, 135, 110); ctx.strokeRect(309, 130, 135, 110); // Правый карман
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 420, 512, 92); ctx.strokeRect(0, 420, 512, 92);       // Чёрный пояс
    ctx.fillStyle = '#475569';
    ctx.fillRect(216, 432, 80, 68); ctx.strokeRect(216, 432, 80, 68);     // Тёмно-стальная пряжка
  });

  const clsPants = crispTex(ctx => {
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 504);
    // Тактические карманы и наколенники
    ctx.fillStyle = '#111827';
    ctx.fillRect(36, 90, 60, 140); ctx.strokeRect(36, 90, 60, 140);
    ctx.fillRect(416, 90, 60, 140); ctx.strokeRect(416, 90, 60, 140);
    ctx.fillRect(156, 195, 200, 120); ctx.strokeRect(156, 195, 200, 120);
  });

  setInterval(() => {
    const v = JSON.parse(localStorage.getItem('z_inv') || '{}').v || 'default';
    const isCls = v === 'default';
    classicGear.visible = isCls;
    if(isCls && vens.coatMat.map !== clsCoat){
      vens.coatMat.color.setHex(0xffffff);
      vens.pantsMat.color.setHex(0xffffff);
      vens.coatMat.map = clsCoat; vens.coatMat.needsUpdate = true;
      vens.pantsMat.map = clsPants; vens.pantsMat.needsUpdate = true;
    }
  }, 150);
})();
(function addLegendaryThreeSkins(){
  function hdTex(fn){
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    fn(ctx);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    t.needsUpdate = true; return t;
  }

  // --- 1. Текстуры для «🔥 Огненный» (обугленные чёрные бинты + пылающая лава) ---
  const fireTex = hdTex(ctx => {
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#f97316'); g.addColorStop(0.5, '#facc15'); g.addColorStop(1, '#ea580c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#090d16'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 4;
    for(let y = -120; y < 620; y += 64){
      ctx.save(); ctx.translate(256, y); ctx.rotate(0.26);
      ctx.fillRect(-320, -16, 640, 32); ctx.strokeRect(-320, -16, 640, 32);
      ctx.rotate(-0.52);
      ctx.fillRect(-320, -14, 640, 28); ctx.strokeRect(-320, -14, 640, 28);
      ctx.restore();
    }
  });

  // --- 2. Текстуры для «🤖 Киберпанк» (чёрный бомбер, белый знак спереди, золотая корона сзади) ---
  const cyberCoat = hdTex(ctx => {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 504, 504);
    // Серая вставка майки по центру + белый кибер-символ на груди
    ctx.fillStyle = '#475569'; ctx.fillRect(216, 20, 80, 420);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(135, 220, 46, 0, Math.PI * 2); ctx.moveTo(135, 145); ctx.lineTo(135, 310); ctx.moveTo(85, 220); ctx.lineTo(185, 220); ctx.stroke();
    // Золотая корона на спине (левая/правая область развёртки цилиндра)
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(350, 260); ctx.lineTo(340, 185); ctx.lineTo(375, 220); ctx.lineTo(405, 175); ctx.lineTo(435, 220); ctx.lineTo(470, 185); ctx.lineTo(460, 260); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Жёлтые неон-полосы на плечах и манжетах
    ctx.fillStyle = '#facc15'; ctx.fillRect(20, 35, 70, 16); ctx.fillRect(422, 35, 70, 16);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 435, 512, 77); ctx.strokeRect(0, 435, 512, 77);
  });

  const cyberPants = hdTex(ctx => {
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 504, 504);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(140, 180, 232, 140); ctx.strokeRect(140, 180, 232, 140);
    ctx.fillStyle = '#facc15'; ctx.fillRect(30, 450, 60, 22); ctx.fillRect(422, 450, 60, 22);
  });

  // --- 3. Текстуры для «🏺 Жёлтая мумия» (песочно-золотые бинты с чёткими тенями) ---
  const mummyTex = hdTex(ctx => {
    ctx.fillStyle = '#ca8a04'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#422006'; ctx.lineWidth = 5;
    const cols = ['#fef08a', '#facc15', '#eab308', '#fde047'];
    for(let i = 0; i < 16; i++){
      ctx.save(); ctx.translate(256, i * 36 - 20); ctx.rotate((i % 2 === 0 ? 1 : -1) * 0.16);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-320, -15, 640, 30); ctx.strokeRect(-320, -15, 640, 30);
      ctx.restore();
    }
  });

  // --- 3D-детали головы и кибер-руки для этих трёх скинов ---
  const fireHead = new THREE.Group();
  const fWrap = new THREE.Mesh(new THREE.SphereGeometry(0.162, 16, 14), new THREE.MeshStandardMaterial({ map: fireTex }));
  fWrap.scale.set(0.95, 1.08, 0.92); fWrap.position.y = 1.36;
  const flames = [0, 1, 2, 3, 4].map(i => {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xfacc15 : 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.1 }));
    fl.position.set((i - 2) * 0.03, 1.54, ((i % 3) - 1) * 0.03);
    fireHead.add(fl); return fl;
  });
  fireHead.add(fWrap);

  const cyberHead = new THREE.Group();
  const pinkHair = new THREE.Mesh(new THREE.SphereGeometry(0.168, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 }));
  pinkHair.position.set(-0.01, 1.38, 0);
  const jawGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.145, 0.09, 16, 1, true, -1.2, 2.4), new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.8 }));
  jawGuard.position.set(0.01, 1.28, 0);
  cyberHead.add(pinkHair, jawGuard);

  const mummyHead = new THREE.Group();
  const mWrap = new THREE.Mesh(new THREE.SphereGeometry(0.164, 16, 14), new THREE.MeshStandardMaterial({ map: mummyTex }));
  mWrap.scale.set(0.95, 1.08, 0.92); mWrap.position.y = 1.36;
  [-0.055, 0.055].forEach(z => {
    const glEye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.3 }));
    glEye.position.set(0.152, 1.39, z); mummyHead.add(glEye);
  });
  mummyHead.add(mWrap);

  vens.g.add(fireHead, cyberHead, mummyHead);

  // Переименовываем карточку OXIDE в инвентаре на «🏺 Жёлтая мумия»
  setInterval(() => {
    document.querySelectorAll('#pGrid button').forEach(b => {
      if(b.innerHTML.includes('OXIDE')) b.innerHTML = b.innerHTML.replace('OXIDE ⚡', '🏺 Жёлтая мумия');
    });
  }, 200);

  const chromeM = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const skinDefM = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.5 });

  let prevKey = '';
  setInterval(() => {
    const v = JSON.parse(localStorage.getItem('z_inv') || '{}').v || 'default';
    fireHead.visible = v === 'fire';
    cyberHead.visible = v === 'cyber';
    mummyHead.visible = v === 'oxide';

    if(v === 'fire'){
      const t = performance.now() * 0.012;
      flames.forEach((fl, i) => { fl.scale.y = 0.85 + Math.sin(t + i * 1.7) * 0.35; });
    }

    if(v === prevKey) return;
    prevKey = v;

    // Хромированная кибер-рука для Киберпанка
    if(vens.armL && vens.armL.subJoint){
      vens.armL.subJoint.children.forEach(m => { if(m.isMesh) m.material = (v === 'cyber') ? chromeM : skinDefM; });
    }

    if(v === 'fire'){
      vens.coatMat.color.setHex(0xffffff); vens.pantsMat.color.setHex(0xffffff);
      vens.coatMat.map = fireTex; vens.pantsMat.map = fireTex;
      vens.coatMat.needsUpdate = true; vens.pantsMat.needsUpdate = true;
    } else if(v === 'cyber'){
      vens.coatMat.color.setHex(0xffffff); vens.pantsMat.color.setHex(0xffffff);
      vens.coatMat.map = cyberCoat; vens.pantsMat.map = cyberPants;
      vens.coatMat.needsUpdate = true; vens.pantsMat.needsUpdate = true;
    } else if(v === 'oxide'){
      vens.coatMat.color.setHex(0xffffff); vens.pantsMat.color.setHex(0xffffff);
      vens.coatMat.map = mummyTex; vens.pantsMat.map = mummyTex;
      vens.coatMat.needsUpdate = true; vens.pantsMat.needsUpdate = true;
    }
  }, 120);
})();
