import React from 'react';
import {BRAND} from '../../lib/brand';
import {Slide} from '../vslTypes';

// Resalta **negrita** y colorea montos en dólares de verde.
const renderRich = (text: string): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  // separa por **bold**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  let k = 0;
  for (const part of parts) {
    const bold = /^\*\*[^*]+\*\*$/.test(part);
    const clean = bold ? part.slice(2, -2) : part;
    // colorea $montos en verde dentro de cada trozo
    const money = clean.split(/(\$[\d.,]+(?:\s?(?:mil|millones|k|M))?)/g);
    money.forEach((m) => {
      if (!m) return;
      const isMoney = /^\$[\d.,]/.test(m);
      out.push(
        <span key={k++} style={{
          fontWeight: bold || isMoney ? 800 : 500,
          color: isMoney ? BRAND.colors.green : '#fff',
        }}>{m}</span>
      );
    });
  }
  return out;
};

const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{
    position: 'absolute', inset: 0, background: '#000', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: BRAND.fonts.inter, padding: '120px 160px',
  }}>
    {/* safe-area de esquina reservada */}
    {children}
  </div>
);

export const VerbatimSlide: React.FC<{slide: Slide}> = ({slide}) => (
  <Frame>
    <div style={{fontSize: 72, fontWeight: 500, lineHeight: 1.32, maxWidth: 1500, textAlign: 'left'}}>
      {renderRich(slide.text ?? '')}
    </div>
  </Frame>
);

export const HeroSlide: React.FC<{slide: Slide}> = ({slide}) => (
  <Frame>
    <div style={{textAlign: 'center', maxWidth: 1500}}>
      {slide.callout && (
        <div style={{
          display: 'inline-block', color: BRAND.colors.blue, border: `2px solid ${BRAND.colors.blue}`,
          borderRadius: 999, padding: '12px 34px', fontSize: 38, fontWeight: 700, letterSpacing: 2,
          textTransform: 'uppercase', marginBottom: 48,
        }}>{slide.callout}</div>
      )}
      <div style={{fontSize: 110, fontWeight: 800, lineHeight: 1.1}}>{renderRich(slide.headline ?? '')}</div>
      {slide.subhead && <div style={{fontSize: 54, fontWeight: 500, color: BRAND.colors.dim, marginTop: 40}}>{slide.subhead}</div>}
    </div>
  </Frame>
);

export const WhoForSlide: React.FC<{slide: Slide}> = ({slide}) => (
  <Frame>
    <div style={{display: 'flex', gap: 100, width: '100%', justifyContent: 'center'}}>
      {[{title: 'PARA QUIÉN ES', list: slide.forList ?? [], c: BRAND.colors.green, mark: '✓'},
        {title: 'NO ES PARA', list: slide.notForList ?? [], c: BRAND.colors.red, mark: '✕'}].map((col) => (
        <div key={col.title} style={{flex: 1, maxWidth: 760}}>
          <div style={{fontSize: 46, fontWeight: 800, color: col.c, letterSpacing: 1, marginBottom: 36, textTransform: 'uppercase'}}>{col.title}</div>
          {col.list.map((li, i) => (
            <div key={i} style={{display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 28, fontSize: 52, fontWeight: 500, lineHeight: 1.25}}>
              <span style={{color: col.c, fontWeight: 800}}>{col.mark}</span><span>{li}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  </Frame>
);
