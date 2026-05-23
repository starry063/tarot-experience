import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { CardSystem } from '../systems/CardSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';

export default function TarotScene({
  appState, handPos, mouseMode, drawMode,
  onReady, onCardDrawn, onCardsDrawn, onConfirmRequest,
}) {
  const mountRef     = useRef(null);
  const stateRef     = useRef(appState);
  const handPosRef   = useRef(handPos);
  const mouseModeRef = useRef(mouseMode);
  const drawModeRef  = useRef(drawMode);
  const cardSysRef   = useRef(null);
  const particleRef  = useRef(null);
  const cameraRef    = useRef(null);
  const frameRef     = useRef(null);
  const clockRef     = useRef(new THREE.Clock());
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef     = useRef(new THREE.Vector2(9, 9));
  const smoothNdcRef = useRef(new THREE.Vector2(0, 0));  // smoothed NDC for hand mode
  const prevStateRef = useRef('IDLE');

  useEffect(() => { stateRef.current    = appState;  }, [appState]);
  useEffect(() => { handPosRef.current  = handPos;   }, [handPos]);
  useEffect(() => { mouseModeRef.current= mouseMode; }, [mouseMode]);
  useEffect(() => { drawModeRef.current = drawMode;  }, [drawMode]);

  // ─── Mouse/touch handlers ─────────────────────────────────────────────────
  const lastClickRef = useRef({ idx: -1, t: 0 });

  const onMouseMove = useCallback((e) => {
    mouseRef.current.set(
      (e.clientX / window.innerWidth)  *  2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1,
    );
  }, []);

  const _confirmCard = useCallback(() => {
    const cs = cardSysRef.current;
    if (!cs) return;
    const idx = cs.getHoveredIndex();
    if (idx === null) return;
    if (drawModeRef.current === 'three') {
      const ok = cs.confirmHoveredThree(onCardsDrawn);
      if (ok) onConfirmRequest?.();
    } else {
      const ok = cs.confirmHovered(onCardDrawn);
      if (ok) onConfirmRequest?.();
    }
  }, [onCardDrawn, onCardsDrawn, onConfirmRequest]);

  const onDblClick = useCallback(() => {
    if (stateRef.current !== 'SHUFFLING') return;
    _confirmCard();
  }, [_confirmCard]);

  const onTouchEnd = useCallback((e) => {
    if (stateRef.current !== 'SHUFFLING') return;
    const now = Date.now();
    const cs  = cardSysRef.current;
    if (!cs) return;
    const idx = cs.getHoveredIndex();
    const lc  = lastClickRef.current;
    if (idx !== null && idx === lc.idx && now - lc.t < 500) {
      _confirmCard();
      lastClickRef.current = { idx: -1, t: 0 };
    } else {
      lastClickRef.current = { idx: idx ?? -1, t: now };
    }
  }, [_confirmCard]);

  // ─── Mount scene ──────────────────────────────────────────────────────────
  useEffect(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping      = THREE.NoToneMapping;
    mountRef.current.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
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

    // ─── Render loop ─────────────────────────────────────────────────────
    function animate() {
      frameRef.current = requestAnimationFrame(animate);
      const dt   = clockRef.current.getDelta();
      const mode = stateRef.current;
      const hp   = handPosRef.current;

      // ── Raycaster hover (SHUFFLING only) ─────────────────────────────
      if (mode === 'SHUFFLING') {
        let ndc;
        if (mouseModeRef.current) {
          ndc = mouseRef.current;
        } else {
          // Build raw NDC from hand pos (already using index fingertip in App.jsx)
          const rawX = (hp?.x ?? 0.5) * 2 - 1;
          const rawY = -((hp?.y ?? 0.5) * 2 - 1);
          // Smooth it to reduce jitter
          smoothNdcRef.current.x += 0.35 * (rawX - smoothNdcRef.current.x);
          smoothNdcRef.current.y += 0.35 * (rawY - smoothNdcRef.current.y);
          ndc = smoothNdcRef.current;
        }

        raycasterRef.current.setFromCamera(ndc, camera);
        const meshes = cardSys.getCardGroups().map(g => g.children[0]);
        const hits   = raycasterRef.current.intersectObjects(meshes, false);

        if (hits.length > 0) {
          const grp  = hits[0].object.parent;
          const cidx = grp.userData.cardIndex ?? null;
          cardSys.setHovered(cidx);

          if (!mouseModeRef.current && cidx !== null) {
            const holdDone = cardSys.tickHold(cidx, dt);
            if (holdDone) {
              if (drawModeRef.current === 'three') {
                const ok = cardSys.confirmHoveredThree(onCardsDrawn);
                if (ok) onConfirmRequest?.();
              } else {
                const ok = cardSys.confirmHovered(onCardDrawn);
                if (ok) onConfirmRequest?.();
              }
            }
          }
        } else {
          cardSys.setHovered(null);
        }
      } else if (cardSys.getHoveredIndex() !== null) {
        cardSys.setHovered(null);
      }

      // ── Systems tick ──────────────────────────────────────────────────
      cardSys.tick(dt, mode, hp);
      particles.tick(dt);

      const sel = cardSys.getSelectedCard();
      if ((mode === 'DRAWING' || mode === 'REVEALED') && sel) {
        particles.showEdge(sel.group);
      } else {
        particles.hideEdge();
      }

      renderer.render(scene, camera);
    }
    animate();

    // ─── Resize ───────────────────────────────────────────────────────
    const onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const el = renderer.domElement;
    el.addEventListener('mousemove', onMouseMove);
    el.addEventListener('dblclick',  onDblClick);
    el.addEventListener('touchend',  onTouchEnd);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('dblclick',  onDblClick);
      el.removeEventListener('touchend',  onTouchEnd);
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
        // Only trigger if nothing is selected yet
        if (cs.getSelectedCard() === null && cs.getSelectedCards().length === 0) {
          if (drawModeRef.current === 'three') {
            cs.toDrawingThree(onCardsDrawn);
          } else {
            cs.toDrawing(onCardDrawn);
          }
        }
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
