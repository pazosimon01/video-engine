import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate, Img, OffthreadVideo, staticFile} from 'remotion';
import {BRAND} from '../../lib/brand';
import {CinematicBG} from './CinematicBG';
import {BRollItem} from '../brollTypes';

// Full-screen: fondo cinematográfico (grid + orbs + Ken Burns) que reemplaza al hablante.
// Si trae src (img/video) lo muestra a pantalla completa con leve Ken Burns; si no, fondo + texto.
export const FullScreenBRoll: React.FC<{item: BRollItem; seed?: number}> = ({item, seed = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 200}});
  const kb = interpolate(frame, [0, fps * 5], [1.16, 1.0], {extrapolateRight: 'clamp'}); // punch-in -> ken burns
  const isVideo = /\.(mp4|mov|webm)$/i.test(item.src ?? '');
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity: s}}>
      <CinematicBG seed={seed} />
      {item.src && (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${kb})`}}>
          {isVideo
            ? <OffthreadVideo src={staticFile(item.src)} style={{width: "100%", height: "100%", objectFit: "cover"}} muted />
            : <Img src={staticFile(item.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 55%, rgba(0,0,0,.6))'}} />
        </div>
      )}
      {item.text && (
        <div style={{position: 'absolute', bottom: '14%', left: 0, right: 0, textAlign: 'center', padding: '0 60px'}}>
          <div style={{fontFamily: BRAND.fonts.condensed, fontWeight: 800, fontSize: 96, color: '#fff', textTransform: 'uppercase', lineHeight: 1.02, textShadow: '0 6px 24px rgba(0,0,0,.8)'}}>{item.text}</div>
          {item.sub && <div style={{fontFamily: BRAND.fonts.sans, fontWeight: 600, fontSize: 48, color: BRAND.colors.dim, marginTop: 12}}>{item.sub}</div>}
        </div>
      )}
    </div>
  );
};
