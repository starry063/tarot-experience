import * as THREE from 'three';
import gsap from 'gsap';
import { ALL_CARDS, createCardFaceTexture } from '../data/tarotCards.js';
import { cardBackVert, cardBackFrag, hoverRingVert, hoverRingFrag } from '../shaders/cardBack.js';

const CARD_W = 1.1, CARD_H = 1.9;
const EASE   = 'power3.inOut';
const loader = new THREE.TextureLoader();
const texCache = new Map();

function loadTex(url) {
  if (!url) return Promise.resolve(null);
  if (texCache.has(url)) return Promise.resolve(texCache.get(url));
  return new Promise(resolve => {
    loader.load(url, t => { texCache.set(url, t); resolve(t); }, undefined, () => resolve(null));
  });
}

function makeBackMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: cardBackVert, fragmentShader: cardBackFrag,
    uniforms: { time: { value: 0 }, glowIntensity: { value: 0.5 } },
    side: THREE.FrontSide,
  });
}

function makeFrontMaterial(card) {
  const canvas  = createCardFaceTexture(card);
  const texture = new THREE.CanvasTexture(canvas);
  return new THREE.MeshBasicMaterial({ map: texture, side: THREE.FrontSide });
}

function makeHoverRingMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: hoverRingVert, fragmentShader: hoverRingFrag,
    uniforms: { time: { value: 0 }, alpha: { value: 0 }, progress: { value: 0 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
}

// ─── Main system ─────────────────────────────────────────────────────────────
export class CardSystem {
  constructor(scene) {
    this._scene    = scene;
    this._cards    = [];
    this._selected = null;
    this._hovered  = null;
    this._time     = 0;
    this._handPos  = { x: 0.5, y: 0.5 };

    // Confirm-hold state (for hand mode)
    this._holdStart   = null;
    this._holdIdx     = null;
    this._holdMs      = 1500; // ms to hold before auto-confirm

    // Shared geometry
    this._cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H);
    this._ringGeo = new THREE.PlaneGeometry(CARD_W + 0.12, CARD_H + 0.12);

    this._buildDeck();
  }

  _buildDeck() {
    ALL_CARDS.forEach((card, i) => {
      const group = new THREE.Group();

      const back  = new THREE.Mesh(this._cardGeo, makeBackMaterial());
      const front = new THREE.Mesh(this._cardGeo, makeFrontMaterial(card));
      front.rotation.y = Math.PI;

      // Hover ring (hidden by default)
      const ring  = new THREE.Mesh(this._ringGeo, makeHoverRingMaterial());
      ring.position.z = 0.015;
      ring.visible    = false;

      group.add(back, front, ring);
      group.position.set(0, 0, i * 0.003);
      group.userData.cardIndex = i;

      this._scene.add(group);
      this._cards.push({
        group, back, front, ring,
        data: card,
        flipped: false,
        frontLoaded: false,
      });
    });
  }

  // ─── Hover (pre-selection) ────────────────────────────────────────────────

  setHovered(idx) {
    if (idx === this._hovered) return;

    // Hide previous ring
    if (this._hovered !== null && this._cards[this._hovered]) {
      const prev = this._cards[this._hovered];
      gsap.to(prev.ring.material.uniforms.alpha, { value: 0, duration: 0.25,
        onComplete: () => { prev.ring.visible = false; }
      });
      gsap.to(prev.group.scale, { x: 1, y: 1, z: 1, duration: 0.25, ease: 'power2.out' });
    }

    this._hovered   = idx;
    this._holdStart = null;
    this._holdIdx   = null;

    if (idx !== null && this._cards[idx]) {
      const c = this._cards[idx];
      c.ring.visible = true;
      c.ring.material.uniforms.progress.value = 0;
      gsap.to(c.ring.material.uniforms.alpha, { value: 1, duration: 0.3 });
      gsap.to(c.group.scale, { x: 1.06, y: 1.06, z: 1.06, duration: 0.3, ease: 'back.out(2)' });
    }
  }

  /** Confirm the currently hovered card (double-click or hand-hold) */
  confirmHovered(onCardSelected) {
    if (this._hovered === null || this._selected !== null) return false;
    const idx = this._hovered;
    this.setHovered(null);
    this.toDrawing(onCardSelected, 1.2, idx);
    return true;
  }

  /** Called each frame while a specific card is being "held" for hand-mode confirm */
  _tickHold(idx, dt) {
    if (this._selected !== null) return false;
    if (idx !== this._holdIdx) {
      this._holdIdx   = idx;
      this._holdStart = Date.now();
    }
    const elapsed = (Date.now() - this._holdStart) / this._holdMs;
    if (this._cards[idx]) {
      this._cards[idx].ring.material.uniforms.progress.value = Math.min(elapsed, 1);
    }
    return elapsed >= 1;
  }

  // ─── State transitions ────────────────────────────────────────────────────

  toIdle(duration = 0.9) {
    this._selected = null;
    this.setHovered(null);
    this._cards.forEach((c, i) => {
      this._kill(c.group);
      gsap.to(c.group.position, { x: 0, y: 0, z: i * 0.003, duration, ease: EASE });
      gsap.to(c.group.rotation, { x: 0, y: 0, z: 0, duration, ease: EASE });
      gsap.to(c.group.scale,    { x: 1, y: 1, z: 1, duration, ease: EASE });
      c.back.material.uniforms.glowIntensity.value = 0.5;
      if (c.flipped) this._flipBack(c, duration);
    });
  }

  toShuffling(handPos, duration = 1.0) {
    this._selected = null;
    // Fixed spread — cards scatter randomly but stay centred and still
    const vw = 5.2, vh = 3.0;
    this._cards.forEach((c, i) => {
      this._kill(c.group);
      const tx = (Math.random() - 0.5) * vw;
      const ty = (Math.random() - 0.5) * vh;
      const tz = i * 0.002 + Math.random() * 0.06;
      const rz = (Math.random() - 0.5) * Math.PI * 0.45;
      gsap.to(c.group.position, { x: tx, y: ty, z: tz, duration, ease: EASE });
      gsap.to(c.group.rotation, { x: 0,  y: 0,  z: rz, duration, ease: EASE });
      gsap.to(c.group.scale,    { x: 0.72, y: 0.72, z: 0.72, duration, ease: EASE });
      c.back.material.uniforms.glowIntensity.value = 0.7;
      if (c.flipped) this._flipBack(c, duration);
    });
  }

  toDrawing(onCardSelected, duration = 1.2, specificIdx = null) {
    if (this._selected !== null) return;
    const idx = specificIdx !== null
      ? specificIdx
      : Math.floor(Math.random() * this._cards.length);
    this._selected = idx;

    // Lazy-load real card face
    const c = this._cards[idx];
    if (!c.frontLoaded && c.data.image) {
      c.frontLoaded = true;
      loadTex(c.data.image).then(tex => {
        if (tex) {
          c.front.material.map = tex;
          c.front.material.needsUpdate = true;
        }
      });
    }

    onCardSelected?.(c.data);

    this._cards.forEach((card, i) => {
      this._kill(card.group);
      if (i === idx) {
        // Rise to upper-centre so the info panel can sit below without overlap
        gsap.to(card.group.position, { x: 0, y: 0.85, z: 1, duration, ease: EASE });
        gsap.to(card.group.rotation, { x: 0, y: 0, z: 0, duration, ease: EASE });
        gsap.to(card.group.scale,    { x: 1.45, y: 1.45, z: 1.45, duration, ease: EASE });
        gsap.to(card.back.material.uniforms.glowIntensity, { value: 1.3, duration });
      } else {
        gsap.to(card.group.position, { z: card.group.position.z - 0.8, duration: duration * 0.8, ease: EASE });
        gsap.to(card.group.scale,    { x: 0.52, y: 0.52, z: 0.52, duration: duration * 0.8, ease: EASE });
      }
    });
  }

  toRevealed(duration = 0.8) {
    const c = this._cards[this._selected];
    if (!c) return;
    this._flipCard(c, duration);
  }

  toShufflingFromRevealed(duration = 1.5) {
    this._cards.forEach(c => { if (c.flipped) this._flipBack(c, 0.5); });
    setTimeout(() => { this.setHovered(null); this.toShuffling(this._handPos, duration); }, 600);
  }

  // ─── Flip helpers ─────────────────────────────────────────────────────────
  // Group rotation 0→π: back faces away, front faces camera (no mesh swaps needed)

  _flipCard(c, duration) {
    if (c.flipped) return;
    c.flipped = true;
    gsap.killTweensOf(c.group.rotation);
    gsap.to(c.group.rotation, { y: Math.PI, duration, ease: EASE });
  }

  _flipBack(c, duration = 0.5) {
    if (!c.flipped) return;
    c.flipped = false;
    gsap.killTweensOf(c.group.rotation);
    gsap.to(c.group.rotation, { y: Math.PI * 2, duration, ease: EASE,
      onComplete: () => { c.group.rotation.y = 0; },
    });
  }

  _kill(obj) {
    gsap.killTweensOf(obj.position);
    gsap.killTweensOf(obj.rotation);
    gsap.killTweensOf(obj.scale);
  }

  // ─── Per-frame update ─────────────────────────────────────────────────────

  tick(dt, mode, handPos) {
    this._time   += dt;
    this._handPos = handPos || this._handPos;

    this._cards.forEach(c => {
      c.back.material.uniforms.time.value = this._time;
      if (c.ring.visible) c.ring.material.uniforms.time.value = this._time;
    });

    // Cards are fixed in place during SHUFFLING — no hand drift
  }

  /** Tick hover-hold progress for hand mode (returns true when confirmed) */
  tickHold(idx, dt) { return this._tickHold(idx, dt); }

  getSelectedCard()  { return this._selected !== null ? this._cards[this._selected] : null; }
  getHoveredIndex()  { return this._hovered; }
  getCardCount()     { return this._cards.length; }
  getCardMeshes()    { return this._cards.map(c => [c.back, c.front]).flat(); }
  getCardGroups()    { return this._cards.map(c => c.group); }

  dispose() {
    this._cardGeo.dispose();
    this._ringGeo.dispose();
    this._cards.forEach(c => {
      c.back.material.dispose();
      c.front.material.map?.dispose();
      c.front.material.dispose();
      c.ring.material.dispose();
      this._scene.remove(c.group);
    });
  }
}
