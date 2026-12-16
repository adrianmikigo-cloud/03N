import { defineConfig } from 'vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
  build: {
    outDir: resolve(__dirname, '../../gsap-lab-2027'),
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap', 'gsap/ScrollTrigger', 'gsap/Flip', 'gsap/MotionPathPlugin', 'gsap/MorphSVGPlugin', 'gsap/DrawSVGPlugin', 'gsap/SplitText', 'gsap/ScrambleTextPlugin', 'gsap/TextPlugin'],
        },
      },
    },
  },
});
