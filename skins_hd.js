(function rebuildDetailedSkins(){
  // Прячем базовые волосы и визор, чтобы не торчали сквозь капюшон или бинты
  const baseHeadParts = vens.g.children.filter(c => c.isMesh && c.position.y > 1.3);

  function hdTex(fn){
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false; fn(ctx);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    t.needsUpdate = true; return t;
  }

  // Рельефная текстура бинтов с тенями и контурами
  function bandageTex(bg, band1, band2, line){
    return hdTex(ctx => {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = line; ctx.lineWidth = 4;
      for(let y = -60; y < 580; y += 34){
        ctx.save(); ctx.translate(256, y); ctx.rotate((y % 68 === 0 ? 1 : -1) * 0.14);
        ctx.fillStyle = (y % 68 === 0) ? band1 : band2;
        ctx.fillRect(-320, -14, 640, 28); ctx.strokeRect(-320, -14, 640, 28);
        ctx.restore();
      }
    });
  }

  const fireT = bandageTex('#ea580c', '#090d16', '#18181b', '#facc15');
  const mummyT = bandageTex('#854d0e', '#fef08a', '#facc15', '#422006');
  const clsT = bandageTex('#020617', '#0f172a', '#1e293b', '#475569');
  const cybT = hdTex(ctx => {
    ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#334155'; ctx.fillRect(190, 0, 132, 430);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(125, 220, 42, 0, 6.28); ctx.moveTo(125, 150); ctx.lineTo(125, 300); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 430, 512, 24);
  });

  // 3D-элементы для всех 4 образов
  const gCls = new THREE.Group(), gFire = new THREE.Group(), gCyb = new THREE.Group(), gMum = new THREE.Group();
  const mk = (geo, col, em=0) => new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: em, emissiveIntensity: em ? 1 : 0 }));

  // Классика: капюшон + чёрная балаклава (без белых волос!)
  const hood = mk(new THREE.SphereGeometry(0.185, 16, 14, 0, 6.28, 0, 2.1), 0x090d16); hood.position.set(-0.015, 1.38, 0);
  const mask = mk(new THREE.CylinderGeometry(0.16, 0.145, 0.14, 16), 0x020617); mask.position.set(0.01, 1.31, 0);
  gCls.add(hood, mask);

  // Огненный: забинтованная голова + 3D-языки пламени на макушке
  const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.168, 16, 14), new THREE.MeshStandardMaterial({ map: fireT })); fHead.position.y = 1.36;
  const flms = [-0.05, 0, 0.05].map(z => { const f = mk(new THREE.ConeGeometry(0.065, 0.24, 6), 0xf97316, 0xea580c); f.position.set(0, 1.54, z); gFire.add(f); return f; });
  gFire.add(fHead);

  // Киберпанк: розовая причёска + золотая 3D-корона на спине + неон-плечи
  const pHair = mk(new THREE.SphereGeometry(0.17, 16, 14, 0, 6.28, 0, 1.8), 0xf472b6); pHair.position.set(-0.01, 1.38, 0);
  const crown = mk(new THREE.BoxGeometry(0.04, 0.16, 0.22), 0xfacc15, 0xca8a04); crown.position.set(-0.17, 0.94, 0);
  gCyb.add(pHair, crown);

  // Жёлтая мумия: обмотанная голова + светящиеся глаза + объёмные бинты на груди
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), new THREE.MeshStandardMaterial({ map: mummyT })); mHead.position.y = 1.36;
  [-0.055, 0.055].forEach(z => { const e = mk(new THREE.SphereGeometry(0.024, 8, 8), 0xfef08a, 0xfacc15); e.position.set(0.155, 1.39, z); gMum.add(e); });
  [0.75, 0.92, 1.08].forEach(y => { const b = mk(new THREE.TorusGeometry(0.175, 0.022, 8, 16), 0xfacc15); b.rotation.x = 1.57; b.scale.set(0.86, 1.28, 1); b.position.y = y; gMum.add(b); });
  gMum.add(mHead);

  vens.g.add(gCls, gFire, gCyb, gMum);
  const fMat = new THREE.MeshStandardMaterial({ map: fireT });
  const mMat = new THREE.MeshStandardMaterial({ map: mummyT });
  const cMat = new THREE.MeshStandardMaterial({ map: clsT });
  const chrome = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const skinM = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.5 });

  let lastV = '';
  setInterval(() => {
    document.querySelectorAll('#pGrid button').forEach(b => {
      if(b.innerHTML.includes('OXIDE')) b.innerHTML = b.innerHTML.replace('OXIDE ⚡', '🏺 Жёлтая мумия');
    });

    const v = JSON.parse(localStorage.getItem('z_inv') || '{}').v || 'default';
    gCls.visible = v === 'default';
    gFire.visible = v === 'fire';
    gCyb.visible = v === 'cyber';
    gMum.visible = v === 'oxide';

    // Прячем белую шапку волос на голове, когда надет капюшон или любая из мумий
    const hideHair = (v === 'default' || v === 'fire' || v === 'oxide');
    baseHeadParts.forEach(p => { if(p.geometry && p.geometry.type === 'SphereGeometry' && p.position.y > 1.36) p.visible = !hideHair; });

    if(v === 'fire'){
      const t = performance.now() * 0.015;
      flms.forEach((f, i) => f.scale.y = 0.85 + Math.sin(t + i * 2) * 0.35);
    }

    if(v === lastV) return;
    lastV = v;

    // Красим предплечья и кисти (чтобы у мумий и классики не торчали голые телесные руки)
    [vens.armL, vens.armR].forEach((ar, idx) => {
      if(ar && ar.subJoint) ar.subJoint.children.forEach(m => {
        if(!m.isMesh) return;
        m.material = v === 'fire' ? fMat : v === 'oxide' ? mMat : v === 'default' ? cMat : (v === 'cyber' && idx === 0) ? chrome : skinM;
      });
    });

    const mapSet = v === 'default' ? [clsT, clsT] : v === 'fire' ? [fireT, fireT] : v === 'cyber' ? [cybT, clsT] : v === 'oxide' ? [mummyT, mummyT] : null;
    if(mapSet){
      vens.coatMat.color.setHex(0xffffff); vens.pantsMat.color.setHex(0xffffff);
      vens.coatMat.map = mapSet[0]; vens.coatMat.needsUpdate = true;
      vens.pantsMat.map = mapSet[1]; vens.pantsMat.needsUpdate = true;
    }
  }, 120);
})();
