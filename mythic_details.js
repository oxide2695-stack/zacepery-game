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
  const TABS = [
    { id:'v', icon:'🧥', name:'Венсус', list:[
      {k:'default', n:'Классика', p:0, col:'#2563eb'}, {k:'fire', n:'Огненный', p:250, col:'#f97316'},
      {k:'cyber', n:'Киберпанк', p:500, col:'#06b6d4'}, {k:'oxide', n:'OXIDE ⚡', p:1500, col:'#facc15'},
      {k:'ice_veil', n:'Ледяная вуаль', p:2000, col:'#38bdf8'}
    ]},
    { id:'a', icon:'🎒', name:'Аксессуары', list:[
      {k:'none', n:'Снять акс.', p:0, col:'#64748b'}, {k:'horror', n:'Ночной ужас', p:650, col:'#f97316'},
      {k:'bag', n:'Рюкзак PRO', p:200, col:'#0284c7'}, {k:'cap', n:'Кепка 700', p:350, col:'#ef4444'},
      {k:'halo', n:'Неон-нимб', p:800, col:'#22c55e'}
    ]},
    { id:'o', icon:'🎥', name:'Оператор', list:[
      {k:'o_def', n:'Красный', p:0, col:'#dc2626'}, {k:'o_cam', n:'Хаки', p:250, col:'#4d7c0f'},
      {k:'o_neon', n:'Неон', p:550, col:'#9333ea'}, {k:'o_pro', n:'Студия', p:900, col:'#f8fafc'}
    ]},
    { id:'g', icon:'👮', name:'Охранник', list:[
      {k:'g_def', n:'Стандарт', p:0, col:'#eab308'}, {k:'g_swat', n:'ОМОН', p:300, col:'#1e3a8a'},
      {k:'g_gold', n:'Элита', p:600, col:'#facc15'}, {k:'g_snow', n:'Зимний', p:450, col:'#38bdf8'}
    ]}
  ];

  let curTab = 'v';
  const sc = document.getElementById('shopScr');
  if(sc){
    sc.style.cssText = 'display:none;position:fixed;inset:0;background:linear-gradient(90deg,transparent 0%,transparent 42%,rgba(15,23,42,0.92) 48%);z-index:50;flex-direction:row;justify-content:flex-end;padding:10px';
    sc.innerHTML = `<div style="width:52%;max-width:340px;height:100%;display:flex;flex-direction:column;gap:8px;padding-right:46px">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:6px">
        <span id="pTabTitle" style="font-weight:900;color:#fbbf24;font-size:13px">КОСТЮМЫ</span>
        <button id="pClose" class="btn" style="background:#ef4444;padding:4px 10px;font-size:12px">✕</button>
      </div>
      <div id="pGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;overflow-y:auto"></div>
    </div>
    <div id="pSide" style="position:fixed;right:6px;top:12px;bottom:12px;width:42px;background:rgba(9,13,22,0.9);border-radius:10px;border:1px solid #334155;display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:10px"></div>`;
    document.getElementById('pClose').onclick = () => sc.style.display = 'none';
  }
  function drawPubgInv(){
    const tab = TABS.find(t => t.id === curTab) || TABS[0];
    document.getElementById('pTabTitle').textContent = tab.name.toUpperCase();
    const own = new Set(JSON.parse(localStorage.getItem('z_own') || '["default","none","g_def","o_def"]'));
    const sel = JSON.parse(localStorage.getItem('z_inv') || '{"v":"default","a":"none","g":"g_def","o":"o_def"}');

    const grid = document.getElementById('pGrid'); grid.innerHTML = '';
    tab.list.forEach(it => {
      const has = own.has(it.k), act = sel[tab.id] === it.k;
      const card = document.createElement('button');
      card.style.cssText = `background:linear-gradient(180deg,${it.col}33,#1e293b);border:2px solid ${act ? '#fbbf24' : '#334155'};border-radius:8px;padding:8px 4px;color:#fff;font-size:10px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:74px`;
      card.innerHTML = `<div style="width:22px;height:22px;border-radius:6px;background:${it.col};border:1px solid #090d16"></div>
        <div style="margin:4px 0;line-height:1.1">${it.n}</div>
        <div style="color:${act ? '#fbbf24' : '#38bdf8'}">${act ? '✓' : has ? 'Надеть' : it.p + '💎'}</div>`;
      card.onclick = () => {
        if(!has && save.coins >= it.p){ save.coins -= it.p; own.add(it.k); saveGame(); localStorage.setItem('z_own', JSON.stringify([...own])); }
        if(own.has(it.k)){ sel[tab.id] = it.k; localStorage.setItem('z_inv', JSON.stringify(sel)); drawPubgInv(); }
      };
      grid.appendChild(card);
    });

    const side = document.getElementById('pSide'); side.innerHTML = '';
    TABS.forEach(t => {
      const b = document.createElement('button');
      b.style.cssText = `width:32px;height:32px;border-radius:8px;border:1px solid ${curTab === t.id ? '#fbbf24' : 'transparent'};background:${curTab === t.id ? '#334155' : 'transparent'};font-size:16px`;
      b.textContent = t.icon;
      b.onclick = () => { curTab = t.id; drawPubgInv(); };
      side.appendChild(b);
    });
  }

  const sb = document.getElementById('shopBtn');
  if(sb) sb.onclick = () => { drawPubgInv(); sc.style.display = 'flex'; };

  setInterval(() => {
    const a = JSON.parse(localStorage.getItem('z_inv') || '{}').a || 'none';
    horrorBag.visible = a === 'horror';
  }, 60);
})();
