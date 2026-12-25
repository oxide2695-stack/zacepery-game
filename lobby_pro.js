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
(function addCabinPainting(){
  const artGrp = new THREE.Group();
  artGrp.position.set(0, 30, 0);
  scn.add(artGrp);

  // Рисуем пейзаж: горный закат, сосны и уходящая вдаль железная дорога
  const c = document.createElement('canvas');
  c.width = 512; c.height = 340;
  const ctx = c.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(0.45, '#3b0764');
  sky.addColorStop(0.8, '#ea580c');
  sky.addColorStop(1, '#fde047');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 340);

  // Заходящее солнце с мягким ореолом
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath(); ctx.arc(256, 185, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
  ctx.beginPath(); ctx.arc(256, 185, 56, 0, Math.PI * 2); ctx.fill();

  // Силуэты гор
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(0, 220); ctx.lineTo(95, 135); ctx.lineTo(190, 195);
  ctx.lineTo(310, 120); ctx.lineTo(420, 185); ctx.lineTo(512, 145);
  ctx.lineTo(512, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();

  // Насыпь, шпалы и блестящие на закате рельсы
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 225, 512, 115);

  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
  for(let i = 0; i < 14; i++){
    const t = i / 14;
    const y = 230 + t * t * 108;
    const w = 14 + t * t * 190;
    ctx.beginPath(); ctx.moveTo(256 - w, y); ctx.lineTo(256 + w, y); ctx.stroke();
  }

  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(248, 226); ctx.lineTo(110, 340);
  ctx.moveTo(264, 226); ctx.lineTo(402, 340);
  ctx.stroke();

  // Сосны по краям полотна
  ctx.fillStyle = '#020617';
  [25, 58, 92, 425, 460, 490].forEach((tx, idx) => {
    const h = 55 + (idx % 3) * 18;
    ctx.beginPath();
    ctx.moveTo(tx, 232 - h); ctx.lineTo(tx - 18, 232); ctx.lineTo(tx + 18, 232);
    ctx.closePath(); ctx.fill();
  });

  const artTex = new THREE.CanvasTexture(c);
  artTex.needsUpdate = true;

  // Объёмная 3D-рама с золотым кантом над кроватью
  const pic = new THREE.Group();
  const woodFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.32, 1.92),
    new THREE.MeshStandardMaterial({ color: 0x3f1d0b, roughness: 0.55 })
  );
  const goldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.16, 1.76),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 })
  );
  const canvasMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 1.08, 1.68),
    new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45 })
  );

  pic.add(woodFrame, goldTrim, canvasMesh);
  pic.position.set(-3.76, 2.15, 0.65);
  artGrp.add(pic);

  setInterval(() => { artGrp.visible = !g.play; }, 150);
})();
(function fixCameraReturnToTrain(){
  const fixRnd = rnd.render.bind(rnd);
  rnd.render = function(sc, cm){
    if(g.play){
      const carX = (3 - g.car) * 9.5;
      if(g.intro > 0){
        cam.position.set(carX - 1.5, 4.8, 7.6);
        cam.lookAt(carX, 2.3, 1.8);
      } else if(g.cam === 0){
        cam.position.set(carX - 5.2, 5.4, 5.8);
        cam.lookAt(carX + 1.5, 2.8, 1.8);
      } else {
        cam.position.set(carX + 6.5, 4.6, 4.5);
        cam.lookAt(carX, 2.9, 1.8);
      }
    }
    fixRnd(sc, cm);
  };
})();
