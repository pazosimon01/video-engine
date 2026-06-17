import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {BRollProps} from './brollTypes';
import {BRollItemRenderer} from './BRollItemRenderer';

// Composición principal. Dos modos:
//  - brollsOnly=false -> hablante + todos los B-rolls + SFX  (MainVideo)
//  - brollsOnly=true  -> SOLO los gráficos sobre negro a su timecode real (BRolls, para handoff)
// Los kind 'fullscreen'/'phone'/'testimonial' tapan al hablante; el resto son overlays.
const COVERS = new Set(['fullscreen', 'phone', 'testimonial']);

export const BRollVideo: React.FC<BRollProps> = ({speaker, items, brollsOnly}) => {
  const covers = items.filter((i) => COVERS.has(i.kind));
  const overlays = items.filter((i) => !COVERS.has(i.kind));
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {/* Hablante (oculto en modo brolls-only) */}
      {!brollsOnly && speaker && (
        <OffthreadVideo src={staticFile(speaker)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      )}
      {/* Covers (full-screen / phone / testimonial) */}
      {items.map((item, i) => COVERS.has(item.kind)
        ? <BRollItemRenderer key={item.id} item={item} index={i} /> : null)}
      {/* Overlays encima */}
      {items.map((item, i) => !COVERS.has(item.kind)
        ? <BRollItemRenderer key={item.id} item={item} index={i} /> : null)}
    </AbsoluteFill>
  );
};
