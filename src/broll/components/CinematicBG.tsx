import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {BRAND} from '../../lib/brand';

// Fondo cinematográfico oscuro: grid + glow orbs animados + Ken Burns lento.
export const CinematicBG: React.FC<{seed?: number}> = ({seed = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const zoom = interpolate(frame, [0, 240], [1, 1.08], {extrapolateRight: 'clamp'}); // Ken Burns

  const orb = (x: number, y: number, c: string, phase: number, r: number) => {
    const fx = x + Math.sin(t * 0.5 + phase) * 4;
    const fy = y + Math.cos(t * 0.4 + phase) * 4;
    return (
      <div style={{
        position: 'absolute', left: `${fx}%`, top: `${fy}%`, width: r, height: r,
        borderRadius: '50%', transform: 'translate(-50%,-50%)',
        background: `radial-gradient(circle, ${c}55 0%, ${c}00 70%)`,
        filter: 'blur(20px)',
      }} />
    );
  };

  return (
    <div style={{position: 'absolute', inset: 0, background: BRAND.colors.bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`}}>
        {/* grid */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.18,
          backgroundImage:
            `linear-gradient(${BRAND.colors.blue}33 1px, transparent 1px),` +
            `linear-gradient(90deg, ${BRAND.colors.blue}33 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          maskImage: 'radial-gradient(circle at 50% 40%, #000 30%, transparent 80%)',
        }} />
        {orb(28 + seed * 7, 30, BRAND.colors.blue, 0, 520)}
        {orb(72, 68 + seed * 5, BRAND.colors.green, 2, 460)}
        {orb(50, 50, BRAND.colors.blue, 4, 380)}
        {/* viñeta */}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, transparent 45%, #000 110%)'}} />
      </div>
    </div>
  );
};
