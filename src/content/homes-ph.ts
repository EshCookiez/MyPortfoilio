import type { CaseStudy } from './types.ts';

export const homesPh: CaseStudy = {
  name: 'Homes.ph',
  number: 1,
  lead: 'A real estate platform for the Philippines: listings, agents, developers, franchise offices and home loans.',
  facts: {
    role: 'IT Developer Intern',
    team: 'More than ten developers',
    when: 'March 2026 to now',
    builtWith: 'Next.js, React, TypeScript, Supabase, PostgreSQL, Tailwind CSS',
  },
  shot: { alt: 'The Homes.ph home page on a screen in front of a concrete house', focus: '10% 50%' },
  problem:
    'A franchise office needs a website. An agent needs a page to share. A seller has an agreement to sign. Each of those used to mean asking a developer, or printing something. And the new phone app needed the same listings and the same rules as the website.',
  team: [
    'The platform is the work of more than ten developers.',
    'We built the franchise dashboard, support tickets and Broadcast Center together.',
  ],
  mine: [
    'The website builder, so a franchise office can make and publish its own site.',
    'The page builder for agents.',
    'The statistics hub and its reports.',
    'The magazine studio, with pages that flip.',
    'Online signing for the Authority to Sell, on a phone or a laptop.',
    'Event and meeting posters that staff can make without a designer.',
    'The API behind the phone app.',
    'A site check that opens the public pages and lists what’s broken.',
  ],
  hard: [
    {
      title: 'Two places, one answer',
      text: 'A listing must say the same thing in the app and on the site. I shared the website’s code instead of writing the rules twice.',
    },
    {
      title: 'Publishing without a gatekeeper',
      text: 'At first, head office had to approve every office site. Now a check runs after publishing and points out placeholder text and broken pictures. It advises. It never takes a site down.',
    },
    {
      title: 'Too many pages to check by hand',
      text: 'I wrote a script that opens about 3,500 pages in half an hour and lists the errors and warnings it finds.',
    },
  ],
  result: {
    text: 'An office can now make and publish its own website from the dashboard, without a developer. The API behind the phone app is live too.',
  },
  next: 'Make the dashboard work well on a phone, and get the site check to finish every run by itself.',
  want: 'web-app',
};
