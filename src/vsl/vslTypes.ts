import {z} from 'zod';

export const slide = z.object({
  id: z.string(),
  type: z.enum(['verbatim', 'hero', 'whofor']),
  start: z.number(),                 // segundos (alineado a la narración)
  duration: z.number(),
  text: z.string().optional(),       // cuerpo verbatim (con **negrita** y $verde auto)
  callout: z.string().optional(),    // hero
  headline: z.string().optional(),   // hero
  subhead: z.string().optional(),    // hero
  forList: z.array(z.string()).optional(),    // whofor
  notForList: z.array(z.string()).optional(),
});
export type Slide = z.infer<typeof slide>;

export const vslProps = z.object({
  voiceover: z.string(),             // pista maestra
  slides: z.array(slide),
  fps: z.number().default(30),
  durationInFrames: z.number(),
  avatar: z.string().optional(),     // clip talking-head para círculo en esquina (avatar mode)
});
export type VSLProps = z.infer<typeof vslProps>;
