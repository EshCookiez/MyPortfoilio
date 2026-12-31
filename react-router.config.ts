import type { Config } from '@react-router/dev/config';
import { pages } from './src/content/pages.ts';

// No server: every page is written as a finished HTML file during the build.
export default {
  appDirectory: 'src',
  buildDirectory: 'dist',
  ssr: false,
  prerender: Object.values(pages).map((page) => page.path),
} satisfies Config;
