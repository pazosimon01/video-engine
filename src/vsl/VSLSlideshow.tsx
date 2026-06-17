import React from 'react';
import {AbsoluteFill, Audio, Sequence, OffthreadVideo, staticFile, useVideoConfig} from 'remotion';
import {VSLProps} from './vslTypes';
import {VerbatimSlide, HeroSlide, WhoForSlide} from './components/Slides';

// VSL 16:9: fondo negro, cortes duros (sin animación), slides cronometradas a la narración.
// Avatar mode: si viene `avatar`, lo recorta en círculo en la esquina y usa el VO como audio maestro.
export const VSLSlideshow: React.FC<VSLProps> = ({voiceover, slides, avatar}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Audio src={staticFile(voiceover)} />
      {slides.map((s) => {
        const from = Math.round(s.start * fps);
        const dur = Math.max(1, Math.round(s.duration * fps));
        const C = s.type === 'hero' ? HeroSlide : s.type === 'whofor' ? WhoForSlide : VerbatimSlide;
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur} name={`${s.type}:${s.id}`}>
            <C slide={s} />
          </Sequence>
        );
      })}
      {avatar && (
        <div style={{position: 'absolute', right: 60, bottom: 60, width: 320, height: 320, borderRadius: '50%', overflow: 'hidden', border: '4px solid rgba(255,255,255,.85)', boxShadow: '0 20px 60px rgba(0,0,0,.6)'}}>
          <OffthreadVideo src={staticFile(avatar)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
