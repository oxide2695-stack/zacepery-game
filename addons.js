(function attachAcc3D(){
  function mk(geo, col, em = 0){
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: col, emissive: em, emissiveIntensity: em ? 0.9 : 0, roughness: 0.35
    }));
    m.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 25),
      new THREE.LineBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.85 })
    ));
    return m;
  }

  // 1. Рюкзак PRO (синий с неоновой полосой на спине)
  const bag = new THREE.Group();
  const bagMain = mk(new THREE.BoxGeometry(0.28, 0.48, 0.34), 0x0284c7);
  bagMain.position.set(-0.31, 0.88, 0);
  const bagStripe = mk(new THREE.BoxGeometry(0.05, 0.36, 0.24), 0x38bdf8, 0x0284c7);
  bagStripe.position.set(-0.44, 0.88, 0);
  bag.add(bagMain, bagStripe);

  // 2. Кепка 700 (красная бейсболка с козырьком)
  const cap = new THREE.Group();
  const cTop = mk(new THREE.BoxGeometry(0.36, 0.12, 0.36), 0xef4444);
  cTop.position.set(0, 1.56, 0);
  const cVis = mk(new THREE.BoxGeometry(0.22, 0.04, 0.34), 0xdc2626);
  cVis.position.set(0.22, 1.51, 0);
  cap.add(cTop, cVis);

  // 3. Неон-нимб (вращающееся зелёное светящееся кольцо над головой)
  const halo = mk(new THREE.TorusGeometry(0.22, 0.035, 8, 24), 0x22c55e, 0x16a34a);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 1.72, 0);

  vens.g.add(bag, cap, halo);

  setInterval(() => {
    const a = JSON.parse(localStorage.getItem('z_inv') || '{}').a || 'none';
    bag.visible = a === 'bag';
    cap.visible = a === 'cap';
    halo.visible = a === 'halo';
    if(halo.visible) halo.rotation.z += 0.08;
  }, 50);
})();

(function fixSkinOnWeatherChange(){
  const vSkins = {
    default: { c: 0x2563eb, ch: 0xf8fafc, pt: 0x1e293b },
    fire:    { c: 0x18181b, ch: 0xf97316, pt: 0x451a03 },
    cyber:   { c: 0x3b0764, ch: 0x06b6d4, pt: 0x0f172a },
    oxide:   { c: 0x090d16, ch: 0xfacc15, pt: 0x171717 }
  };

  function keepEquippedSkin(){
    try {
      const sel = JSON.parse(localStorage.getItem('z_inv') || '{}');
      const v = vSkins[sel.v] || vSkins.default;
      vens.coatMat.color.setHex(v.c);
      vens.chestMat.color.setHex(v.ch);
      vens.pantsMat.color.setHex(v.pt);
    } catch(e) {}
  }

  const locB = document.getElementById('locBtn');
  if(locB) locB.addEventListener('click', () => setTimeout(keepEquippedSkin, 20));
  keepEquippedSkin();
})();
