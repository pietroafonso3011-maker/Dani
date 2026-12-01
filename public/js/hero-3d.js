// Cena WebGL local: manequim e vestido são geometria 3D real, não uma imagem rotacionada.
(() => {
  let previousCleanup = null;
  window.UseModasHero3D = function startHero3D() {
    if (previousCleanup) previousCleanup();
    const stage = document.querySelector('.hero-stage');
    const canvas = document.getElementById('hero3d');
    if (!stage || !canvas) return () => {};
    stage.dataset.mode = 'fallback';
    const label = stage.querySelector('.stage-label');
    const fallbackLabel = () => { if (label) label.textContent = 'Prévia ilustrativa estática'; canvas.setAttribute('aria-hidden', 'true'); };
    fallbackLabel();
    if (navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return () => {};

    let alive = true, visible = true, raf = 0, renderer = null, resizeObserver = null;
    let observer = null, dragging = false, lastX = 0, lastY = 0, targetY = 0, targetX = 0;
    let root = null, lastTime = 0, scrollY = 0;
    const stageCleanup = () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      if (resizeObserver) resizeObserver.disconnect();
      if (observer) observer.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('webglcontextlost', contextLost);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', visibility);
      if (root) root.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
      });
      if (renderer) renderer.dispose();
      if (previousCleanup === stageCleanup) previousCleanup = null;
    };
    previousCleanup = stageCleanup;

    function down(e) {
      if (e.button != null && e.button !== 0) return;
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    function move(e) {
      if (dragging) {
        targetY += (e.clientX - lastX) * .009;
        targetX = Math.max(-.24, Math.min(.24, targetX + (e.clientY - lastY) * .004));
        lastX = e.clientX; lastY = e.clientY;
      } else if (e.pointerType === 'mouse') {
        const r = stage.getBoundingClientRect();
        targetY = ((e.clientX - r.left) / Math.max(1, r.width) - .5) * .34;
      }
    }
    function up() { dragging = false; }
    function onScroll() { scrollY = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight))); }
    function visibility() { if (!document.hidden && visible) renderFrame(performance.now()); }
    function contextLost(e) { e.preventDefault(); stage.dataset.mode = 'fallback'; fallbackLabel(); stageCleanup(); }

    canvas.addEventListener('pointerdown', down, { passive: true });
    canvas.addEventListener('pointermove', move, { passive: true });
    canvas.addEventListener('pointerup', up, { passive: true });
    canvas.addEventListener('pointercancel', up, { passive: true });
    canvas.addEventListener('webglcontextlost', contextLost, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    onScroll();
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        visible = !!entries[0]?.isIntersecting;
        if (visible && !document.hidden) renderFrame(performance.now());
      }, { threshold: .02 });
      observer.observe(stage);
    }

    function makeScene(THREE) {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, .1, 40);
      camera.position.set(0, .06, 6.4);
      const group = new THREE.Group();
      scene.add(group);
      root = group;
      const dress = new THREE.MeshPhysicalMaterial({ color: 0x713247, roughness: .56, metalness: .025, clearcoat: .12, side: THREE.DoubleSide });
      const dressLight = new THREE.MeshStandardMaterial({ color: 0x9b5e6b, roughness: .62, side: THREE.DoubleSide });
      const skin = new THREE.MeshStandardMaterial({ color: 0xd9bda0, roughness: .72 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xb79862, metalness: .62, roughness: .3 });
      const stand = new THREE.MeshStandardMaterial({ color: 0x574843, metalness: .35, roughness: .48 });
      const lathe = (profile, material, segments = 36) => {
        const geometry = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), segments);
        geometry.computeVertexNormals();
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true; mesh.receiveShadow = true;
        group.add(mesh); return mesh;
      };

      // Corpo do vestido: perfis de revolução em torno do eixo vertical.
      lathe([[.55,-1.28],[.54,-1.24],[.48,-1.05],[.38,-.78],[.29,-.48],[.24,-.20],[.23,.03]], dress, 48);
      lathe([[.23,-.04],[.25,.13],[.29,.34],[.34,.53],[.31,.68],[.22,.78],[.115,.81]], dressLight, 40);
      // Acabamento de cintura em relevo.
      const belt = new THREE.Mesh(new THREE.TorusGeometry(.238, .025, 8, 48), gold);
      belt.rotation.x = Math.PI / 2; belt.position.y = .04; group.add(belt);
      // Pescoço, braços e cabeça do manequim.
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .22, 20), skin);
      neck.position.y = .90; group.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.145, 24, 18), skin);
      head.scale.set(.9, 1.15, .9); head.position.y = 1.11; group.add(head);
      const armGeometry = new THREE.CylinderGeometry(.075, .095, .70, 16, 1, false);
      const leftArm = new THREE.Mesh(armGeometry, skin);
      leftArm.position.set(-.43, .40, 0); leftArm.rotation.z = -.18; group.add(leftArm);
      const rightArm = new THREE.Mesh(armGeometry.clone(), skin);
      rightArm.position.set(.43, .40, 0); rightArm.rotation.z = .18; group.add(rightArm);
      // Botões dourados frontais e suporte de boutique.
      for (let i=0; i<3; i++) {
        const button = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 10), gold);
        button.position.set(0, .53 - i*.12, .33); group.add(button);
      }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .035, .32, 16), stand);
      pole.position.y = -1.43; group.add(pole);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(.53, .58, .10, 40), gold);
      foot.position.y = -1.62; group.add(foot);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(.83, 40), new THREE.MeshBasicMaterial({ color: 0x5b473c, transparent: true, opacity: .10, depthWrite: false }));
      ground.rotation.x = -Math.PI/2; ground.position.y = -1.675; group.add(ground);
      // Aro lateral discreto para dar profundidade à composição.
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.48, .008, 5, 96), new THREE.MeshBasicMaterial({ color: 0xb99f78, transparent: true, opacity: .48 }));
      halo.rotation.x = Math.PI/2.3; halo.rotation.z = -.16; halo.position.set(.12, .05, -.42); group.add(halo);

      scene.add(new THREE.HemisphereLight(0xfff7eb, 0x6f5b56, 2.1));
      const key = new THREE.DirectionalLight(0xfff0df, 3.2); key.position.set(-3, 4, 5); scene.add(key);
      const fill = new THREE.PointLight(0xd8a9a0, 1.25, 12); fill.position.set(3, .3, 2.5); scene.add(fill);
      const rim = new THREE.DirectionalLight(0xe4c88f, 2.0); rim.position.set(2, 2, -3); scene.add(rim);
      return { scene, camera, group, THREE };
    }

    function setSize(state) {
      if (!renderer || !state) return;
      const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false);
      state.camera.aspect = w / h;
      state.camera.position.z = w < 520 ? 7.05 : 6.4;
      state.camera.updateProjectionMatrix();
    }

    function renderFrame(now) {
      if (!alive || !renderer || !state || !visible || document.hidden) return;
      raf = requestAnimationFrame(renderFrame);
      const elapsed = Math.min(.05, Math.max(0, (now - (lastTime || now)) / 1000));
      lastTime = now;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      state.group.rotation.y += ((targetY + (reduced ? 0 : now * .00008)) - state.group.rotation.y) * Math.min(1, elapsed * 4);
      state.group.rotation.x += ((targetX + scrollY * .035) - state.group.rotation.x) * Math.min(1, elapsed * 3);
      state.group.position.y = Math.sin(now * .00065) * (reduced ? 0 : .025) - scrollY * .06;
      renderer.render(state.scene, state.camera);
    }

    let state = null;
    const timer = setTimeout(() => {
      import('/js/vendor/three.module.js').then(THREE => {
        if (!alive || !canvas.isConnected) return;
        try {
          renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'low-power' });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
          renderer.setClearColor(0x000000, 0);
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.02;
          state = makeScene(THREE);
          stage.dataset.mode = '3d';
          if (label) label.textContent = 'Vitrine 3D interativa';
          canvas.removeAttribute('aria-hidden');
          canvas.setAttribute('aria-label', 'Manequim tridimensional Use Modas. Arraste ou toque e deslize para girar.');
          resizeObserver = new ResizeObserver(() => setSize(state));
          resizeObserver.observe(stage);
          setSize(state);
          renderFrame(performance.now());
        } catch (_) {
          stage.dataset.mode = 'fallback';
          fallbackLabel();
          stageCleanup();
        }
      }).catch(() => { if (alive) { stage.dataset.mode = 'fallback'; fallbackLabel(); stageCleanup(); } });
    }, 'requestIdleCallback' in window ? 180 : 80);
    return stageCleanup;
  };
})();
