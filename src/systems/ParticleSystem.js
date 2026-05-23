import * as THREE from 'three';

// ─── Ambient background particles ──────────────────────────────────────────
const AMBIENT_VERT = /* glsl */`
  attribute float aSize;
  attribute float aPhase;
  uniform float time;
  varying float vAlpha;
  void main() {
    vec3 pos = position;
    pos.x += sin(time * 0.3 + aPhase) * 0.08;
    pos.y += cos(time * 0.2 + aPhase * 1.3) * 0.06;
    vAlpha = 0.3 + 0.3 * sin(time * 0.5 + aPhase * 2.0);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = min(aSize * (22.0 / max(-mv.z, 1.0)), 7.0);
    gl_Position  = projectionMatrix * mv;
  }
`;
const AMBIENT_FRAG = /* glsl */`
  uniform vec3 color;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    gl_FragColor = vec4(color, a * vAlpha);
  }
`;

// ─── Card-edge floating particles ──────────────────────────────────────────
const EDGE_VERT = /* glsl */`
  attribute float aPhase;
  attribute float aRadius;
  uniform float time;
  uniform vec3  cardCenter;
  uniform float freq;
  uniform float amp;
  varying float vAlpha;
  void main() {
    vec3 pos = position;
    float osc = sin(time * freq * 6.2832 + aPhase);
    pos.y += osc * amp;
    pos.x += cos(time * freq * 3.1416 + aPhase * 0.7) * amp * 0.5;
    vAlpha = 0.4 + 0.3 * sin(time * 1.5 + aPhase);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = min(2.5 * (22.0 / max(-mv.z, 1.0)), 5.0);
    gl_Position  = projectionMatrix * mv;
  }
`;
const EDGE_FRAG = /* glsl */`
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    gl_FragColor = vec4(0.80, 0.65, 0.20, a * vAlpha);  // gold
  }
`;

export class ParticleSystem {
  constructor(scene) {
    this._scene = scene;
    this._time  = 0;
    this._ambient  = this._buildAmbient(600);
    this._edgePfx  = this._buildEdge(160);
    scene.add(this._ambient.points);
    scene.add(this._edgePfx.points);
    this._edgePfx.points.visible = false;
  }

  _buildAmbient(count) {
    const geo = new THREE.BufferGeometry();
    const pos   = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3 - 3; // z: -4.5 to -1.5 (behind cards)
      sizes[i] = 0.5 + Math.random() * 1.0;  // smaller logical size
      phase[i] = Math.random() * Math.PI * 2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase',   new THREE.BufferAttribute(phase, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: AMBIENT_VERT,
      fragmentShader: AMBIENT_FRAG,
      uniforms: {
        time:  { value: 0 },
        color: { value: new THREE.Color(0.55, 0.30, 0.90) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { points: new THREE.Points(geo, mat), mat };
  }

  _buildEdge(count) {
    const geo   = new THREE.BufferGeometry();
    const pos   = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const radii = new Float32Array(count);
    // Positions will be updated each frame around card bounds (±0.55 x, ±0.95 y)
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const side = Math.floor(i / (count / 4));
      switch (side % 4) {
        case 0: pos[i*3] = -0.6 + Math.random()*0.1; pos[i*3+1] = (Math.random()-0.5)*2.0; break;
        case 1: pos[i*3] =  0.6 - Math.random()*0.1; pos[i*3+1] = (Math.random()-0.5)*2.0; break;
        case 2: pos[i*3] = (Math.random()-0.5)*1.2;  pos[i*3+1] = -1.0 + Math.random()*0.1; break;
        case 3: pos[i*3] = (Math.random()-0.5)*1.2;  pos[i*3+1] =  1.0 - Math.random()*0.1; break;
      }
      pos[i*3+2] = 0.02;
      phase[i]   = Math.random() * Math.PI * 2;
      radii[i]   = 0.05 + Math.random() * 0.1;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aPhase',   new THREE.BufferAttribute(phase, 1));
    geo.setAttribute('aRadius',  new THREE.BufferAttribute(radii, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader:   EDGE_VERT,
      fragmentShader: EDGE_FRAG,
      uniforms: {
        time:       { value: 0 },
        cardCenter: { value: new THREE.Vector3() },
        freq:       { value: 2.0 },
        amp:        { value: 0.06 },
      },
      transparent: true,
      depthWrite:  false,
      blending:    THREE.AdditiveBlending,
    });
    return { points: new THREE.Points(geo, mat), mat };
  }

  tick(dt) {
    this._time += dt;
    this._ambient.mat.uniforms.time.value  = this._time;
    this._edgePfx.mat.uniforms.time.value  = this._time;
  }

  showEdge(cardMesh) {
    if (!cardMesh) { this._edgePfx.points.visible = false; return; }
    this._edgePfx.points.visible = true;
    this._edgePfx.points.position.copy(cardMesh.position);
    this._edgePfx.mat.uniforms.cardCenter.value.copy(cardMesh.position);
  }

  hideEdge() { this._edgePfx.points.visible = false; }

  dispose() {
    this._ambient.points.geometry.dispose();
    this._ambient.mat.dispose();
    this._edgePfx.points.geometry.dispose();
    this._edgePfx.mat.dispose();
  }
}
