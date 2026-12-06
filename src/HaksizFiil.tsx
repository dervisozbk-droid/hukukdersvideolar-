import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// ---- Tema ----
const C = {bg: '#0f172a', panel: '#1e293b', altin: '#f5b941', beyaz: '#f8fafc', gri: '#94a3b8', kirmizi: '#f87171', yesil: '#4ade80'};
const FONT = 'DejaVu Sans, Liberation Sans, sans-serif';
const SERIF = 'DejaVu Serif, Georgia, serif';

// ---- Yardımcılar ----
const useGiris = (gecikme = 0) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - gecikme, fps, config: {damping: 14}});
};

const Belir: React.FC<{gecikme?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({gecikme = 0, children, style}) => {
  const s = useGiris(gecikme);
  return <div style={{opacity: s, transform: `translateY(${(1 - s) * 40}px)`, ...style}}>{children}</div>;
};

const Sahne: React.FC<{children: React.ReactNode; sure: number}> = ({children, sure}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 12, sure - 12, sure], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: C.bg, fontFamily: FONT, color: C.beyaz, opacity: op, padding: 100}}>{children}</AbsoluteFill>;
};

const Etiket: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{color: C.altin, fontSize: 34, letterSpacing: 6, fontWeight: 700, marginBottom: 30}}>{children}</div>
);

// ---- 1. Başlık ----
const Baslik: React.FC = () => {
  const f = useCurrentFrame();
  const cizgi = interpolate(f, [15, 45], [0, 600], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'});
  return (
    <Sahne sure={120}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Belir><div style={{fontSize: 40, color: C.gri, letterSpacing: 8}}>BORÇLAR HUKUKU</div></Belir>
        <Belir gecikme={8}><div style={{fontSize: 150, fontFamily: SERIF, fontWeight: 700}}>Haksız Fiil</div></Belir>
        <div style={{width: cizgi, height: 6, background: C.altin, borderRadius: 3, margin: '20px 0'}} />
        <Belir gecikme={25}><div style={{fontSize: 48, color: C.altin}}>TBK m. 49</div></Belir>
      </AbsoluteFill>
    </Sahne>
  );
};

// ---- 2. Olay ----
const Kisi: React.FC<{ad: string; rol: string; renk: string; x: number}> = ({ad, rol, renk, x}) => (
  <div style={{position: 'absolute', left: x, top: 230, textAlign: 'center', width: 420}}>
    <div style={{width: 160, height: 160, borderRadius: '50%', background: renk, margin: '0 auto', display: 'flex',
      alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 700, color: C.bg}}>{ad[0]}</div>
    <div style={{fontSize: 44, marginTop: 20, fontWeight: 700}}>{ad}</div>
    <div style={{fontSize: 30, color: C.gri}}>{rol}</div>
  </div>
);

const Olay: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const carp = spring({frame: f - 60, fps, config: {damping: 8, mass: 0.6}});
  const ahmetX = interpolate(carp, [0, 1], [100, 720]);
  const sarsinti = f > 75 && f < 95 ? Math.sin(f * 2.5) * 12 : 0;
  const flas = interpolate(f, [72, 76, 90], [0, 0.7, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const adimlar = ['Ahmet kırmızı ışıkta hızla geçer', 'Yaya geçidindeki Elif’e çarpar', 'Elif’in tedavi gideri: 50.000 TL'];
  return (
    <Sahne sure={330}>
      <Etiket>OLAY</Etiket>
      <div style={{transform: `translateX(${sarsinti}px)`}}>
        <Kisi ad="Ahmet" rol="Sürücü (zarar veren)" renk={C.kirmizi} x={ahmetX} />
        <Kisi ad="Elif" rol="Yaya (zarar gören)" renk={C.yesil} x={1150} />
      </div>
      <AbsoluteFill style={{background: C.beyaz, opacity: flas}} />
      <div style={{position: 'absolute', left: 100, right: 100, bottom: 90, display: 'flex', gap: 30}}>
        {adimlar.map((a, i) => (
          <Belir key={a} gecikme={30 + i * 70} style={{flex: 1}}>
            <div style={{background: C.panel, borderLeft: `8px solid ${C.altin}`, padding: '28px 30px', fontSize: 34, borderRadius: 12}}>
              <span style={{color: C.altin, fontWeight: 700}}>{i + 1}. </span>{a}
            </div>
          </Belir>
        ))}
      </div>
    </Sahne>
  );
};

// ---- 3. Kanun maddesi ----
const MADDE = 'Kusurlu ve hukuka aykırı bir fiille başkasına zarar veren, bu zararı gidermekle yükümlüdür.';
const VURGU = ['Kusurlu', 'hukuka aykırı', 'fiille', 'zarar veren'];

const Madde: React.FC = () => {
  const f = useCurrentFrame();
  const harf = Math.floor(interpolate(f, [15, 135], [0, MADDE.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const yazilan = MADDE.slice(0, harf);
  // vurgulu parçaları sırayla işaretle
  const parcalar: React.ReactNode[] = [];
  let kalan = yazilan, k = 0;
  while (kalan.length) {
    let enYakin = -1, kelime = '';
    VURGU.forEach((v) => { const i = kalan.indexOf(v); if (i >= 0 && (enYakin < 0 || i < enYakin)) { enYakin = i; kelime = v; } });
    if (enYakin < 0) { parcalar.push(kalan); break; }
    parcalar.push(kalan.slice(0, enYakin));
    const sira = VURGU.indexOf(kelime);
    const aktif = interpolate(f, [160 + sira * 20, 175 + sira * 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    parcalar.push(<span key={k++} style={{color: aktif > 0.5 ? C.bg : C.beyaz,
      background: `linear-gradient(90deg, ${C.altin} ${aktif * 100}%, transparent ${aktif * 100}%)`, padding: '0 6px', borderRadius: 6}}>{kelime}</span>);
    kalan = kalan.slice(enYakin + kelime.length);
  }
  return (
    <Sahne sure={300}>
      <Etiket>KANUN NE DİYOR?</Etiket>
      <div style={{fontSize: 36, color: C.gri, marginBottom: 40}}>6098 sayılı Türk Borçlar Kanunu, m. 49/1</div>
      <div style={{fontFamily: SERIF, fontSize: 72, lineHeight: 1.6, borderLeft: `10px solid ${C.altin}`, paddingLeft: 50}}>
        “{parcalar}{harf < MADDE.length && <span style={{opacity: f % 20 < 10 ? 1 : 0}}>|</span>}{harf === MADDE.length && '”'}
      </div>
    </Sahne>
  );
};

// ---- 4. Unsurlar ----
const UNSURLAR = [
  ['Fiil', 'Kırmızı ışıkta geçip çarpmak'],
  ['Hukuka aykırılık', 'Trafik kuralları ihlal edildi'],
  ['Zarar', '50.000 TL tedavi gideri'],
  ['İlliyet bağı', 'Zarar, çarpmanın sonucu'],
  ['Kusur', 'Dikkatsiz ve hızlı sürüş'],
];

const Unsurlar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Sahne sure={420}>
      <Etiket>5 UNSUR · OLAYA UYGULAMA</Etiket>
      <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
        {UNSURLAR.map(([ad, aciklama], i) => {
          const g = 20 + i * 65;
          const tik = interpolate(f, [g + 30, g + 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <Belir key={ad} gecikme={g}>
              <div style={{display: 'flex', alignItems: 'center', background: C.panel, borderRadius: 16, padding: '24px 40px', gap: 40}}>
                <div style={{fontSize: 44, fontWeight: 700, color: C.altin, width: 70}}>{i + 1}</div>
                <div style={{fontSize: 48, fontWeight: 700, width: 520}}>{ad}</div>
                <div style={{fontSize: 38, color: C.gri, flex: 1}}>{aciklama}</div>
                <div style={{width: 76, height: 76, borderRadius: '50%', background: C.yesil, color: C.bg, fontSize: 52, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tik})`}}>✓</div>
              </div>
            </Belir>
          );
        })}
      </div>
    </Sahne>
  );
};

// ---- 5. Sonuç ----
const Sonuc: React.FC = () => {
  const s = useGiris(10);
  return (
    <Sahne sure={240}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 140}}>
        <Etiket>SONUÇ</Etiket>
        <div style={{fontFamily: SERIF, fontSize: 76, lineHeight: 1.4, transform: `scale(${0.85 + s * 0.15})`, opacity: s}}>
          Beş unsur birlikte var → <span style={{color: C.altin}}>Ahmet</span>, Elif’in zararını <span style={{color: C.altin}}>gidermekle yükümlüdür.</span>
        </div>
        <Belir gecikme={60}>
          <div style={{marginTop: 70, border: `3px solid ${C.altin}`, borderRadius: 20, padding: '30px 50px', fontSize: 40}}>
            Unsurlardan biri eksikse → <b style={{color: C.kirmizi}}>tazminat sorumluluğu doğmaz</b>
          </div>
        </Belir>
      </AbsoluteFill>
    </Sahne>
  );
};

// ---- Akış ----
const SAHNELER: [React.FC, number][] = [[Baslik, 120], [Olay, 330], [Madde, 300], [Unsurlar, 420], [Sonuc, 240]];
export const TOPLAM_SURE = SAHNELER.reduce((t, [, s]) => t + s, 0);

export const HaksizFiil: React.FC = () => {
  let bas = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SAHNELER.map(([S, sure], i) => {
        const el = <Sequence key={i} from={bas} durationInFrames={sure}><S /></Sequence>;
        bas += sure;
        return el;
      })}
    </AbsoluteFill>
  );
};
