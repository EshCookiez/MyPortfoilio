import type { CaseStudy, Shot } from './types.ts';

export const fitQuest: CaseStudy = {
  name: 'FitQuest',
  number: 4,
  lead: 'An Android fitness app that plays like a game: streaks, points, weekly challenges, and a camera that counts your squats.',
  facts: {
    role: 'Android developer',
    team: 'Four student developers',
    when: '2025, redesigned in 2026',
    builtWith: 'Kotlin, Jetpack Compose, Firebase, ML Kit, CameraX',
  },
  shot: { alt: 'Three phones showing the FitQuest redesign', focus: '50% 50%' },
  problem:
    'The weekly challenge ranks people by their squats. If players typed in their own number, the ranking would mean nothing. So the phone has to do the counting.',
  team: ['The rest of the app is the work of the student team.'],
  mine: [
    'The squat counter.',
    'Weekly challenges and leaderboards, for single players and groups.',
    'The redesign of every screen, merged on 4\u00a0December 2026.',
  ],
  hard: [
    {
      title: 'Counting only people',
      text: 'Before it counts, the app must see a head, a shoulder and at least five of the six leg joints.',
    },
    {
      title: 'Keeping the phone quick',
      text: 'It reads every second camera frame. That is enough for a squat and halves the work.',
    },
    {
      title: 'Knowing when you’re done',
      text: 'After 15 seconds without a squat, the app ends the round and keeps your score.',
    },
  ],
  result: {
    text: 'We finished the app as a school project in December 2025. A year later I redesigned every screen, and the code is public.',
  },
  next: 'The counter has no automated tests yet. I would record real squats, good and bad, and check every change against them.',
  want: 'mobile-app',
};

export const redesignScreens: (Shot & { title: string; text: string })[] = [
  { picture: 'screen-fitquest-1', alt: 'FitQuest login screen', title: 'Log in', text: 'Dark, calm, and one clear button.' },
  {
    picture: 'screen-fitquest-2',
    alt: 'FitQuest home screen with level, streak and weekly challenge',
    title: 'Home',
    text: 'Level, streak and the weekly challenge at a glance.',
  },
  {
    picture: 'screen-fitquest-3',
    alt: 'FitQuest weekly squat leaderboard',
    title: 'Leaderboard',
    text: 'Your place, and how many squats to the next one.',
  },
];
