import { useState, useCallback, useRef, useEffect } from 'react';
import TarotScene from './components/TarotScene.jsx';
import CameraFeed from './components/CameraFeed.jsx';
import { GestureStateMachine, STATES } from './systems/GestureStateMachine.js';
import './styles/main.css';

const STATE_LABELS = {
  en: { IDLE:'AWAIT YOUR INTENT', SHUFFLING:'THE CARDS SCATTER', DRAWING:'ONE IS CHOSEN', REVEALED:'THE VEIL LIFTS' },
  zh: { IDLE:'静候意图', SHUFFLING:'牌散于桌', DRAWING:'命运选择', REVEALED:'面纱揭开' },
};

const THREE_LABELS = {
  en: ['PAST', 'PRESENT', 'FUTURE'],
  zh: ['过去', '现在', '未来'],
};

const GESTURES_GUIDE = [
  { icon:'✊', label:'FIST (0.5 s)',  labelZh:'握拳 (0.5秒)',  desc:'Collect cards (in SHUFFLING)', descZh:'洗牌阶段收回牌堆' },
  { icon:'🖐', label:'OPEN HAND',    labelZh:'张开手掌',      desc:'Spread cards / reset after draw', descZh:'展开牌阵 / 抽牌后重置' },
  { icon:'☝', label:'HOVER + HOLD', labelZh:'悬停并保持',    desc:'Point at a card (1.5 s to draw)', descZh:'指向牌保持1.5秒抽取' },
  { icon:'↔',  label:'SWIPE',        labelZh:'横扫',          desc:'Flip drawn card to reveal',  descZh:'横扫翻转揭示牌意' },
];

const ARCANA_LABEL_EN = { major:'Major Arcana', wands:'Wands', cups:'Cups', swords:'Swords', pentacles:'Pentacles', blank:'∅' };
const ZH_RANK = ['','王牌','二','三','四','五','六','七','八','九','十','侍从','骑士','皇后','国王'];

export default function App() {
  const [appState,      setAppState]      = useState('IDLE');
  const [showGuide,     setShowGuide]     = useState(true);
  const [mouseMode,     setMouseMode]     = useState(false);
  const [handPos,       setHandPos]       = useState({ x: 0.5, y: 0.5 });
  const [selectedCard,  setSelectedCard]  = useState(null);    // single mode
  const [selectedCards, setSelectedCards] = useState([]);      // three-card mode
  const [showDesc,      setShowDesc]      = useState(false);
  const [lang,          setLang]          = useState('zh');
  const [drawMode,      setDrawMode]      = useState('single'); // 'single' | 'three'

  const fsmRef      = useRef(null);
  const appStateRef = useRef('IDLE');

  const onStateChange = useCallback((next) => {
    setAppState(next);
    appStateRef.current = next;
    if (next === 'IDLE' || next === 'SHUFFLING') {
      setSelectedCard(null);
      setSelectedCards([]);
      setShowDesc(false);
    }
    if (next === 'REVEALED') setShowDesc(true);
  }, []);

  useEffect(() => { fsmRef.current = new GestureStateMachine(onStateChange); }, [onStateChange]);

  const onLandmarks = useCallback((lm) => {
    if (mouseMode) return;
    fsmRef.current?.update(lm);
    if (lm) {
      // Use index fingertip (lm[8]) for accurate card targeting
      setHandPos({ x: lm[8].x, y: lm[8].y });
    }
  }, [mouseMode]);

  const onPermissionDenied = useCallback(() => setMouseMode(true), []);

  // Single-card mode callback
  const onCardDrawn = useCallback((cardData) => {
    setSelectedCard(cardData);
  }, []);

  // Three-card mode callback
  const onCardsDrawn = useCallback((cardsData) => {
    setSelectedCards(cardsData);
  }, []);

  const onConfirmRequest = useCallback(() => {
    fsmRef.current?.forceState('DRAWING');
  }, []);

  useEffect(() => {
    if (!mouseMode) return;
    const h = (e) => setHandPos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, [mouseMode]);

  const forceState = (s) => fsmRef.current?.forceState(s);
  const stateOrder = ['IDLE','SHUFFLING','DRAWING','REVEALED'];

  // ─── Per-language card field helpers ──────────────────────────────────────
  const cardName   = (c) => (lang === 'zh' && c.zh) ? c.zh.name  : c.name;
  const cardSuit   = (c) => (lang === 'zh' && c.zh) ? c.zh.suit  : (ARCANA_LABEL_EN[c.suit] || '');
  const cardNumber = (c) => {
    if (!c.number) return '';
    return lang === 'zh' ? ` · ${ZH_RANK[c.number]}` : ` · ${c.number}`;
  };
  const cardKw     = (c) => (lang === 'zh' && c.zh) ? c.zh.kw  : c.keywords;
  const cardUp     = (c) => (lang === 'zh' && c.zh) ? c.zh.up  : c.upright;
  const cardRev    = (c) => (lang === 'zh' && c.zh) ? c.zh.rev : c.reversed;
  const cardDesc   = (c) => lang === 'en' ? c.description : null;
  const reversedLabel = (c) => c.isReversed
    ? (lang === 'zh' ? ' · 逆位↓' : ' · REVERSED↓')
    : (lang === 'zh' ? ' · 正位↑' : ' · UPRIGHT↑');

  // Which card data to show (single vs three mode)
  const isThreeMode = drawMode === 'three';
  const hasCard     = isThreeMode ? selectedCards.length === 3 : !!selectedCard;

  return (
    <>
      <TarotScene
        appState={appState}
        handPos={handPos}
        mouseMode={mouseMode}
        drawMode={drawMode}
        onReady={() => {}}
        onCardDrawn={onCardDrawn}
        onCardsDrawn={onCardsDrawn}
        onConfirmRequest={onConfirmRequest}
      />

      {/* Camera feed */}
      {!showGuide && (
        <CameraFeed onLandmarks={onLandmarks} onPermissionDenied={onPermissionDenied} />
      )}

      {/* ── Guide overlay ─────────────────────────────────────────────────── */}
      {showGuide && (
        <div className="guide-overlay">
          <div className="guide-title">ARCANA</div>
          <div className="guide-subtitle">
            {lang === 'zh' ? '韦特塔罗体验 · 80 张牌' : 'a rider-waite tarot experience · 80 cards'}
          </div>
          <div className="guide-grid">
            {GESTURES_GUIDE.map(g => (
              <div className="guide-item" key={g.label}>
                <span className="guide-icon">{g.icon}</span>
                <div>
                  <div className="guide-label">{lang === 'zh' ? g.labelZh : g.label}</div>
                  <div className="guide-desc">{lang === 'zh' ? g.descZh : g.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="guide-hint">
            {lang === 'zh'
              ? <><strong>洗牌</strong>阶段——悬停在牌上使其发光，<br/>然后<strong>双击</strong>（鼠标）或<strong>保持1.5秒</strong>（手势）来抽取。</>
              : <>In SHUFFLING — hover a card to see it glow gold,<br/>then <strong>double-click</strong> (mouse) or <strong>hold 1.5 s</strong> (hand) to draw.</>
            }
          </div>
          {/* Draw mode selector */}
          <div className="guide-mode-row">
            <button
              className={`guide-mode-btn${drawMode === 'single' ? ' active' : ''}`}
              onClick={() => setDrawMode('single')}
            >
              {lang === 'zh' ? '单牌占卜' : 'SINGLE CARD'}
            </button>
            <button
              className={`guide-mode-btn${drawMode === 'three' ? ' active' : ''}`}
              onClick={() => setDrawMode('three')}
            >
              {lang === 'zh' ? '三牌占卜' : 'THREE CARDS'}
            </button>
          </div>
          <div className="guide-actions">
            <button className="guide-btn" onClick={() => setShowGuide(false)}>
              {lang === 'zh' ? '开始占卜' : 'BEGIN THE READING'}
            </button>
            <button className="guide-lang-btn" onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')}>
              {lang === 'zh' ? 'ENGLISH' : '中文'}
            </button>
          </div>
        </div>
      )}

      {/* State badge */}
      {!showGuide && <div className="state-badge">{STATE_LABELS[lang][appState]}</div>}

      {/* Hover hint in SHUFFLING */}
      {!showGuide && appState === 'SHUFFLING' && (
        <div className="hover-hint">
          {lang === 'zh'
            ? (mouseMode ? '悬停牌面 · 双击抽取' : '手指指向牌 · 保持1.5秒抽取')
            : (mouseMode ? 'Hover a card · double-click to draw' : 'Point at a card · hold 1.5 s to draw')}
        </div>
      )}

      {/* ── Single-card panel ─────────────────────────────────────────────── */}
      {!showGuide && !isThreeMode && selectedCard && (appState === 'DRAWING' || appState === 'REVEALED') && (
        <div className={`card-panel${appState === 'REVEALED' ? ' revealed' : ''}`}>
          <div className="card-panel-header">
            <div className="card-panel-arcana">
              {cardSuit(selectedCard)}{cardNumber(selectedCard)}{reversedLabel(selectedCard)}
            </div>
            <div className="card-panel-name">{cardName(selectedCard)}</div>
            <div className="card-panel-keywords">{cardKw(selectedCard).join('  ·  ')}</div>
          </div>

          {appState === 'REVEALED' && (
            <>
              <div className="card-panel-divider" />
              <div className="card-panel-columns">
                <div className="card-panel-col">
                  <span className="card-panel-tag">{lang === 'zh' ? '↑ 正位' : '↑ UPRIGHT'}</span>
                  <p>{cardUp(selectedCard)}</p>
                </div>
                <div className="card-panel-col">
                  <span className="card-panel-tag">{lang === 'zh' ? '↓ 逆位' : '↓ REVERSED'}</span>
                  <p>{cardRev(selectedCard)}</p>
                </div>
              </div>
              {cardDesc(selectedCard) && (
                <div className="card-panel-desc">{cardDesc(selectedCard)}</div>
              )}
              <div className="card-panel-divider" />
              <div className="card-panel-hint">
                {lang === 'zh' ? '🖐 张开手掌重新洗牌' : '🖐 Open hand to reshuffle'}
              </div>
            </>
          )}

          {appState === 'DRAWING' && (
            <div className="card-panel-hint" style={{ marginTop: '6px' }}>
              {lang === 'zh'
                ? (mouseMode ? '点击 REVEALED 或横扫翻牌' : '左右横扫手指翻牌')
                : (mouseMode ? 'Click REVEALED or swipe to flip' : 'Swipe finger left/right to reveal')}
            </div>
          )}
        </div>
      )}

      {/* ── Three-card panel ──────────────────────────────────────────────── */}
      {!showGuide && isThreeMode && selectedCards.length === 3 && (appState === 'DRAWING' || appState === 'REVEALED') && (
        <div className={`three-panel${appState === 'REVEALED' ? ' revealed' : ''}`}>
          {selectedCards.map((card, i) => (
            <div className="three-panel-card" key={i}>
              <div className="three-panel-position">{THREE_LABELS[lang][i]}</div>
              <div className="three-panel-arcana">
                {cardSuit(card)}{cardNumber(card)}{reversedLabel(card)}
              </div>
              <div className="three-panel-name">{cardName(card)}</div>
              <div className="three-panel-keywords">{cardKw(card).join(' · ')}</div>

              {appState === 'REVEALED' && (
                <>
                  <div className="three-panel-divider" />
                  <div className="three-panel-meaning">
                    <span className="three-panel-tag">{lang === 'zh' ? '↑正' : '↑UP'}</span>
                    <p>{cardUp(card)}</p>
                  </div>
                  <div className="three-panel-meaning">
                    <span className="three-panel-tag">{lang === 'zh' ? '↓逆' : '↓REV'}</span>
                    <p>{cardRev(card)}</p>
                  </div>
                </>
              )}
            </div>
          ))}

          {appState === 'DRAWING' && (
            <div className="three-panel-hint">
              {lang === 'zh'
                ? (mouseMode ? '点击 REVEALED 翻牌' : '横扫手指翻牌')
                : (mouseMode ? 'Click REVEALED to flip' : 'Swipe to reveal')}
            </div>
          )}
          {appState === 'REVEALED' && (
            <div className="three-panel-hint">
              {lang === 'zh' ? '🖐 张开手掌重新洗牌' : '🖐 Open hand to reshuffle'}
            </div>
          )}
        </div>
      )}

      {/* ── Top-right control bar ─────────────────────────────────────────── */}
      {!showGuide && (
        <div className="top-controls">
          <button
            className={`mode-toggle${drawMode === 'three' ? ' active' : ''}`}
            onClick={() => setDrawMode(m => m === 'single' ? 'three' : 'single')}
            title={lang === 'zh' ? '切换抽牌模式' : 'Toggle draw mode'}
          >
            {drawMode === 'single'
              ? (lang === 'zh' ? '单牌' : '1×')
              : (lang === 'zh' ? '三牌' : '3×')}
          </button>
          <button className="mode-toggle" onClick={() => setMouseMode(m => !m)}>
            {mouseMode ? '🖐 HAND' : '🖱 MOUSE'}
          </button>
          <button className="mode-toggle" onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')}>
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      )}

      {/* Mouse-mode state buttons */}
      {!showGuide && mouseMode && (
        <div className="mouse-controls">
          {stateOrder.map(s => (
            <button
              key={s}
              className={`ctrl-btn${appState === s ? ' active' : ''}`}
              onClick={() => forceState(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
