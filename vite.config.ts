import { existsSync } from 'node:fs';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [reactRouter()],
  define: {
    // The game's files stay out of git until the team agrees. Without them the Lab shows no Play button.
    __GAME_IS_HERE__: JSON.stringify(existsSync('public/play/under-pressure/game.html')),
  },
});
