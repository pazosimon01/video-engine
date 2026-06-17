import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, OffthreadVideo, Img, staticFile} from 'remotion';
import {BRollItem} from '../brollTypes';

// Mockup de teléfono que muestra un screen-recording dentro de un marco estilizado.
export const PhoneMockup: React.FC<{item: BRollItem}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 16, stiffness: 140}});
  const isVideo = /\.(mp4|mov|webm)$/i.test(item.src ?? '');
  const screen = item.src ? staticFile(item.src) : '';
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{
        width: 560, height: 1180, borderRadius: 72, background: '#0a0d14', padding: 18,
        border: '6px solid #1c2230', boxShadow: '0 40px 120px rgba(0,0,0,.6)',
        transform: `translateY(${(1 - s) * 120}px) scale(${0.9 + s * 0.1})`, opacity: s,
      }}>
        <div style={{width: '100%', height: '100%', borderRadius: 56, overflow: 'hidden', background: '#000', position: 'relative'}}>
          {item.src && isVideo && <OffthreadVideo src={screen} style={{width: "100%", height: "100%", objectFit: "cover"}} />}
          {item.src && !isVideo && <Img src={screen} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
          {/* notch */}
          <div style={{position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)', width: 150, height: 30, background: '#000', borderRadius: 999}} />
        </div>
      </div>
    </div>
  );
};
