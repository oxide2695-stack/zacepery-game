(function upgradeRealisticLobby(){
  function tex(fn){
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    fn(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }

  // Процедурные текстуры древесины и кирпичной печки
  const woodTex = tex(ctx => {
    ctx.fillStyle = '#78350f'; ctx.fillRect(0, 0, 256, 256);
    for(let i = 0; i < 60; i++){
      ctx.fillStyle = i % 2 ? 'rgba(69,26,3,0.35)' : 'rgba(180,83,9,0.25)';
      ctx.fillRect(0, i * 4.3, 256, 2 + (i % 3));
    }
  });
  const brickTex = tex(ctx => {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#334155';
    for(let y = 0; y < 256; y += 32)
      for(let x = (y % 64 ? 0 : 16); x < 256; x += 64) ctx.fillRect(x + 2, y + 2, 60, 28);
  });

  const room = new THREE.Group(); room.position.set(0, 30, 0); scn.add(room);
  const mk = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); room.add(m); return m; };

  // Плинтусы, потолочные балки и фактурная облицовка печки
  const beamM = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 });
  [-2.5, 0, 2.5].forEach(x => mk(new THREE.BoxGeometry(0.24, 0.22, 6.8), beamM, x, 3.82, 0));
  mk(new THREE.BoxGeometry(7.8, 0.16, 0.14), beamM, 0, 0.18, -3.28);
  mk(new THREE.BoxGeometry(1.34, 1.52, 1.24), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.8 }), 2.7, 0.86, -2.4);

  // Настенный постер «ROUTE 700», полка и настольная лампа
  const postC = document.createElement('canvas'); postC.width = 256; postC.height = 128;
  const pCtx = postC.getContext('2d');
  pCtx.fillStyle = '#090d16'; pCtx.fillRect(0, 0, 256, 128);
  pCtx.strokeStyle = '#38bdf8'; pCtx.lineWidth = 6; pCtx.strokeRect(4, 4, 248, 120);
  pCtx.fillStyle = '#facc15'; pCtx.font = 'bold 28px sans-serif'; pCtx.fillText('⚡ EXPRESS 700', 22, 56);
  pCtx.fillStyle = '#38bdf8'; pCtx.font = '16px sans-serif'; pCtx.fillText('BASE CAMP • SECTOR 01', 26, 92);
  mk(new THREE.BoxGeometry(1.5, 0.75, 0.04), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(postC) }), 0.65, 2.45, -3.28);

  // Тёплая настольная лампа и подвесной плафон
  mk(new THREE.CylinderGeometry(0.16, 0.08, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9 }), -0.65, 1.28, -1.75);
  mk(new THREE.CylinderGeometry(0.02, 0.03, 0.25, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a }), -0.65, 1.12, -1.75);
  const lampL = new THREE.PointLight(0xfde047, 0.9, 5); lampL.position.set(-0.65, 1.22, -1.65); room.add(lampL);
  // Плывущие 3D-облака за окном и железнодорожный семафор вдалеке
  const clouds = [-3.5, -1.2, 1.4].map((x, i) => {
    const cl = mk(new THREE.BoxGeometry(1.4, 0.35, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), x, 3.3 + (i % 2) * 0.35, -8.5);
    return cl;
  });
  mk(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }), -2.3, 1.1, -6.2);
  mk(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.2 }), -2.3, 2.05, -6.1);

  // Плавный поворот камеры и Венсуса пальцем в лобби
  let yaw = 0, drag = false, sx = 0;
  document.addEventListener('touchstart', e => { if(!g.play && e.target.tagName !== 'BUTTON' && e.touches[0]){ drag = true; sx = e.touches[0].clientX; } }, { passive: true });
  document.addEventListener('touchmove', e => { if(drag && !g.play && e.touches[0]){ yaw += (e.touches[0].clientX - sx) * 0.008; yaw = Math.max(-0.65, Math.min(0.65, yaw)); sx = e.touches[0].clientX; } }, { passive: true });
  document.addEventListener('touchend', () => drag = false);

  const prevRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    room.visible = !g.play;
    if(!g.play){
      clouds.forEach(c => { c.position.x += 0.004; if(c.position.x > 2.5) c.position.x = -4.5; });
      if(!drag) yaw = THREE.MathUtils.lerp(yaw, 0, 0.04);
      cam.position.x = 1.3 + Math.sin(yaw) * 2.4;
      cam.position.z = 3.05 - (1 - Math.cos(yaw)) * 1.4;
      cam.lookAt(-0.4, 31.3, -1.2);
    }
    prevRnd(sc, cm);
  };
})();
(function upgradeSoftRoomLighting(){
  // 1. Включаем мягкие тени и кинематографическую тональную компрессию света
  rnd.shadowMap.enabled = true;
  rnd.shadowMap.type = THREE.PCFSoftShadowMap;
  rnd.toneMapping = THREE.ACESFilmicToneMapping;
  rnd.toneMappingExposure = 1.05;

  const lightGrp = new THREE.Group();
  lightGrp.position.set(0, 30, 0);
  scn.add(lightGrp);

  // 2. Потолочный светильник с тёплым абажуром и мягким рассеянным светом
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  cord.position.set(0, 3.6, -0.3);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.24, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, side: THREE.DoubleSide, roughness: 0.7 })
  );
  shade.position.set(0, 3.25, -0.3);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.6 })
  );
  bulb.position.set(0, 3.22, -0.3);
  lightGrp.add(cord, shade, bulb);

  // Главный мягкий тёплый источник света в центре комнаты
  const ceilLight = new THREE.PointLight(0xffb74d, 1.35, 11, 1.6);
  ceilLight.position.set(0, 3.12, -0.3);
  ceilLight.castShadow = true;
  ceilLight.shadow.mapSize.set(1024, 1024);
  ceilLight.shadow.bias = -0.001;
  lightGrp.add(ceilLight);

  // Прохладный мягкий свет от окна для объёма теней
  const winLight = new THREE.PointLight(0x7dd3fc, 0.65, 8, 1.5);
  winLight.position.set(-1.3, 2.3, -2.8);
  lightGrp.add(winLight);

  // Включаем тени на всех объектах внутри домика и у персонажей
  scn.traverse(o => {
    if(o.isMesh && o.parent && o.parent.position.y >= 29){
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  [vens, oper].forEach(ch => ch.g.traverse(o => { if(o.isMesh) o.castShadow = true; }));

  // 3. Приглушаем уличное солнце в лобби и возвращаем его при старте заезда
  const amb = scn.children.find(c => c.isAmbientLight);
  setInterval(() => {
    const inLobby = !g.play;
    lightGrp.visible = inLobby;
    if(amb) amb.intensity = inLobby ? 0.28 : 0.72;
    if(typeof sun !== 'undefined') sun.intensity = inLobby ? 0.12 : 0.75;
    if(inLobby){
      ceilLight.intensity = 1.32 + Math.sin(performance.now() * 0.004) * 0.06;
    }
  }, 150);
})();
