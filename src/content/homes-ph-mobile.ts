import type { CaseStudy, Shot } from './types.ts';

export const homesPhMobile: CaseStudy = {
  name: 'Homes.ph mobile',
  number: 3,
  lead: 'An app for iPhone and Android for people looking for a home, with the same live listings as the website.',
  facts: {
    role: 'IT Mobile Developer Intern',
    team: 'Me, on top of the Homes.ph website',
    when: 'April 2026 to now',
    builtWith: 'React Native, Expo, TypeScript, Jest',
  },
  shot: { alt: 'Three phones showing the Homes.ph app', focus: '50% 50%' },
  problem:
    'People look for a home on their phone, a few minutes at a time. They needed something quicker than the full website, with the same listings and the same rules.',
  team: ['The Homes.ph developers built the website and the data the app uses.'],
  mine: [
    'The whole app, in React Native.',
    'Search by filters, on a map, or by asking the AI assistant.',
    'Saved homes, messages to agents, and a mortgage application.',
    'The API that gives the app its data, inside the website.',
    '127 automated tests.',
  ],
  hard: [
    {
      title: 'Following a website that keeps changing',
      text: 'A script compares live answers from homes.ph with what the app expects, and warns when they stop matching.',
    },
    {
      title: 'Weak signal',
      text: 'When the connection drops, the app says so. When it comes back, the page loads again by itself.',
    },
    {
      title: 'Many homes on a small map',
      text: 'Homes that lie close together become one circle with their number. A tap zooms in until they come apart.',
    },
  ],
  result: { text: 'The app runs on live Homes.ph data, and all 127 automated tests pass. It isn’t released yet.' },
  next: 'Push notifications. Then events, and a search for homes near you.',
  want: 'mobile-app',
};

export const appScreens: (Shot & { title: string; text: string })[] = [
  {
    picture: 'screen-buyer-1',
    alt: 'Homes.ph app: a list of Philippine cities over a map',
    title: 'Start with a place',
    text: 'The app remembers the city you pick.',
  },
  {
    picture: 'screen-buyer-2',
    alt: 'Homes.ph app: the home screen with search',
    title: 'Search your way',
    text: 'Use the filters, or describe the home to the AI assistant.',
  },
  {
    picture: 'screen-buyer-3',
    alt: 'Homes.ph app: homes for sale in Cebu',
    title: 'See what’s for sale',
    text: 'Save a home or message its agent from the list.',
  },
];
