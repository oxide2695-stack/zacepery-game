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
