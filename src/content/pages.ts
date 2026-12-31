/** Every page: its address, and what search engines and shared links show. */
export type Page = {
  path: string;
  title: string;
  description?: string;
  /** Name of the 1200 by 630 picture in public/share. */
  share?: string;
};

export const pages = {
  home: {
    path: '/',
    title: 'JV Bayona, Software Developer in Cebu City',
    description: 'I build websites, web apps, mobile apps and team tools. Open to freelance and remote work. See Homes.ph, PicklePlay and FitQuest.',
    share: 'home',
  },
  work: {
    path: '/work',
    title: 'All work by JV Bayona',
    description: 'Ten projects, from a real estate platform to a Roblox game, with what I did on each one.',
    share: 'home',
  },
  homesPh: {
    path: '/work/homes-ph',
    title: 'Homes.ph case study by JV Bayona',
    description: 'How I built the website builder, agent pages and mobile API for Homes.ph, a real estate platform in the Philippines.',
    share: 'homes-ph',
  },
  picklePlay: {
    path: '/work/pickleplay',
    title: 'PicklePlay case study by JV Bayona',
    description: 'How I built PicklePlay’s tournament system, then cut its home page from 17.9 to 4.1 seconds in a phone test.',
    share: 'pickleplay',
  },
  homesPhMobile: {
    path: '/work/homes-ph-mobile',
    title: 'Homes.ph mobile case study by JV Bayona',
    description: 'A React Native app for finding a home, on live real estate data: what I built, what was hard, what is next.',
    share: 'homes-ph-mobile',
  },
  fitQuest: {
    path: '/work/fitquest',
    title: 'FitQuest case study by JV Bayona',
    description: 'An Android fitness app whose camera counts your squats: how the counter works, and what I built on a team of four.',
    share: 'fitquest',
  },
  notFound: { path: '/404', title: 'Page not found' },
} satisfies Record<string, Page>;
