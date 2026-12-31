import { pages } from './pages.ts';
import type { ActName } from '../components/acts/acts.ts';
import type { LinkTo, Shot } from './types.ts';

type Capability = {
  title: string;
  text: string;
  /** The object that opens for it, and what its picture shows. */
  act: ActName;
  alt: string;
  proof: [LinkTo, LinkTo];
};

/** What I can build. Each one is backed by two links to finished work. The first two are big. */
export const onStage: Capability[] = [
  {
    title: 'Websites and web apps',
    text: 'Public sites, and the screens your team runs them from.',
    act: 'laptop',
    alt: 'An open laptop made of stone, with the PicklePlay home page on its screen',
    proof: [
      { label: 'Homes.ph franchise websites', to: `${pages.homesPh.path}#builder` },
      { label: 'PicklePlay tournament system', to: `${pages.picklePlay.path}#who` },
    ],
  },
  {
    title: 'Mobile apps',
    text: 'iPhone and Android from one codebase, or native Android in Kotlin.',
    act: 'phone',
    alt: 'A folding phone made of stone, open and upright, with the FitQuest leaderboard on its screen',
    proof: [
      { label: 'Homes.ph app for finding a home', to: pages.homesPhMobile.path },
      { label: 'FitQuest for Android', to: pages.fitQuest.path },
    ],
  },
];

export const capabilities: Capability[] = [
  {
    title: 'APIs and integrations',
    text: 'The part you don’t see: data, sign-in, maps, email and AI.',
    act: 'api',
    alt: 'Two stone blocks, pulled apart, with three blue rods running between them',
    proof: [
      { label: 'Homes.ph mobile API', to: `${pages.homesPh.path}#api` },
      { label: 'WanderWays hotel booking', to: `${pages.work.path}#wanderways` },
    ],
  },
  {
    title: 'Internal tools',
    text: 'Small apps and automations that take repeated work off your team.',
    act: 'tools',
    alt: 'A large stone gear turned by a small blue one',
    proof: [
      { label: 'Homes.ph statistics and reports', to: `${pages.homesPh.path}#who` },
      { label: 'Site check for Homes.ph', to: `${pages.homesPh.path}#hard` },
    ],
  },
  {
    title: 'Testing and speed',
    text: 'I find what is slow or broken, fix it, and add the test that keeps it fixed.',
    act: 'arch',
    alt: 'A stone arch held up by a blue keystone',
    proof: [
      { label: 'PicklePlay load time: 17.9\u00a0s to 4.1\u00a0s', to: `${pages.picklePlay.path}#speed` },
      { label: 'PicklePlay accessibility: 75 to 100', to: `${pages.picklePlay.path}#speed` },
    ],
  },
];

export const about = {
  intro: 'I’m Jaevie Bayona, JV for short: a software developer in Cebu City. I work on Homes.ph, from the website and its mobile app to the tools behind them.',
  ai: 'I use AI tools to move faster, Claude among them. I still read, test and answer for everything I ship.',
  habits: [
    {
      title: 'I measure first.',
      text: 'Before changing PicklePlay’s home page I timed it: 17.9 seconds until the main content showed in a phone test. After the changes, 4.1.',
    },
    {
      title: 'I reuse what already works.',
      text: 'The Homes.ph app gets its data from the website’s own code, so a listing says the same thing in both places.',
    },
    {
      title: 'I give people the controls.',
      text: 'Franchise offices can make and publish their own Homes.ph website from the dashboard. They don’t have to ask a developer.',
    },
    {
      title: 'I show my work.',
      text: 'My pull requests say what changed and how I tested it. Every “My part” on this site was checked against the project’s commit history.',
    },
  ],
};

type Entry = { name: string; when: string; more: string };

export const experience: Entry[] = [
  {
    name: 'Homes.ph',
    when: 'Mar 2026 – now',
    more: 'IT Developer Intern. The web platform: the website builder, agent pages, statistics and the magazine studio.',
  },
  {
    name: 'Homes.ph mobile',
    when: 'Apr 2026 – now',
    more: 'IT Mobile Developer Intern. The app for finding a home, and the API it uses.',
  },
  {
    name: 'PicklePlay',
    when: 'Feb – Sep 2026',
    more: 'IT Developer Intern. Tournaments, the court manager’s bookings, and speed, on a team of five.',
  },
];

export const education: Entry[] = [
  { name: 'BS Information Technology', when: '2026', more: 'Cebu Institute of Technology – University' },
];

export const tools = [
  { name: 'Web', list: 'TypeScript, React, Next.js, Vite, Tailwind CSS' },
  { name: 'Mobile', list: 'React Native, Expo, Kotlin, Jetpack Compose' },
  { name: 'Server and data', list: 'Node.js, Express, Supabase, PostgreSQL, Spring Boot, Firebase' },
  { name: 'Testing', list: 'Vitest, Jest, Playwright, Lighthouse' },
];

export const certificates: Entry[] = [
  { name: 'AI Prompting for Automation III', when: '2026', more: 'StackTrek' },
  { name: 'Cloud Architecture', when: '2025', more: 'AWS Academy' },
  { name: 'Cloud Foundations', when: '2025', more: 'AWS Academy' },
  { name: 'Java Programming', when: '2024', more: 'CodeChum' },
  { name: 'Data Communication and Networking', when: '2023', more: 'Huawei ICT Academy' },
];

type LabItem = { name: string; what: string; text: string; shot: Shot };

export const underPressure: LabItem & { code: string; play: string } = {
  name: 'Under Pressure',
  what: 'Browser game, 2025, reworked 2026',
  text: 'An underwater shooter from a team hackathon. I added the ship and enemy sprites and wrote most of the main game file, then reworked the controls, sound and visuals in 2026.',
  shot: { picture: 'lab-under-pressure', alt: 'Under Pressure: a red ship fires at enemies and sea mines under water', focus: '50% 50%' },
  code: 'https://github.com/Japh11/PromptQuest--Galactic-Pulse-Hackathon-',
  play: '/play/under-pressure/game.html',
};

export const forgeit: LabItem = {
  name: 'Forgeit',
  what: 'Roblox game, in development',
  text: 'One to four players run an armory together: melt ore, hammer it into shape, and sell the gear before the soldiers walk out. I’m building it alone, from the Luau code to the Blender models.',
  shot: { picture: 'lab-forgeit', alt: 'Forgeit title screen: a blacksmith strikes a glowing blade on an anvil', focus: '62% 50%' },
};
