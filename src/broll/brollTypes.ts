import {z} from 'zod';

// Un B-roll = un elemento gráfico sincronizado a una palabra.
export const brollItem = z.object({
  id: z.string(),
  kind: z.enum([
    'fullscreen',     // fondo cinematográfico que reemplaza al hablante
    'overlay',        // gráfico transparente encima (sin tapar la cara)
    'caption',        // palabra por palabra que aparece en beat
    'slam',           // palabra de énfasis con slam-in
    'strike',         // tarjeta con tachado
    'counter',        // número que cuenta
    'badge',          // sello
    'pill',           // píldora con ícono
    'phone',          // mockup de teléfono con screen-recording
    'testimonial',    // captura de miembro con highlight
  ]),
  start: z.number(),                  // segundos (word_seconds)
  duration: z.number(),               // segundos
  text: z.string().optional(),
  sub: z.string().optional(),
  src: z.string().optional(),         // imagen/video/screen-recording
  to: z.number().optional(),          // counter: valor final
  from: z.number().optional(),        // counter: valor inicial
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  position: z.enum(['top', 'bottom', 'center', 'lower-third']).optional(),
  sfx: z.enum(['whoosh', 'bass', 'tick', 'lock', 'none']).optional(),
});
export type BRollItem = z.infer<typeof brollItem>;

export const brollProps = z.object({
  speaker: z.string(),                // ruta al clip talking-head
  fps: z.number().default(60),
  durationInFrames: z.number(),
  items: z.array(brollItem),
  brollsOnly: z.boolean().default(false), // true = renderiza solo gráficos sobre negro
});
export type BRollProps = z.infer<typeof brollProps>;
