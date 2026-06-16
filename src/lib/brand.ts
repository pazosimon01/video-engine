// Convenciones de marca (SBI / CloutProfit)
export const BRAND = {
  colors: {
    blue: '#2F6BFF',     // math / system
    green: '#1FD17B',    // money / guarantee
    red: '#FF4D4D',      // pain / strikethrough
    bg: '#05070D',       // cinematic dark background
    white: '#FFFFFF',
    dim: '#9AA3B2',
    gold: '#C9A24B',
  },
  // Fuentes embebidas vía @remotion/google-fonts (equivalentes a Barlow Condensed / DM Sans / Inter)
  fonts: {
    condensed: 'Barlow Condensed', // emphasis / slam words
    sans: 'DM Sans',               // body
    inter: 'Inter',                // captions / VSL
  },
  fps: 60,                          // B-roll system corre a 60fps (word_seconds * 60)
  vslFps: 30,
  short: { width: 1080, height: 1920 },
  vsl: { width: 1920, height: 1080 },
} as const;
