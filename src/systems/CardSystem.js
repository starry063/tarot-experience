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
    this._scene         = scene;
    this._cards         = [];
    this._selected      = null;      // single-card mode index
    this._selectedCards = [];        // three-card mode indices
    this._hovered       = null;
    this._time          = 0;
    this._handPos       = { x: 0.5, y: 0.5 };

    // Confirm-hold state (for hand mode)
    this._holdStart = null;
    this._holdIdx   = null;
    this._holdMs    = 1500;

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

  // ─── Hover ────────────────────────────────────────────────────────────────

  setHovered(idx) {
    if (idx === this._hovered) return;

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

  /** Confirm hovered card — single-card mode */
  confirmHovered(onCardSelected) {
    if (this._hovered === null || this._selected !== null) return false;
    const idx = this._hovered;
    this.setHovered(null);
    this.toDrawing(onCardSelected, 1.2, idx);
    return true;
  }

  /** Confirm hovered card — three-card mode */
  confirmHoveredThree(onCardsSelected) {
    if (this._hovered === null || this._selectedCards.length > 0) return false;
    const hoveredIdx = this._hovered;
    this.setHovered(null);
    this.toDrawingThree(onCardsSelected, 1.2, hoveredIdx);
    return true;
  }

  _tickHold(idx, dt) {
    if (this._selected !== null || this._selectedCards.length > 0) return false;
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
    this._selected      = null;
    this._selectedCards = [];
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

  /** Shuffling: gather cards to center first, then scatter (visual shuffle effect) */
  toShuffling(handPos, duration = 1.0) {
    this._selected      = null;
    this._selectedCards = [];
    const vw = 5.2, vh = 3.0;

    // Phase 1 — quickly gather all cards back to a loose pile
    this._cards.forEach((c, i) => {
      this._kill(c.group);
      const gDelay = i * 0.001;
      gsap.to(c.group.position, {
        x: (Math.random() - 0.5) * 0.35,
        y: (Math.random() - 0.5) * 0.35,
        z: i * 0.003,
        duration: 0.38, delay: gDelay, ease: 'power2.in',
      });
      gsap.to(c.group.rotation, {
        x: 0, y: 0, z: (Math.random() - 0.5) * 0.18,
        duration: 0.38, delay: gDelay, ease: 'power2.in',
      });
      gsap.to(c.group.scale, { x: 0.88, y: 0.88, z: 0.88, duration: 0.38, delay: gDelay });
      if (c.flipped) this._flipBack(c, 0.38);
    });

    // Phase 2 — scatter from the pile with staggered delay
    this._cards.forEach((c, i) => {
      const sDelay = 0.42 + i * 0.002 + Math.random() * 0.1;
      const tx = (Math.random() - 0.5) * vw;
      const ty = (Math.random() - 0.5) * vh;
      const tz = i * 0.002 + Math.random() * 0.06;
      const rz = (Math.random() - 0.5) * Math.PI * 0.45;
      gsap.to(c.group.position, { x: tx, y: ty, z: tz, duration: 0.72, delay: sDelay, ease: 'power3.out' });
      gsap.to(c.group.rotation, { x: 0, y: 0, z: rz, duration: 0.72, delay: sDelay, ease: 'power3.out' });
      gsap.to(c.group.scale,    { x: 0.72, y: 0.72, z: 0.72, duration: 0.72, delay: sDelay, ease: 'power3.out' });
      c.back.material.uniforms.glowIntensity.value = 0.7;
    });
  }

  /** Draw one card — random upright/reversed */
  toDrawing(onCardSelected, duration = 1.2, specificIdx = null) {
    if (this._selected !== null) return;
    const idx = specificIdx !== null
      ? specificIdx
      : Math.floor(Math.random() * this._cards.length);
    this._selected = idx;

    // Random upright / reversed
    const isReversed = Math.random() < 0.5;

    const c = this._cards[idx];
    if (!c.frontLoaded && c.data.image) {
      c.frontLoaded = true;
      loadTex(c.data.image).then(tex => {
        if (tex) { c.front.material.map = tex; c.front.material.needsUpdate = true; }
      });
    }

    onCardSelected?.({ ...c.data, isReversed });

    this._cards.forEach((card, i) => {
      this._kill(card.group);
      if (i === idx) {
        gsap.to(card.group.position, { x: 0, y: 0.85, z: 1, duration, ease: EASE });
        gsap.to(card.group.rotation, { x: 0, y: 0, z: isReversed ? Math.PI : 0, duration, ease: EASE });
        gsap.to(card.group.scale,    { x: 1.45, y: 1.45, z: 1.45, duration, ease: EASE });
        gsap.to(card.back.material.uniforms.glowIntensity, { value: 1.3, duration });
      } else {
        gsap.to(card.group.position, { z: card.group.position.z - 0.8, duration: duration * 0.8, ease: EASE });
        gsap.to(card.group.scale,    { x: 0.52, y: 0.52, z: 0.52, duration: duration * 0.8, ease: EASE });
      }
    });
  }

  /** Draw three cards side-by-side — each random upright/reversed */
  toDrawingThree(onCardsSelected, duration = 1.2, hoveredIdx = null) {
    if (this._selectedCards.length > 0) return;

    // Pick 3 unique indices (include the hovered card as first)
    const total   = this._cards.length;
    const indices = hoveredIdx !== null ? [hoveredIdx] : [];
    while (indices.length < 3) {
      const r = Math.floor(Math.random() * total);
      if (!indices.includes(r)) indices.push(r);
    }
    this._selectedCards = indices;

    const positions = [
      { x: -2.3, y: 0.4, z: 1.0 },
      { x:  0,   y: 0.4, z: 1.1 },
      { x:  2.3, y: 0.4, z: 1.0 },
    ];
    const isReversedArr = indices.map(() => Math.random() < 0.5);

    // Notify App with card data + reversed flag
    const cardsData = indices.map((idx, i) => ({
      ...this._cards[idx].data,
      isReversed: isReversedArr[i],
    }));
    onCardsSelected?.(cardsData);

    this._cards.forEach((card, i) => {
      this._kill(card.group);
      const selPos = indices.indexOf(i);
      if (selPos !== -1) {
        const pos   = positions[selPos];
        const isRev = isReversedArr[selPos];

        gsap.to(card.group.position, { x: pos.x, y: pos.y, z: pos.z, duration, ease: EASE });
        gsap.to(card.group.rotation, { x: 0, y: 0, z: isRev ? Math.PI : 0, duration, ease: EASE });
        gsap.to(card.group.scale,    { x: 1.05, y: 1.05, z: 1.05, duration, ease: EASE });
        gsap.to(card.back.material.uniforms.glowIntensity, { value: 1.1, duration });

        if (!card.frontLoaded && card.data.image) {
          card.frontLoaded = true;
          loadTex(card.data.image).then(tex => {
            if (tex) { card.front.material.map = tex; card.front.material.needsUpdate = true; }
          });
        }
      } else {
        gsap.to(card.group.position, { z: card.group.position.z - 0.8, duration: duration * 0.8, ease: EASE });
        gsap.to(card.group.scale,    { x: 0.52, y: 0.52, z: 0.52, duration: duration * 0.8, ease: EASE });
      }
    });
  }

  /** Reveal — handles both single and three-card mode */
  toRevealed(duration = 0.8) {
    if (this._selectedCards.length > 0) {
      // Three-card: flip all with slight stagger
      this._selectedCards.forEach((idx, i) => {
        const c = this._cards[idx];
        if (c) setTimeout(() => this._flipCard(c, duration), i * 180);
      });
    } else if (this._selected !== null) {
      const c = this._cards[this._selected];
      if (c) this._flipCard(c, duration);
    }
  }

  toShufflingFromRevealed(duration = 1.5) {
    this._cards.forEach(c => { if (c.flipped) this._flipBack(c, 0.5); });
    setTimeout(() => { this.setHovered(null); this.toShuffling(this._handPos, duration); }, 600);
  }

  // ─── Flip helpers ─────────────────────────────────────────────────────────

  _flipCard(c, duration) {
    if (c.flipped) return;
    c.flipped = true;
    gsap.killTweensOf(c.group.rotation);
    // Animate Y only — Z (upright/reversed) is preserved
    gsap.to(c.group.rotation, { y: Math.PI, duration, ease: EASE });
  }

  _flipBack(c, duration = 0.5) {
    if (!c.flipped) return;
    c.flipped = false;
    gsap.killTweensOf(c.group.rotation);
    gsap.to(c.group.rotation, { y: Math.PI * 2, z: 0, duration, ease: EASE,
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
    this._time    += dt;
    this._handPos  = handPos || this._handPos;

    this._cards.forEach(c => {
      c.back.material.uniforms.time.value = this._time;
      if (c.ring.visible) c.ring.material.uniforms.time.value = this._time;
    });
  }

  tickHold(idx, dt) { return this._tickHold(idx, dt); }

  // ─── Accessors ────────────────────────────────────────────────────────────

  /** Primary selected card (single mode, or first card in three-card mode for particle effects) */
  getSelectedCard() {
    if (this._selectedCards.length > 0) return this._cards[this._selectedCards[0]];
    return this._selected !== null ? this._cards[this._selected] : null;
  }

  /** All selected cards in three-card mode */
  getSelectedCards()  { return this._selectedCards.map(idx => this._cards[idx]); }
  isThreeCardMode()   { return this._selectedCards.length > 0; }

  getHoveredIndex()   { return this._hovered; }
  getCardCount()      { return this._cards.length; }
  getCardMeshes()     { return this._cards.map(c => [c.back, c.front]).flat(); }
  getCardGroups()     { return this._cards.map(c => c.group); }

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
