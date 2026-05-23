// ─── Gesture classifier ────────────────────────────────────────────────────
export const GESTURES = { NONE:'NONE', FIST:'FIST', OPEN:'OPEN', POINTING:'POINTING' };
export const STATES   = { IDLE:'IDLE', SHUFFLING:'SHUFFLING', DRAWING:'DRAWING', REVEALED:'REVEALED' };

/**
 * Classify a single hand from MediaPipe landmarks (21 points).
 * Returns GESTURES.* constant.
 */
export function classifyGesture(lm) {
  if (!lm || lm.length < 21) return GESTURES.NONE;

  // Finger tip / pip / mcp landmark indices
  const tips = [8, 12, 16, 20];
  const pips = [6, 10, 14, 18];

  let extended = 0;
  for (let i = 0; i < 4; i++) {
    // y decreases going up in normalised coords, so tip.y < pip.y means extended
    if (lm[tips[i]].y < lm[pips[i]].y) extended++;
  }

  // Thumb: extended if tip is far from index MCP horizontally
  const thumbOut = Math.abs(lm[4].x - lm[5].x) > 0.06;
  if (thumbOut) extended++;

  if (extended === 0) return GESTURES.FIST;
  if (extended >= 4)  return GESTURES.OPEN;
  // Index only extended, thumb in
  if (extended === 1 && lm[8].y < lm[6].y && !thumbOut) return GESTURES.POINTING;
  return GESTURES.NONE;
}

// ─── State machine ─────────────────────────────────────────────────────────
export class GestureStateMachine {
  constructor(onStateChange) {
    this.state          = STATES.IDLE;
    this.onStateChange  = onStateChange;

    this._gesture       = GESTURES.NONE;
    this._gestureStart  = 0;
    this._confirmed     = false;

    // Hand tracking
    this.handPos        = { x: 0.5, y: 0.5 };
    this._prevHandPos   = { x: 0.5, y: 0.5 };
    this.handVelocity   = { x: 0, y: 0 };

    // Swipe detection (POINTING state)
    this._swipeBuffer   = [];   // recent index-tip x positions
    this._lastSwipeFire = 0;
    this._swipeDebounceMs = 600;
  }

  /** Called each MediaPipe frame with landmarks array (or null) */
  update(lm) {
    const now = Date.now();

    if (!lm) {
      this._gesture = GESTURES.NONE;
      this._confirmed = false;
      return;
    }

    // Update hand position (wrist = lm[0])
    this._prevHandPos = { ...this.handPos };
    this.handPos      = { x: lm[0].x, y: lm[0].y };
    this.handVelocity = {
      x: this.handPos.x - this._prevHandPos.x,
      y: this.handPos.y - this._prevHandPos.y,
    };

    const raw = classifyGesture(lm);

    // Debounce: gesture must be stable for DEBOUNCE_MS
    const DEBOUNCE_MS = { [GESTURES.FIST]: 500, [GESTURES.OPEN]: 300, [GESTURES.POINTING]: 300, [GESTURES.NONE]: 300 };

    if (raw !== this._gesture) {
      this._gesture      = raw;
      this._gestureStart = now;
      this._confirmed    = false;
      return;
    }

    const held = now - this._gestureStart;
    if (!this._confirmed && held >= (DEBOUNCE_MS[raw] || 300)) {
      this._confirmed = true;
      this._onConfirmedGesture(raw, lm, now);
    }

    // Continuous swipe tracking while POINTING in DRAWING
    if (raw === GESTURES.POINTING && this.state === STATES.DRAWING) {
      this._swipeBuffer.push({ x: lm[8].x, t: now });
      // Keep last 400ms
      this._swipeBuffer = this._swipeBuffer.filter(p => now - p.t < 400);
      this._detectSwipe(now);
    } else {
      this._swipeBuffer = [];
    }
  }

  _onConfirmedGesture(gesture, lm, now) {
    const prev  = this.state;
    let   next  = prev;

    switch (prev) {
      case STATES.IDLE:
        if (gesture === GESTURES.OPEN) next = STATES.SHUFFLING;
        break;
      case STATES.SHUFFLING:
        if (gesture === GESTURES.POINTING) next = STATES.DRAWING;
        if (gesture === GESTURES.FIST)     next = STATES.IDLE;
        break;
      case STATES.DRAWING:
        if (gesture === GESTURES.OPEN)     next = STATES.SHUFFLING;
        if (gesture === GESTURES.FIST)     next = STATES.IDLE;
        // REVEALED transition triggered separately by _detectSwipe
        break;
      case STATES.REVEALED:
        if (gesture === GESTURES.OPEN)     next = STATES.SHUFFLING;
        if (gesture === GESTURES.FIST)     next = STATES.IDLE;
        break;
    }

    if (next !== prev) this._transition(next, prev);
  }

  _detectSwipe(now) {
    if (now - this._lastSwipeFire < this._swipeDebounceMs) return;
    if (this._swipeBuffer.length < 4) return;

    const first = this._swipeBuffer[0];
    const last  = this._swipeBuffer[this._swipeBuffer.length - 1];
    const dx    = last.x - first.x;
    const dt    = last.t - first.t;

    // velocity in normalised-coord / ms, threshold ~ 0.0003/ms
    const vel   = Math.abs(dx / dt);
    if (vel > 0.0003 && Math.abs(dx) > 0.06) {
      this._lastSwipeFire = now;
      this._swipeBuffer   = [];
      if (this.state === STATES.DRAWING) {
        this._transition(STATES.REVEALED, STATES.DRAWING);
      }
    }
  }

  _transition(next, prev) {
    this.state = next;
    this._confirmed    = false;
    this._gestureStart = Date.now();
    this.onStateChange(next, prev, {
      handPos:      this.handPos,
      handVelocity: this.handVelocity,
    });
  }

  /** Force a state (for mouse-mode / UI buttons) */
  forceState(next) {
    const prev = this.state;
    if (next !== prev) this._transition(next, prev);
  }
}
