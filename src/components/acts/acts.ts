import type { PictureName } from '../../content/pictures.ts';
import type { Recording } from './player.ts';

type Scene = {
  /** What it is, after "turn". */
  what: string;
  /** The recording, which loads when you come near. */
  load: () => Promise<Recording>;
  /** How long it takes to open, in milliseconds. Never more than five seconds: then it would need a button to stop it. */
  time: number;
  /** What is on its screen: the first picture from the start, and each next one between two moments of the recording. */
  screens: { name: PictureName; from?: number; to?: number }[];
};

/** The objects that open by themselves as soon as you see them. */
export const acts = {
  laptop: {
    what: 'the laptop',
    load: () => import('./laptop.ts').then((file) => file.laptop),
    time: 3000,
    screens: [{ name: 'screen-pickleplay' }],
  },
  phone: {
    what: 'the phone',
    load: () => import('./phone.ts').then((file) => file.phone),
    time: 4200,
    screens: [
      { name: 'screen-fitquest-1' },
      { name: 'screen-fitquest-2', from: 0.76, to: 0.84 },
      { name: 'screen-fitquest-3', from: 0.91, to: 0.99 },
    ],
  },
  api: { what: 'the blocks', load: () => import('./api.ts').then((file) => file.api), time: 2400, screens: [] },
  tools: { what: 'the gears', load: () => import('./tools.ts').then((file) => file.tools), time: 3200, screens: [] },
  arch: { what: 'the arch', load: () => import('./arch.ts').then((file) => file.arch), time: 3000, screens: [] },
  yours: { what: 'the box', load: () => import('./yours.ts').then((file) => file.yours), time: 2800, screens: [] },
} satisfies Record<string, Scene>;

export type ActName = keyof typeof acts;
