import React from 'react';
import {Composition} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadDM} from '@remotion/google-fonts/DMSans';
import {loadFont as loadBarlow} from '@remotion/google-fonts/BarlowCondensed';
import {BRAND} from './lib/brand';
import {BRollVideo} from './broll/BRollVideo';
import {brollProps, BRollProps} from './broll/brollTypes';
import {VSLSlideshow} from './vsl/VSLSlideshow';
import {vslProps, VSLProps} from './vsl/vslTypes';

loadInter(); loadDM(); loadBarlow();

const emptyBroll: BRollProps = {speaker: '', fps: BRAND.fps, durationInFrames: 600, items: [], brollsOnly: false};
const emptyVsl: VSLProps = {voiceover: '', slides: [], fps: BRAND.vslFps, durationInFrames: 600};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Composite completo: hablante + B-rolls + SFX */}
      <Composition
        id="BRollVideo"
        component={BRollVideo}
        schema={brollProps}
        defaultProps={emptyBroll}
        width={BRAND.short.width}
        height={BRAND.short.height}
        fps={BRAND.fps}
        durationInFrames={600}
        calculateMetadata={({props}: {props: BRollProps}) => ({
          durationInFrames: props.durationInFrames || 600,
          fps: props.fps || BRAND.fps,
        })}
      />
      {/* Solo B-rolls sobre negro (handoff) — mismo componente, brollsOnly forzado */}
      <Composition
        id="BRollsOnly"
        component={BRollVideo}
        schema={brollProps}
        defaultProps={{...emptyBroll, brollsOnly: true}}
        width={BRAND.short.width}
        height={BRAND.short.height}
        fps={BRAND.fps}
        durationInFrames={600}
        calculateMetadata={({props}: {props: BRollProps}) => ({
          durationInFrames: props.durationInFrames || 600,
          fps: props.fps || BRAND.fps,
          props: {...props, brollsOnly: true},
        })}
      />
      {/* VSL slideshow 16:9 */}
      <Composition
        id="VSLSlideshow"
        component={VSLSlideshow}
        schema={vslProps}
        defaultProps={emptyVsl}
        width={BRAND.vsl.width}
        height={BRAND.vsl.height}
        fps={BRAND.vslFps}
        durationInFrames={600}
        calculateMetadata={({props}: {props: VSLProps}) => ({
          durationInFrames: props.durationInFrames || 600,
          fps: props.fps || BRAND.vslFps,
        })}
      />
    </>
  );
};
