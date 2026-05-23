import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { CardSystem } from '../systems/CardSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';

export default function TarotScene({ appState, handPos, mouseMode, onReady, onCardDrawn, onConfirmRequest }) {
  const mountRef    = useRef(null);
  const stateRef    = useRef(appState);
  const handPosRef  = useRef(handPos);
  const mouseModeRef= useRef(mouseMode);
  const cardSysRef  = useRef(null);
  const particleRef = useRef(null);
  const cameraRef   = useRef(null);
  const frameRef    = useRef(null);
  const clockRef    = useRef(new THREE.Clock());
  const raycasterRef= useRef(new THREE.Raycaster());
  const mouseRef    = useRef(new THREE.Vector2(9, 9));  // off-screen default
  const prevStateRef= useRef('IDLE');

  // Keep refs in sync
  useEffect(() => { stateRef.current    = appState;   }, [appState]);
  useEffect(() => { handPosRef.current  = handPos;    }, [handPos]);
  useEffect(() => { mouseModeRef.current= mouseMode;  }, [mouseMode]);

  // ─── Mouse/touch event handlers ──────────────────────────────────────────
  const lastClickRef  = useRef({ idx: -1, t: 0 });
  const onMouseMove   = useCallback((e) => {
    mouseRef.current.set(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1,
    );
  }, []);

  const onDblClick    = useCallback(() => {
    if (stateRef.current !== 'SHUFFLING') return;
    const cs = cardSysRef.current;
    if (!cs) return;
    const idx = cs.getHoveredIndex();
    if (idx !== null) {
      const confirmed = cs.confirmHovered(onCardDrawn);
      if (confirmed) onConfirmRequest?.();
    }
  }, [onCardDrawn, onConfirmRequest]);

  // Touch: track tap count manually (dblclick not reliable on mobile)
  const onTouchEnd = useCallback((e) => {
    if (stateRef.current !== 'SHUFFLING') return;
    const now = Date.now();
    const cs  = cardSysRef.current;
    if (!cs) return;
    const idx = cs.getHoveredIndex();
    const lc  = lastClickRef.current;
    if (idx !== null && idx === lc.idx && now - lc.t < 500) {
      // Double-tap confirmed
      const confirmed = cs.confirmHovered(onCardDrawn);
      if (confirmed) onConfirmRequest?.();
      lastClickRef.current = { idx: -1, t: 0 };
    } else {
      lastClickRef.current = { idx: idx ?? -1, t: now };
    }
  }, [onCardDrawn, onConfirmRequest]);

  // ─── Mount scene ─────────────────────────────────────────────────────────
  useEffect(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping      = THREE.NoToneMapping;
    mountRef.current.appendChild(renderer.domElement);

    const scene  = new THREE.Scene();
    scene.background = new THREE.Color(0x06060e);
    scene.fog        = new THREE.FogExp2(0x06060e, 0.04);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 0, 7);
    cameraRef.current = camera;

    scene.add(new THREE.AmbientLight(0x4422aa, 0.7));
    const pt1 = new THREE.PointLight(0x9944ff, 1.5, 20);
    pt1.position.set(3, 4, 5);
    scene.add(pt1);

    const cardSys   = new CardSystem(scene);
    const particles = new ParticleSystem(scene);
    cardSysRef.current  = cardSys;
    particleRef.current = particles;

    onReady?.();

    // ─── Render loop ───────────────────────────────────────────────────────
    function animate() {
      frameRef.current = requestAnimationFrame(animate);
      const dt   = clockRef.current.getDelta();
      const mode = stateRef.current;
      const hp   = handPosRef.current;

      // ── Raycaster hover (only in SHUFFLING) ──────────────────────────────
      if (mode === 'SHUFFLING') {
        // In mouse mode use mouseRef; in hand mode map hand pos to NDC
        const ndc = mouseModeRef.current
          ? mouseRef.current
          : new THREE.Vector2(
              (hp?.x ?? 0.5) * 2 - 1,
              -((hp?.y ?? 0.5) * 2 - 1),
            );

        raycasterRef.current.setFromCamera(ndc, camera);
        const groups = cardSys.getCardGroups();
        // Test ray against back meshes (index 0 of each group's children)
        const meshes = groups.map(g => g.children[0]); // back mesh
        const hits   = raycasterRef.current.intersectObjects(meshes, false);

        if (hits.length > 0) {
          const hitMesh = hits[0].object;
          const grp     = hitMesh.parent;
          cardSys.setHovered(grp.userData.cardIndex ?? null);

          // Hand mode: tick hold confirm
          if (!mouseModeRef.current) {
            const holdDone = cardSys.tickHold(grp.userData.cardIndex, dt);
            if (holdDone) {
              cardSys.confirmHovered(onCardDrawn);
              onConfirmRequest?.();
            }
          }
        } else {
          cardSys.setHovered(null);
        }
      } else if (cardSys.getHoveredIndex() !== null) {
        cardSys.setHovered(null);
      }

      // ── Systems tick ──────────────────────────────────────────────────────
      cardSys.tick(dt, mode, hp);
      particles.tick(dt);

      const sel = cardSys.getSelectedCard();
      if (mode === 'DRAWING' || mode === 'REVEALED') {
        particles.showEdge(sel?.group ?? null);
      } else {
        particles.hideEdge();
      }

      renderer.render(scene, camera);
    }
    animate();

    // ─── Resize ───────────────────────────────────────────────────────────
    const onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ─── Event listeners ──────────────────────────────────────────────────
    const el = renderer.domElement;
    el.addEventListener('mousemove',  onMouseMove);
    el.addEventListener('dblclick',   onDblClick);
    el.addEventListener('touchend',   onTouchEnd);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('mousemove',  onMouseMove);
      el.removeEventListener('dblclick',   onDblClick);
      el.removeEventListener('touchend',   onTouchEnd);
      cardSys.dispose();
      particles.dispose();
      renderer.dispose();
      if (mountRef.current?.contains(el)) mountRef.current.removeChild(el);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── React to state changes ───────────────────────────────────────────────
  useEffect(() => {
    const cs   = cardSysRef.current;
    const prev = prevStateRef.current;
    if (!cs) return;

    switch (appState) {
      case 'IDLE':
        cs.toIdle();
        break;
      case 'SHUFFLING':
        if (prev === 'REVEALED') cs.toShufflingFromRevealed();
        else                     cs.toShuffling(handPos);
        break;
      case 'DRAWING':
        // Only triggered by mouse-mode buttons (random draw)
        // Hand/mouse hover+confirm goes through confirmHovered directly
        if (cs.getSelectedCard() === null)
          cs.toDrawing(onCardDrawn);
        break;
      case 'REVEALED':
        cs.toRevealed();
        break;
    }
    prevStateRef.current = appState;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appState]);

  return <div ref={mountRef} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />;
}
