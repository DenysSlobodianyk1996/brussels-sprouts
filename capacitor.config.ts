import type { CapacitorConfig } from '@capacitor/cli';

/** The Android app (ADR-0003). `npm run android:apk` builds a debug APK from a clean checkout. */
const config: CapacitorConfig = {
  appId: 'app.brusselssprouts',
  appName: 'Brussels Sprouts',
  // The plain production build: base href `/`, as the app is served at https://localhost/.
  webDir: 'dist/brussels-sprouts/browser',
  plugins: {
    SystemBars: {
      // Edge-to-edge: the WebView draws under the bars and the CSS pads with env(safe-area-inset-*)
      // (index.html has viewport-fit=cover).
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
      // Light bar icons on the dark Chalk Garden ground.
      style: 'DARK',
    },
  },
};

export default config;
