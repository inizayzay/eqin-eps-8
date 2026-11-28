import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {font} from './font';
import {EVENT} from './event';
import {SUBTITLES} from './subtitles';
import {BG, CYAN, WHITE, YELLOW} from './theme';
import {FPS, T, bump, kf, outBack} from './timing';

const {fontFamily} = font;

// Reveal helper: returns style for an element that pops in at t0.
const reveal = (t: number, t0: number, rise = 36): React.CSSProperties => {
  const p = kf(t - t0, [[0, 0], [0.5, 1]], outBack);
  const o = kf(t - t0, [[0, 0], [0.22, 1]], (n) => n);
  return {opacity: o, transform: `translateY(${(1 - p) * rise}px) scale(${0.94 + 0.06 * p})`};
};

const Chip: React.FC<{children: React.ReactNode; style?: React.CSSProperties; filled?: boolean; color?: string}> = ({
  children,
  style,
  filled = true,
  color = YELLOW,
}) => (
  <div
    style={{
      height: 56,
      padding: '0 24px',
      borderRadius: 28,
      display: 'flex',
      alignItems: 'center',
      fontSize: 30,
      fontWeight: 700,
      whiteSpace: 'nowrap',
      background: filled ? color : 'transparent',
      color: filled ? BG : color,
      border: filled ? 'none' : `3px solid ${color}`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const flashWhite = 0.55 * bump(t, T.dStart, 7);
  const flashYellow = 0.22 * bump(t, T.cStart, 6);
  const flashCyan = 0.14 * bump(t, 9.33, 8);
  const scrimOpacity = kf(t, [[15.6, 0], [16.2, 1]], (n) => n);

  const activeSub = t < T.dEnd ? SUBTITLES.find((s) => s.text && t >= s.start && t <= s.end) : undefined;

  return (
    <AbsoluteFill style={{fontFamily, pointerEvents: 'none'}}>
      {/* flashes synced to audio beats */}
      <AbsoluteFill style={{background: '#fff', opacity: flashWhite}} />
      <AbsoluteFill style={{background: YELLOW, opacity: flashYellow}} />
      <AbsoluteFill style={{background: CYAN, opacity: flashCyan}} />

      {/* contrast scrims for the final text */}
      <AbsoluteFill
        style={{
          opacity: scrimOpacity,
          background: `linear-gradient(to bottom, ${BG}EE 0px, ${BG}CC 520px, ${BG}00 700px, ${BG}00 1240px, ${BG}D9 1290px, ${BG}F2 1920px)`,
        }}
      />

      {/* optional subtitles (only rendered if text is filled in src/subtitles.ts) */}
      {activeSub ? (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1400, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              background: 'rgba(11,15,30,0.78)',
              color: WHITE,
              fontSize: 46,
              fontWeight: 700,
              lineHeight: 1.25,
              textAlign: 'center',
              padding: '14px 28px',
              borderRadius: 22,
            }}
          >
            {activeSub.text}
          </div>
        </div>
      ) : null}

      {/* logos (cropped from the poster) */}
      <div style={{position: 'absolute', left: 62, top: 252, ...reveal(t, 15.85, 20)}}>
        <Img src={staticFile('eqin.png')} style={{height: 70, display: 'block', borderRadius: 12}} />
      </div>
      <div style={{position: 'absolute', right: 62, top: 258, ...reveal(t, 15.95, 20)}}>
        <Img src={staticFile('partner.png')} style={{height: 62, display: 'block', borderRadius: 12}} />
      </div>

      {/* title */}
      <div style={{position: 'absolute', left: 70, top: 335, lineHeight: 0.98, letterSpacing: -4}}>
        <div style={{fontSize: 140, fontWeight: 800, color: WHITE, ...reveal(t, 15.75, 50)}}>{EVENT.titleLine1}</div>
        <div style={{fontSize: 140, fontWeight: 800, color: WHITE, ...reveal(t, 15.95, 50)}}>
          {EVENT.titleLine2a}
          <span style={{color: YELLOW, display: 'inline-block', ...pop(t, 16.2)}}>{EVENT.titleLine2b}</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 72, top: 618, fontSize: 44, fontWeight: 600, color: CYAN, ...reveal(t, 16.45, 24)}}>
        {EVENT.subtitle}
      </div>

      {/* speaker */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 1262,
          whiteSpace: 'nowrap',
          color: WHITE,
          ...reveal(t, 16.8, 20),
        }}
      >
        <span style={{fontSize: 30, fontWeight: 700}}>{EVENT.speaker}</span>
        <span style={{fontSize: 26, fontWeight: 500, color: '#CBD5E1', marginLeft: 14}}>{EVENT.speakerRole}</span>
      </div>

      {/* chips */}
      <div style={{position: 'absolute', left: 60, top: 1318, display: 'flex', gap: 14}}>
        <div style={reveal(t, 17.0, 24)}>
          <Chip>{EVENT.date}</Chip>
        </div>
        <div style={reveal(t, 17.12, 24)}>
          <Chip>{EVENT.time}</Chip>
        </div>
        <div style={reveal(t, 17.24, 24)}>
          <Chip filled={false}>{EVENT.free}</Chip>
        </div>
        <div style={reveal(t, 17.36, 24)}>
          <Chip filled={false} color={WHITE}>
            {EVENT.platform}
          </Chip>
        </div>
      </div>

      {/* CTA */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 1396,
          height: 168,
          borderRadius: 36,
          background: YELLOW,
          padding: '20px 36px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 8,
          ...reveal(t, 17.55, 40),
        }}
      >
        <div style={{fontSize: 56, fontWeight: 800, color: BG, lineHeight: 1.05, letterSpacing: -1}}>{EVENT.cta}</div>
        <div
          style={{
            alignSelf: 'flex-start',
            background: BG,
            color: YELLOW,
            fontSize: 36,
            fontWeight: 700,
            padding: '6px 26px',
            borderRadius: 30,
          }}
        >
          {EVENT.ctaLink}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Small scale-pop used on the word "Impact", landing on the speech resume at 16.20 s.
function pop(t: number, t0: number): React.CSSProperties {
  const p = kf(t - t0, [[0, 1], [0.12, 1.22], [0.5, 1]], (n) => n);
  return {transform: `scale(${p})`, transformOrigin: 'left bottom'};
}
