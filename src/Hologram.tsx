import React, {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {font} from './font';
import {BG, CYAN, PURPLE, YELLOW} from './theme';
import {kf} from './timing';

export type Kind = 'keuangan' | 'desain' | 'coding' | 'lainnya';

const TITLE: Record<Kind, string> = {
  keuangan: 'Keuangan',
  desain: 'Desain',
  coding: 'Coding',
  lainnya: 'Dan Lainnya',
};

const CW = 640;
const CH = 440;

type Ctx = CanvasRenderingContext2D;

const rr = (g: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

const base = (g: Ctx, title: string, family: string) => {
  g.clearRect(0, 0, CW, CH);
  const grad = g.createLinearGradient(0, 0, 0, CH);
  grad.addColorStop(0, 'rgba(8,34,66,0.88)');
  grad.addColorStop(1, 'rgba(14,16,48,0.80)');
  rr(g, 8, 8, CW - 16, CH - 16, 30);
  g.fillStyle = grad;
  g.fill();
  g.save();
  g.shadowColor = CYAN;
  g.shadowBlur = 20;
  g.lineWidth = 4;
  g.strokeStyle = CYAN;
  g.stroke();
  g.restore();
  // scanlines
  g.save();
  rr(g, 8, 8, CW - 16, CH - 16, 30);
  g.clip();
  g.fillStyle = 'rgba(34,211,238,0.06)';
  for (let y = 12; y < CH; y += 7) g.fillRect(0, y, CW, 2);
  g.restore();
  // header
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillStyle = '#FFFFFF';
  g.font = `700 48px ${family}, Arial, sans-serif`;
  g.fillText(title, 40, 62);
  rr(g, CW - 122, 34, 82, 56, 28);
  g.fillStyle = YELLOW;
  g.fill();
  g.fillStyle = BG;
  g.font = `800 30px ${family}, Arial, sans-serif`;
  g.textAlign = 'center';
  g.fillText('AI', CW - 81, 63);
  g.textAlign = 'left';
  g.fillStyle = 'rgba(34,211,238,0.5)';
  g.fillRect(40, 106, CW - 80, 2);
  // yellow corner brackets
  g.strokeStyle = YELLOW;
  g.lineWidth = 5;
  [
    [18, 18, 1, 1],
    [CW - 18, 18, -1, 1],
    [18, CH - 18, 1, -1],
    [CW - 18, CH - 18, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    g.beginPath();
    g.moveTo(x + dx * 26, y);
    g.lineTo(x, y);
    g.lineTo(x, y + dy * 26);
    g.stroke();
  });
};

const drawKeuangan = (g: Ctx) => {
  const x0 = 50;
  const floor = 392;
  const hmax = 235;
  const bw = 62;
  const gap = 28;
  const hs = [0.34, 0.5, 0.42, 0.66, 0.8, 0.97];
  hs.forEach((h, i) => {
    const x = x0 + i * (bw + gap);
    const hh = h * hmax;
    const gr = g.createLinearGradient(0, floor - hh, 0, floor);
    gr.addColorStop(0, i === hs.length - 1 ? YELLOW : CYAN);
    gr.addColorStop(1, 'rgba(34,211,238,0.22)');
    rr(g, x, floor - hh, bw, hh, 8);
    g.fillStyle = gr;
    g.fill();
  });
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(x0 - 8, floor + 4, 5 * (bw + gap) + bw + 16, 3);
  g.strokeStyle = YELLOW;
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.beginPath();
  hs.forEach((h, i) => {
    const x = x0 + i * (bw + gap) + bw / 2;
    const y = floor - h * hmax - 28;
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.stroke();
  hs.forEach((h, i) => {
    g.beginPath();
    g.arc(x0 + i * (bw + gap) + bw / 2, floor - h * hmax - 28, 8, 0, Math.PI * 2);
    g.fillStyle = '#FFFFFF';
    g.fill();
  });
};

const drawDesain = (g: Ctx) => {
  rr(g, 48, 128, 360, 270, 16);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.arc(150, 240, 52, 0, Math.PI * 2);
  g.fillStyle = CYAN;
  g.fill();
  rr(g, 226, 190, 110, 110, 18);
  g.fillStyle = PURPLE;
  g.fill();
  g.beginPath();
  g.moveTo(300, 382);
  g.lineTo(352, 296);
  g.lineTo(396, 382);
  g.closePath();
  g.fillStyle = YELLOW;
  g.fill();
  // selection box + handles around the circle
  g.save();
  g.setLineDash([8, 6]);
  g.strokeStyle = '#FFFFFF';
  g.lineWidth = 2;
  g.strokeRect(88, 178, 124, 124);
  g.restore();
  [[88, 178], [212, 178], [88, 302], [212, 302]].forEach(([x, y]) => {
    g.fillStyle = '#FFFFFF';
    g.fillRect(x - 6, y - 6, 12, 12);
  });
  // swatches
  [YELLOW, CYAN, PURPLE, '#F472B6'].forEach((c, i) => {
    g.beginPath();
    g.arc(494, 166 + i * 70, 26, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 3;
    g.stroke();
  });
  // cursor
  g.beginPath();
  g.moveTo(236, 300);
  g.lineTo(236, 352);
  g.lineTo(250, 340);
  g.lineTo(262, 366);
  g.lineTo(274, 360);
  g.lineTo(262, 334);
  g.lineTo(280, 332);
  g.closePath();
  g.fillStyle = '#FFFFFF';
  g.fill();
  g.strokeStyle = BG;
  g.lineWidth = 2;
  g.stroke();
};

const drawCoding = (g: Ctx, family: string) => {
  rr(g, 48, 128, 544, 270, 16);
  g.fillStyle = 'rgba(4,10,28,0.7)';
  g.fill();
  ['#F87171', '#FACC15', '#4ADE80'].forEach((c, i) => {
    g.beginPath();
    g.arc(76 + i * 26, 152, 7, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
  });
  const lines: [number, number, string][] = [
    [0, 200, CYAN],
    [1, 270, YELLOW],
    [1, 180, '#FFFFFF'],
    [2, 300, PURPLE],
    [2, 220, CYAN],
    [1, 150, YELLOW],
    [0, 120, CYAN],
  ];
  lines.forEach(([indent, len, c], i) => {
    const y = 184 + i * 29;
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(68, y + 3, 16, 9);
    rr(g, 104 + indent * 34, y, len, 16, 8);
    g.fillStyle = c;
    g.globalAlpha = 0.9;
    g.fill();
    g.globalAlpha = 1;
  });
  g.fillStyle = YELLOW;
  g.fillRect(104 + 120 + 14, 184 + 6 * 29, 12, 16);
  g.fillStyle = 'rgba(34,211,238,0.35)';
  g.font = `800 92px ${family}, Arial, sans-serif`;
  g.textAlign = 'right';
  g.textBaseline = 'alphabetic';
  g.fillText('</>', 578, 380);
  g.textAlign = 'left';
};

const drawLainnya = (g: Ctx) => {
  const xs = [48, 236, 424];
  const ys = [130, 268];
  for (let i = 0; i < 6; i++) {
    const x = xs[i % 3];
    const y = ys[Math.floor(i / 3)];
    rr(g, x, y, 168, 118, 18);
    g.fillStyle = 'rgba(34,211,238,0.08)';
    g.fill();
    g.strokeStyle = 'rgba(34,211,238,0.55)';
    g.lineWidth = 2;
    g.stroke();
    const cx = x + 84;
    const cy = y + 59;
    g.strokeStyle = CYAN;
    g.fillStyle = CYAN;
    g.lineWidth = 5;
    g.lineCap = 'round';
    if (i === 0) {
      rr(g, cx - 40, cy - 30, 80, 52, 12);
      g.stroke();
      g.beginPath();
      g.moveTo(cx - 20, cy + 22);
      g.lineTo(cx - 28, cy + 38);
      g.lineTo(cx - 4, cy + 22);
      g.stroke();
      [-18, 0, 18].forEach((dx) => {
        g.beginPath();
        g.arc(cx + dx, cy - 4, 4.5, 0, Math.PI * 2);
        g.fill();
      });
    } else if (i === 1) {
      rr(g, cx - 30, cy - 40, 60, 80, 8);
      g.stroke();
      [-16, 0, 16].forEach((dy) => {
        g.beginPath();
        g.moveTo(cx - 16, cy + dy);
        g.lineTo(cx + 16, cy + dy);
        g.stroke();
      });
    } else if (i === 2) {
      g.beginPath();
      g.arc(cx - 8, cy - 8, 24, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(cx + 10, cy + 10);
      g.lineTo(cx + 32, cy + 32);
      g.stroke();
    } else if (i === 3) {
      rr(g, cx - 46, cy - 32, 92, 64, 12);
      g.stroke();
      g.beginPath();
      g.moveTo(cx - 8, cy - 14);
      g.lineTo(cx + 16, cy);
      g.lineTo(cx - 8, cy + 14);
      g.closePath();
      g.fillStyle = YELLOW;
      g.fill();
    } else if (i === 4) {
      rr(g, cx - 14, cy - 40, 28, 52, 14);
      g.stroke();
      g.beginPath();
      g.arc(cx, cy + 2, 28, 0, Math.PI);
      g.stroke();
      g.beginPath();
      g.moveTo(cx, cy + 30);
      g.lineTo(cx, cy + 44);
      g.stroke();
    } else {
      g.strokeStyle = YELLOW;
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(cx - 26, cy);
      g.lineTo(cx + 26, cy);
      g.moveTo(cx, cy - 26);
      g.lineTo(cx, cy + 26);
      g.stroke();
    }
  }
};

export const drawPanelCanvas = (kind: Kind, family: string): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const g = c.getContext('2d') as Ctx;
  base(g, TITLE[kind], family);
  if (kind === 'keuangan') drawKeuangan(g);
  else if (kind === 'desain') drawDesain(g);
  else if (kind === 'coding') drawCoding(g, family);
  else drawLainnya(g);
  return c;
};

const makeTexture = (kind: Kind, family: string): THREE.CanvasTexture => {
  const c = drawPanelCanvas(kind, family);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

// Panels sit in two columns beside the character, behind its plane, each switching on at a speech onset.
const PW = 0.82;
const PH = (PW * CH) / CW;
const PANELS: {kind: Kind; pos: [number, number, number]; rotY: number; appear: number}[] = [
  {kind: 'keuangan', pos: [-0.82, 1.35, -0.45], rotY: 0.28, appear: 4.33},
  {kind: 'desain', pos: [0.82, 2.0, -0.55], rotY: -0.28, appear: 5.25},
  {kind: 'coding', pos: [-0.82, 2.65, -0.7], rotY: 0.28, appear: 8.12},
  {kind: 'lainnya', pos: [0.82, 3.3, -0.8], rotY: -0.28, appear: 9.56},
];

const KINDS: Kind[] = ['keuangan', 'desain', 'coding', 'lainnya'];

export const Holograms: React.FC<{t: number}> = ({t}) => {
  const [textures, setTextures] = useState<Record<Kind, THREE.CanvasTexture> | null>(null);
  const [handle] = useState(() => delayRender('hologram textures'));

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const out = {} as Record<Kind, THREE.CanvasTexture>;
      KINDS.forEach((k) => {
        out[k] = makeTexture(k, font.fontFamily);
      });
      setTextures(out);
      continueRender(handle);
    };
    font.waitUntilDone().then(finish).catch(finish);
  }, [handle]);

  if (!textures) return null;

  return (
    <>
      {PANELS.map((p, i) => {
        const on = kf(t - p.appear, [[0, 0], [0.5, 1]], (n) => 1 - Math.pow(1 - n, 3));
        const exit = kf(t, [[11.28, 1], [11.9, 0]], (n) => n);
        const vis = on * exit;
        if (vis <= 0.002) return null;
        const sy = kf(t - p.appear, [[0, 0.02], [0.18, 0.02], [0.55, 1]], (n) => 1 - Math.pow(1 - n, 3));
        const sx = kf(t - p.appear, [[0, 0.6], [0.4, 1]]);
        const grow = 1 + 0.18 * (1 - exit);
        const flicker = 0.93 + 0.07 * Math.sin(t * 31 + i * 2.1);
        const bob = 0.04 * Math.sin(t * 1.4 + i * 1.3);
        const scan = ((t * 0.55 + i * 0.31) % 1) - 0.5;
        return (
          <group
            key={p.kind}
            position={[p.pos[0], p.pos[1] + bob + (1 - on) * -0.12, p.pos[2]]}
            rotation={[0, p.rotY + 0.05 * Math.sin(t * 0.9 + i), 0]}
            scale={[sx * grow, sy * grow, 1]}
          >
            <mesh position={[0, 0, -0.01]} scale={1.1}>
              <planeGeometry args={[PW, PH]} />
              <meshBasicMaterial color={CYAN} transparent opacity={0.12 * vis} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh>
              <planeGeometry args={[PW, PH]} />
              <meshBasicMaterial
                map={textures[p.kind]}
                transparent
                opacity={vis * flicker}
                side={THREE.DoubleSide}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, scan * PH, 0.005]}>
              <planeGeometry args={[PW * 0.94, 0.012]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.18 * vis} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};
