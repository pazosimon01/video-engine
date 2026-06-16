import React from 'react';
import {Sequence, Audio, staticFile, useVideoConfig} from 'remotion';
import {BRollItem} from './brollTypes';
import {padFrames} from '../lib/timing';
import {FullScreenBRoll} from './components/FullScreenBRoll';
import {PhoneMockup} from './components/PhoneMockup';
import {Testimonial} from './components/Testimonial';
import {Caption, Slam, Strike, Counter, Badge, Pill} from './components/Elements';

const SFX_FILE: Record<string, string> = {
  whoosh: 'sfx/whoosh.mp3', bass: 'sfx/bass.mp3', tick: 'sfx/tick.mp3', lock: 'sfx/lock.mp3',
};

export const BRollItemRenderer: React.FC<{item: BRollItem; index: number}> = ({item, index}) => {
  const {fps} = useVideoConfig();
  const pad = padFrames(fps); // edge-padding para que nunca se sienta clipado
  const from = Math.max(0, Math.round(item.start * fps) - pad);
  const durationInFrames = Math.round(item.duration * fps) + pad * 2;

  const body = (() => {
    switch (item.kind) {
      case 'fullscreen': return <FullScreenBRoll item={item} seed={index} />;
      case 'phone': return <PhoneMockup item={item} />;
      case 'testimonial': return <Testimonial item={item} />;
      case 'slam': return <Slam item={item} />;
      case 'strike': return <Strike item={item} />;
      case 'counter': return <Counter item={item} />;
      case 'badge': return <Badge item={item} />;
      case 'pill': return <Pill item={item} />;
      case 'caption':
      case 'overlay':
      default: return <Caption item={item} />;
    }
  })();

  const sfx = item.sfx && item.sfx !== 'none' ? SFX_FILE[item.sfx] : null;

  return (
    <Sequence from={from} durationInFrames={durationInFrames} name={`${item.kind}:${item.text ?? item.id}`}>
      {body}
      {/* SFX disparado en el frame EXACTO del inicio de la animación */}
      {sfx && <Audio src={staticFile(sfx)} volume={0.7} />}
    </Sequence>
  );
};
