import { useEffect, useRef, useState } from 'react';

const SKELETON_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],           // thumb
  [0,5],[5,6],[6,7],[7,8],           // index
  [0,9],[9,10],[10,11],[11,12],      // middle
  [0,13],[13,14],[14,15],[15,16],    // ring
  [0,17],[17,18],[18,19],[19,20],    // pinky
  [5,9],[9,13],[13,17],              // palm knuckles
];

function drawSkeleton(ctx, landmarks, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (!landmarks) return;

  // Connections
  ctx.strokeStyle = 'rgba(120, 60, 220, 0.85)';
  ctx.lineWidth   = 1.5;
  SKELETON_CONNECTIONS.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
    ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
    ctx.stroke();
  });

  // Joints
  landmarks.forEach((pt, i) => {
    const isTip = [4, 8, 12, 16, 20].includes(i);
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, isTip ? 3.5 : 2, 0, Math.PI * 2);
    ctx.fillStyle = isTip ? 'rgba(200, 168, 75, 0.95)' : 'rgba(180, 100, 255, 0.90)';
    ctx.fill();
  });
}

export default function CameraFeed({ onLandmarks, onPermissionDenied }) {
  const videoRef   = useRef(null);
  const canvasRef  = useRef(null);
  const handsRef   = useRef(null);
  const cameraRef  = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | active | denied

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        // Dynamic CDN load for MediaPipe
        await loadMediaPipeScripts();
        if (cancelled) return;

        const { Hands, Camera } = window;
        if (!Hands || !Camera) throw new Error('MediaPipe not loaded');

        const hands = new Hands({
          locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${f}`,
        });
        hands.setOptions({
          maxNumHands:          1,
          modelComplexity:      1,
          minDetectionConfidence: 0.75,
          minTrackingConfidence:  0.75,
        });
        hands.onResults(results => {
          if (cancelled) return;
          const lm = results.multiHandLandmarks?.[0] || null;
          onLandmarks(lm);
          if (canvasRef.current) {
            const w = canvasRef.current.width, h = canvasRef.current.height;
            const ctx = canvasRef.current.getContext('2d');
            ctx.drawImage(results.image, 0, 0, w, h);
            drawSkeleton(ctx, lm, w, h);
          }
        });
        handsRef.current = hands;

        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode:'user' } });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const camera = new Camera(videoRef.current, {
          onFrame: async () => { if (handsRef.current) await handsRef.current.send({ image: videoRef.current }); },
          width: 320, height: 240,
        });
        await camera.start();
        cameraRef.current = camera;
        setStatus('active');
      } catch (err) {
        if (cancelled) return;
        console.warn('Camera/MediaPipe init failed:', err);
        setStatus('denied');
        onPermissionDenied?.();
      }
    }

    init();
    return () => {
      cancelled = true;
      cameraRef.current?.stop?.();
      if (videoRef.current?.srcObject) videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      handsRef.current?.close?.();
    };
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 16, right: 16,
      width: 320, height: 240,
      borderRadius: 8,
      overflow: 'hidden',
      border: '1px solid rgba(120,60,220,0.4)',
      boxShadow: '0 0 24px rgba(120,60,220,0.3)',
      zIndex: 100,
      opacity: 0.82,
      background: '#0a0a18',
    }}>
      {/* Hidden video source */}
      <video ref={videoRef} style={{ display:'none' }} playsInline muted />

      {/* Canvas overlay: shows video + skeleton */}
      <canvas
        ref={canvasRef}
        width={320} height={240}
        style={{ width:'100%', height:'100%', display: status === 'active' ? 'block' : 'none', transform:'scaleX(-1)' }}
      />

      {status === 'loading' && (
        <div style={msgStyle}>
          <span style={dotStyle}>●</span> Initialising camera…
        </div>
      )}
      {status === 'denied' && (
        <div style={msgStyle}>
          <div style={{ fontSize: 11, color: '#c8a84b', marginBottom: 6 }}>No Camera Access</div>
          <div style={{ fontSize: 10, color: 'rgba(200,168,75,0.5)', lineHeight: 1.4 }}>
            Use mouse-mode controls below
          </div>
        </div>
      )}

      {/* Corner label */}
      <div style={{
        position:'absolute', bottom:4, left:6,
        fontSize: 9, color: 'rgba(180,100,255,0.6)',
        fontFamily: 'monospace', letterSpacing: '0.06em',
        pointerEvents: 'none',
      }}>
        HAND TRACKING
      </div>
    </div>
  );
}

const msgStyle = {
  position:'absolute', inset:0,
  display:'flex', flexDirection:'column',
  alignItems:'center', justifyContent:'center',
  color: 'rgba(200,168,75,0.7)',
  fontSize: 12,
  fontFamily: '"Cinzel", serif',
  letterSpacing: '0.08em',
};
const dotStyle = {
  display:'inline-block',
  marginRight: 6,
  animation: 'pulse 1.2s ease-in-out infinite',
};

// ─── CDN loader ─────────────────────────────────────────────────────────────
let _mpLoaded = false;
let _mpPromise = null;
function loadMediaPipeScripts() {
  if (_mpLoaded) return Promise.resolve();
  if (_mpPromise) return _mpPromise;
  _mpPromise = new Promise((resolve, reject) => {
    const srcs = [
      'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js',
      'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1675466862/camera_utils.js',
    ];
    let done = 0;
    srcs.forEach(src => {
      if (document.querySelector(`script[src="${src}"]`)) { done++; if (done===srcs.length){_mpLoaded=true;resolve();} return; }
      const s = document.createElement('script');
      s.src = src; s.crossOrigin = 'anonymous';
      s.onload  = () => { done++; if (done === srcs.length) { _mpLoaded = true; resolve(); } };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  });
  return _mpPromise;
}
