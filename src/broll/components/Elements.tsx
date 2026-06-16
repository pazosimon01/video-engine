import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {BRAND} from '../../lib/brand';
import {BRollItem} from '../brollTypes';

const posStyle = (p?: string): React.CSSProperties => {
  switch (p) {
    case 'top': return {top: '12%', left: 0, right: 0};
    case 'center': return {top: '42%', left: 0, right: 0};
    case 'lower-third': return {top: '70%', left: 0, right: 0};
    default: return {bottom: '16%', left: 0, right: 0}; // bottom (nunca sobre la cara)
  }
};

// Caption palabra-por-palabra que aparece en beat (pop-in)
export const Caption: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 200}});
  return (
    <div style={{position: 'absolute', ...posStyle(item.position), textAlign: 'center', transform: `scale(${0.8 + s * 0.2})`, opacity: s}}>
      <span style={{
        fontFamily: BRAND.fonts.inter, fontWeight: 800, fontSize: 72, color: BRAND.colors.white,
        letterSpacing: -1, textShadow: '0 0 18px rgba(0,0,0,.9), 0 6px 16px rgba(0,0,0,.8)',
        padding: '0 40px',
      }}>{item.text}</span>
    </div>
  );
};

// Palabra de énfasis con slam-in (entra grande y se asienta)
export const Slam: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 11, stiffness: 260, mass: 0.7}});
  const scale = interpolate(s, [0, 1], [2.4, 1]);
  const rot = interpolate(s, [0, 1], [-6, 0]);
  return (
    <div style={{position: 'absolute', ...posStyle(item.position ?? 'center'), textAlign: 'center'}}>
      <span style={{
        display: 'inline-block', transform: `scale(${scale}) rotate(${rot}deg)`,
        fontFamily: BRAND.fonts.condensed, fontWeight: 800, fontStyle: 'italic',
        fontSize: 150, color: BRAND.colors.green, textTransform: 'uppercase', lineHeight: 1,
        textShadow: `0 0 30px ${BRAND.colors.green}66, 0 8px 0 rgba(0,0,0,.35)`,
        WebkitTextStroke: '3px rgba(0,0,0,.4)',
      }}>{item.text}</span>
    </div>
  );
};

// Tarjeta con tachado (precio/objeción)
export const Strike: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 16, stiffness: 180}});
  const line = interpolate(frame, [10, 28], [0, 100], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', ...posStyle(item.position ?? 'center'), display: 'flex', justifyContent: 'center', opacity: s}}>
      <div style={{
        position: 'relative', background: '#11151F', border: `2px solid ${BRAND.colors.red}`, borderRadius: 24,
        padding: '26px 46px', transform: `scale(${0.85 + s * 0.15})`, boxShadow: '0 12px 40px rgba(0,0,0,.5)',
      }}>
        <span style={{fontFamily: BRAND.fonts.sans, fontWeight: 800, fontSize: 70, color: BRAND.colors.dim}}>{item.text}</span>
        <div style={{position: 'absolute', top: '50%', left: '6%', height: 7, width: `${line * 0.88}%`, background: BRAND.colors.red, transform: 'translateY(-50%) rotate(-6deg)', borderRadius: 4}} />
        {item.sub && <div style={{marginTop: 8, fontFamily: BRAND.fonts.sans, fontWeight: 800, fontSize: 56, color: BRAND.colors.green}}>{item.sub}</div>}
      </div>
    </div>
  );
};

// Counter que cuenta hasta un valor
export const Counter: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = (item.duration ?? 1) * fps;
  const p = interpolate(frame, [0, dur * 0.7], [0, 1], {extrapolateRight: 'clamp'});
  const from = item.from ?? 0; const to = item.to ?? 0;
  const val = Math.round(from + (to - from) * p);
  const s = spring({frame, fps, config: {damping: 14}});
  return (
    <div style={{position: 'absolute', ...posStyle(item.position ?? 'center'), textAlign: 'center', opacity: s}}>
      <span style={{fontFamily: BRAND.fonts.condensed, fontWeight: 800, fontSize: 170, color: BRAND.colors.green, lineHeight: 1, textShadow: `0 0 30px ${BRAND.colors.green}55`}}>
        {item.prefix ?? ''}{val.toLocaleString()}{item.suffix ?? ''}
      </span>
      {item.text && <div style={{fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 50, color: BRAND.colors.white, marginTop: 4}}>{item.text}</div>}
    </div>
  );
};

// Badge / sello
export const Badge: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 9, stiffness: 220}});
  return (
    <div style={{position: 'absolute', ...posStyle(item.position ?? 'top'), display: 'flex', justifyContent: 'center'}}>
      <div style={{
        transform: `scale(${s})`, background: BRAND.colors.blue, borderRadius: 999, padding: '18px 40px',
        fontFamily: BRAND.fonts.condensed, fontWeight: 800, fontSize: 56, color: '#fff', textTransform: 'uppercase',
        border: '3px solid rgba(255,255,255,.85)', boxShadow: `0 0 30px ${BRAND.colors.blue}66`,
      }}>{item.text}</div>
    </div>
  );
};

// Icon pill
export const Pill: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 13}});
  return (
    <div style={{position: 'absolute', ...posStyle(item.position ?? 'lower-third'), display: 'flex', justifyContent: 'center', opacity: s}}>
      <div style={{
        transform: `translateY(${(1 - s) * 30}px)`, display: 'flex', alignItems: 'center', gap: 16,
        background: 'rgba(20,26,38,.92)', border: `2px solid ${BRAND.colors.green}`, borderRadius: 999, padding: '16px 34px',
        fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 50, color: '#fff',
      }}>
        <span style={{fontSize: 56}}>{item.src ?? '✅'}</span>{item.text}
      </div>
    </div>
  );
};
