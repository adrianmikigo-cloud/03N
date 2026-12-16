import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: '../../gsap-lab-vol2',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: [
            'gsap',
            'gsap/Draggable',
            'gsap/InertiaPlugin',
            'gsap/Observer',
            'gsap/CustomEase',
            'gsap/EasePack',
            'gsap/Physics2DPlugin',
            'gsap/PhysicsPropsPlugin',
            'gsap/ScrollToPlugin',
          ],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
