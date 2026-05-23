export const cardBackVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cardBackFrag = /* glsl */`
  uniform float time;
  uniform float glowIntensity;
  varying vec2 vUv;

  // --- Simplex 2D noise ---
  vec3 mod289v3(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
  vec2 mod289v2(vec2 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
  vec3 permute3(vec3 x) { return mod289v3(((x*34.0)+1.0)*x); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289v2(i);
    vec3 p = permute3(permute3(i.y + vec3(0.0,i1.y,1.0)) + i.x + vec3(0.0,i1.x,1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);
    m = m*m*m*m;
    vec3 x2 = 2.0*fract(p*C.www) - 1.0;
    vec3 h  = abs(x2) - 0.5;
    vec3 ox = floor(x2 + 0.5);
    vec3 a0 = x2 - ox;
    m *= 1.79284291400159 - 0.85373472095314*(a0*a0 + h*h);
    vec3 g;
    g.x  = a0.x *x0.x + h.x *x0.y;
    g.yz = a0.yz*x12.xz + h.yz*x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = vUv;

    // Flowing noise layers
    float t  = time * 0.18;
    float n1 = snoise(uv * 3.0 + vec2(t, t * 0.7)) * 0.5 + 0.5;
    float n2 = snoise(uv * 7.0 - vec2(t * 0.5, t)) * 0.5 + 0.5;
    float n3 = snoise(uv * 14.0 + vec2(t * 0.3, -t * 0.4)) * 0.5 + 0.5;
    float n  = n1 * 0.55 + n2 * 0.30 + n3 * 0.15;

    // Color palette: deep indigo → violet → gold highlight
    vec3 c0 = vec3(0.03, 0.02, 0.10);   // near-black indigo
    vec3 c1 = vec3(0.18, 0.06, 0.40);   // deep purple
    vec3 c2 = vec3(0.40, 0.12, 0.72);   // vivid violet
    vec3 c3 = vec3(0.80, 0.65, 0.20);   // gold

    vec3 color = mix(c0, c1, smoothstep(0.0, 0.4, n));
    color = mix(color, c2, smoothstep(0.3, 0.7, n));
    color = mix(color, c3, pow(smoothstep(0.72, 1.0, n), 2.0));

    // Vignette
    vec2 q = uv - 0.5;
    float vig = 1.0 - dot(q, q) * 2.6;
    color *= clamp(vig, 0.0, 1.0);

    // Gold border glow
    float bx = smoothstep(0.0, 0.06, uv.x) * smoothstep(0.0, 0.06, 1.0 - uv.x);
    float by = smoothstep(0.0, 0.04, uv.y) * smoothstep(0.0, 0.04, 1.0 - uv.y);
    float border = 1.0 - bx * by;
    color = mix(color, c3 * 0.9, border * 0.7);

    // Edge glow ring
    float ring = smoothstep(0.44, 0.50, length(q)) * smoothstep(0.56, 0.50, length(q));
    color += c3 * ring * 0.15 * glowIntensity;

    // Shimmer
    float shimmer = snoise(uv * 20.0 + time * 0.5) * 0.04;
    color += shimmer;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// ─── Hover ring (pulsing gold border plane) ─────────────────────────────────
export const hoverRingVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const hoverRingFrag = /* glsl */`
  varying vec2 vUv;
  uniform float time;
  uniform float alpha;
  uniform float progress; // 0-1 confirm progress ring
  void main() {
    vec2 uv = vUv;
    float bw = 0.045;
    // Rectangular border mask
    float inner = smoothstep(0.0, bw, uv.x) * smoothstep(0.0, bw, 1.0-uv.x)
                * smoothstep(0.0, bw, uv.y) * smoothstep(0.0, bw, 1.0-uv.y);
    float border = 1.0 - inner;

    // Outer glow falloff
    float dist = min(min(uv.x, 1.0-uv.x), min(uv.y, 1.0-uv.y));
    float glow  = exp(-dist * 18.0) * 0.5;

    // 2 Hz pulse
    float pulse = 0.6 + 0.4 * sin(time * 6.28318 * 2.0);

    // Corner dots
    vec2 c = uv - 0.5;
    float corners = 0.0;
    vec2 cornerCoords[4];
    cornerCoords[0] = vec2(-0.5, -0.5); cornerCoords[1] = vec2(0.5,-0.5);
    cornerCoords[2] = vec2(-0.5, 0.5);  cornerCoords[3] = vec2(0.5, 0.5);
    for (int i = 0; i < 4; i++) {
      corners += smoothstep(0.06, 0.0, length(c - cornerCoords[i]*0.94));
    }

    float a = (border * pulse + glow * 0.4 + corners * 0.6) * alpha;
    if (a < 0.01) discard;

    // Progress arc tint (turns more white when confirming)
    vec3 gold   = vec3(0.90, 0.72, 0.18);
    vec3 white  = vec3(1.0,  0.95, 0.80);
    vec3 color  = mix(gold, white, progress);
    gl_FragColor = vec4(color, min(a, 1.0));
  }
`;

// Card front: mirror / gloss overlay shader
export const cardFrontVert = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cardFrontFrag = /* glsl */`
  uniform sampler2D map;
  uniform float time;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 tex = texture2D(map, vUv);

    // Subtle specular highlight
    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.8));
    float spec = pow(max(dot(reflect(-lightDir, vNormal), vViewDir), 0.0), 48.0);
    vec3 gold = vec3(0.80, 0.65, 0.20);

    // Moving shimmer band
    float band = sin(vUv.y * 8.0 - time * 2.0) * 0.5 + 0.5;
    band = pow(band, 12.0) * 0.07;

    vec3 color = tex.rgb * 0.95 + spec * gold * 0.12 + band * gold;
    gl_FragColor = vec4(color, tex.a);
  }
`;
