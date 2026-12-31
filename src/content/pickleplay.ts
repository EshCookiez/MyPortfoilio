import type { CaseStudy } from './types.ts';

export const picklePlay: CaseStudy = {
  name: 'PicklePlay',
  number: 2,
  lead: 'Find a pickleball court in the Philippines, book it, and join tournaments.',
  facts: {
    role: 'IT Developer Intern',
    team: 'Five developers',
    when: 'February to September 2026',
    builtWith: 'React, Vite, TypeScript, Express, Supabase, Tailwind CSS',
  },
  shot: { alt: 'The PicklePlay home page on a screen standing on a court', focus: '50% 50%' },
  problem:
    'Players needed one place to find a court, book it and join tournaments. The app did all three, but slowly: in a phone test, the home page took 17.9 seconds to show its main content. And some tournaments that were over could still be joined.',
  team: [
    'Five developers shared the app. 83 of its 326 commits are mine.',
    'The player’s booking page is mostly a teammate’s work.',
  ],
  mine: [
    'The tournament system: set-up, sign-ups, brackets, scores, squads and line-ups.',
    'The court manager’s bookings page.',
    'The speed, accessibility and content pass.',
  ],
  hard: [
    {
      title: 'A bracket for any number of players',
      text: 'Single elimination, double elimination and round robin each need a different draw. When the numbers don’t fit, the code gives out byes and moves those players on.',
    },
    {
      title: 'A heavy first visit',
      text: 'Every page loaded the whole app, and the logo alone was 1.37\u00a0MB. I split the code by page and shrank the pictures. The logo is now 39\u00a0KB.',
    },
    {
      title: 'Pages that said the wrong thing',
      text: 'Finished tournaments now say so and can’t be joined. The rankings page no longer shows sample players.',
    },
  ],
  result: {
    text: 'The home page shows its main content in 4.1 seconds instead of 17.9, and all four pages score 100 for accessibility.',
    more: 'I checked it with 41 browser tests, one for each fix, and 12 unit tests. All 18 public pages open on desktop and phone without an error.',
  },
  next: 'News is still the slowest page: 4.8 seconds and 4.3\u00a0MB. That is where I would go next.',
  want: 'web-app',
};

type Measure = {
  id: string;
  /** On the button, and at the top of its column in the table. */
  label: string;
  column: string;
  title: string;
  sense: string;
  /** The value that fills the whole width. */
  full: number;
  unit: '' | 's' | 'MB';
  /** Ends the note over a bar: "Home: 13.8 s faster". */
  gain: string;
  /** Before and after, in the order of testedPages. */
  values: [before: number, after: number][];
};

export const testedPages = ['Home', 'News', 'Guides', 'Login'];

/** Google’s Lighthouse, as a phone. Before is a rebuild without the fixes, after is with them. */
export const measures: Measure[] = [
  {
    id: 'load',
    label: 'Load time',
    column: 'Main content shows after',
    title: 'Time until the main content shows',
    sense: 'Seconds. Lower is better.',
    full: 18.5,
    unit: 's',
    gain: 'faster',
    values: [[17.9, 4.1], [14.2, 4.8], [9.6, 3.5], [9.7, 3.1]],
  },
  {
    id: 'download',
    label: 'Download',
    column: 'Download',
    title: 'Size of the page',
    sense: 'Megabytes. Lower is better.',
    full: 7.8,
    unit: 'MB',
    gain: 'less',
    values: [[7.5, 2.1], [5.7, 4.3], [1.6, 0.3], [1.7, 0.3]],
  },
  {
    id: 'performance',
    label: 'Performance',
    column: 'Performance',
    title: 'Performance score',
    sense: 'Out of 100. Higher is better.',
    full: 100,
    unit: '',
    gain: 'points more',
    values: [[67, 86], [65, 82], [69, 91], [70, 93]],
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    column: 'Accessibility',
    title: 'Accessibility score',
    sense: 'Out of 100. Higher is better.',
    full: 100,
    unit: '',
    gain: 'points more',
    values: [[75, 100], [74, 100], [75, 100], [94, 100]],
  },
];
