import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate, Img, staticFile} from 'remotion';
import {BRAND} from '../../lib/brand';
import {BRollItem} from '../brollTypes';

// B-roll de testimonio reutilizable: captura de miembro con movimiento + texto resaltado.
// Componente prop-driven -> batch-render de varios testimonios desde el mismo componente.
export const Testimonial: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 18, stiffness: 120}});
  const drift = interpolate(frame, [0, fps * 4], [0, -40], {extrapolateRight: 'clamp'}); // movimiento lento
  const hl = interpolate(frame, [12, 30], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, padding: 60}}>
      {item.src && (
        <Img src={staticFile(item.src)} style={{
          width: '86%', borderRadius: 28, transform: `translateY(${drift}px) scale(${0.94 + s * 0.06})`,
          opacity: s, boxShadow: '0 30px 90px rgba(0,0,0,.6)', border: '2px solid rgba(255,255,255,.1)',
        }} />
      )}
      {item.text && (
        <div style={{position: 'relative', opacity: s}}>
          <span style={{
            fontFamily: BRAND.fonts.condensed, fontWeight: 800, fontSize: 80, color: '#fff',
            textTransform: 'uppercase', lineHeight: 1.05, textAlign: 'center', display: 'inline-block',
            background: `linear-gradient(transparent 60%, ${BRAND.colors.green}99 60%)`,
            backgroundSize: `${hl * 100}% 100%`, backgroundRepeat: 'no-repeat',
          }}>{item.text}</span>
        </div>
      )}
    </div>
  );
};
