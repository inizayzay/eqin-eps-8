import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {clamp01, eo, pop} from './timeline';

const NAVY = '#0F1222';
const Y = '#FACC15';
const CY = '#22D3EE';

const FONT_CSS = `
@font-face{font-family:'PoppinsX';font-weight:700;src:url(${staticFile('fonts/Poppins-Bold.ttf')}) format('truetype');}
@font-face{font-family:'PoppinsX';font-weight:500;src:url(${staticFile('fonts/Poppins-Medium.ttf')}) format('truetype');}
@font-face{font-family:'PoppinsX';font-weight:400;src:url(${staticFile('fonts/Poppins-Regular.ttf')}) format('truetype');}
`;

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load("700 40px 'PoppinsX'"),
      document.fonts.load("500 40px 'PoppinsX'"),
      document.fonts.load("400 40px 'PoppinsX'"),
    ]).finally(() => continueRender(h));
  }, [h]);
};

// masuk: fade + naik sedikit
const useIn = (t: number, t0: number, d = 0.6) => {
  const k = clamp01((t - t0) / d);
  return {opacity: eo(k), transform: `translateY(${(1 - eo(k)) * 34}px)`};
};

export const Overlay: React.FC<{t: number}> = ({t}) => {
  useFonts();
  const scrim = eo(clamp01((t - 16.0) / 0.9));
  const font = "'PoppinsX', 'Poppins', sans-serif";
  const impactPop = pop(t, 17.2, 0.55);
  const ctaK = eo(clamp01((t - 18.9) / 0.6));
  const linkPulse = t > 19.8 ? 1 + Math.sin((t - 19.8) * 3.2) * 0.012 : 1;
  return (
    <AbsoluteFill style={{fontFamily: font, color: '#fff'}}>
      <style>{FONT_CSS}</style>
      {/* scrim agar teks kontras tinggi */}
      <div style={{position: 'absolute', inset: 0, opacity: scrim, background: `linear-gradient(180deg, rgba(10,12,24,0.94) 0px, rgba(10,12,24,0.86) 520px, rgba(10,12,24,0) 780px, rgba(10,12,24,0) 1200px, rgba(10,12,24,0.9) 1330px, rgba(10,12,24,0.96) 1920px)`}} />

      {/* logo (aset asli dari poster) */}
      <div style={{position: 'absolute', left: 70, top: 238, ...useIn(t, 16.3)}}>
        <Img src={staticFile('logo-eqin.png')} style={{height: 70, display: 'block', borderRadius: 14}} />
      </div>
      <div style={{position: 'absolute', right: 70, top: 234, textAlign: 'right', ...useIn(t, 16.4)}}>
        <div style={{fontSize: 22, fontWeight: 400, opacity: 0.75, marginBottom: 6}}>Community partner</div>
        <Img src={staticFile('logo-cloudtroops.png')} style={{height: 40, display: 'inline-block', borderRadius: 10}} />
      </div>

      {/* nama event */}
      <div style={{position: 'absolute', left: 70, top: 318, fontWeight: 700, fontSize: 146, lineHeight: 0.98, letterSpacing: -3}}>
        <div style={useIn(t, 16.8)}>From Idea</div>
        <div style={{opacity: clamp01(impactPop * 1.5), transform: `scale(${0.92 + 0.08 * impactPop})`, transformOrigin: 'left center'}}>
          To <span style={{color: Y}}>Impact</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 612, fontSize: 40, fontWeight: 500, color: CY, ...useIn(t, 17.7)}}>
        Part 1: What can AI actually do?
      </div>
      <div style={{position: 'absolute', left: 70, top: 668, fontSize: 29, fontWeight: 400, color: '#E6E9F5', ...useIn(t, 18.0)}}>
        Muhammad Fitrah Hidayat, Founder of Kanezza Technology
      </div>

      {/* info waktu */}
      <div style={{position: 'absolute', left: 70, top: 1236, display: 'flex', gap: 16, ...useIn(t, 18.3)}}>
        {['21 Desember 2026', '20.00 WIB'].map((s) => (
          <div key={s} style={{background: Y, color: NAVY, fontWeight: 700, fontSize: 40, padding: '0 34px', height: 76, borderRadius: 38, display: 'flex', alignItems: 'center'}}>
            {s}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 70, top: 1318, display: 'flex', gap: 22, alignItems: 'center', ...useIn(t, 18.6)}}>
        <div style={{border: `4px solid ${Y}`, color: Y, fontWeight: 700, fontSize: 38, padding: '0 30px', height: 68, borderRadius: 34, display: 'flex', alignItems: 'center'}}>GRATIS!</div>
        <div style={{fontSize: 30, fontWeight: 400, opacity: 0.9}}>diselenggarakan di</div>
        <Img src={staticFile('badge-zoom.png')} style={{height: 60, display: 'block'}} />
      </div>

      {/* CTA */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 1398, height: 184, borderRadius: 38, background: Y, color: NAVY, opacity: ctaK, transform: `translateY(${(1 - ctaK) * 50}px) scale(${linkPulse})`, padding: '0 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8}}>
        <div style={{fontSize: 50, fontWeight: 700, lineHeight: 1.05}}>Daftar Sekarang!</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{background: NAVY, color: Y, fontWeight: 700, fontSize: 35, padding: '0 28px', height: 58, borderRadius: 29, display: 'flex', alignItems: 'center'}}>forms.gle/AWsVgnjok1yNk7iZ8</div>
        </div>
        <div style={{fontSize: 26, fontWeight: 500, opacity: 0.88}}>Konsultasi gratis, voucher diskon VPS 20%</div>
      </div>
    </AbsoluteFill>
  );
};
