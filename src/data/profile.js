// Everything the site says. Edit here; the components only lay it out.

export const profile = {
  name: 'JV Bayona',
  fullName: 'Jaevie Bayona',
  role: 'Junior Software Developer',
  company: 'Homes.ph',
  companyUrl: 'https://www.homes.ph',
  location: 'Cebu City, Philippines',
  status: 'Open to new roles',
  headline: 'I build web platforms, mobile apps and the tools that keep a team shipping.',
  // The hero: `tagline` is the line under the name (shown with | between the
  // parts), `intro` the paragraph below it.
  tagline: ['React', 'Next.js', 'TypeScript', 'React Native', 'Node.js', 'Full-Stack Web & Mobile Development'],
  intro:
    'I specialize in building responsive websites, interactive dashboards, and cross-platform mobile applications. My skills cover modern UI development, REST API integration, backend development, and database management, with a focus on clean code, performance, and user experience.',
  shortName: 'JV',
  focus: ['Web', 'Mobile', 'Desktop'],
  // A cut-out on a transparent background, 1000 × 1000.
  photo: '/files/portrait-suit.webp',
  photoAlt: 'JV Bayona in a black suit, white shirt, black tie and round glasses, looking up and to the left',
  resume: '/files/resume.pdf',
  email: 'jaevie.bayona14@gmail.com',
  links: {
    github: 'https://github.com/EshCookiez',
    linkedin: 'https://www.linkedin.com/in/jaevie-bayona-254378168/',
  },
};

export const stats = [
  { value: '400+', label: 'commits shipped in 2026' },
  { value: '5', label: 'apps worked on this year' },
  { value: '3', label: 'platforms: web, mobile, desktop' },
];

// `blurb` is the short version the Work grid shows. `visual` picks the
// picture: a screenshot, or phone screens for the mobile apps.
export const featured = [
  {
    id: 'homesph',
    title: 'Homes.ph',
    tagline: 'A real estate platform for the Philippines',
    blurb: 'A real estate platform for the Philippines. I built its mobile API, the agent and franchise dashboards, and its support and site-health tools.',
    role: 'Junior Software Developer',
    period: '2026 – present',
    summary:
      'Property listings, agents, developers, franchise offices, home loans and CPD seminars for real estate professionals, in one Next.js platform.',
    built: [
      'A mobile API that serves the agent and buyer apps from the website’s own dashboard code: listings, leads, inquiries, events, profiles and mortgage applications.',
      'Dashboards for agents, developers and franchise offices, plus a magazine flipbook, follow-up surveys and site analytics.',
      'Support-ticket replies, a content review queue, an automated site-health crawler and email outreach to CPD providers.',
      'Franchise microsites on their own subdomains, with per-office themes and templates.',
      'Security and test fixes across sign-up, roles and data access.',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS', 'Vitest'],
    links: [{ label: 'Visit homes.ph', href: 'https://www.homes.ph' }],
    note: 'Company code, private repository',
    visual: { kind: 'browser', src: '/work/homesph.jpg', url: 'homes.ph', alt: 'The Homes.ph home page: “Your Home Starts Here”, with a grid of Philippine cities' },
  },
  {
    id: 'homesph-mobile',
    title: 'Homes.ph mobile apps',
    tagline: 'A buyer app and an agent app',
    blurb: 'A buyer app and an agent app on the same API as the website: city picker, search, saved homes and inquiries for buyers; leads, sales records and tools for agents.',
    role: 'Junior Software Developer',
    period: 'Sep – Oct 2026',
    summary: 'Two Expo apps that bring Homes.ph to the phone, built on the same API as the website.',
    built: [
      'Buyer app: a welcome flow that picks your city, email-code and Google sign-in, search with suggestions, a saved shortlist and recently viewed homes, an inquiry inbox, news, agent pages and a mortgage application.',
      'Agent app: leads and inquiries with assign, return and archive, a four-step record-sales wizard, notifications and a guided tour of every page.',
      'Agent tools: a zonal value lookup, a lot plotter that draws a lot from its title’s bearings, events with raffle draws, and social posts made from the website’s templates.',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'Jest', 'REST API'],
    links: [],
    note: 'Company apps, private repositories',
    // Buyer-app screens: status and nav bars cropped, agents’ photos blurred.
    visual: {
      kind: 'phones',
      screens: [
        { src: '/work/mobile-city.webp', alt: 'Buyer app: choosing a city' },
        { src: '/work/mobile-home.webp', alt: 'Buyer app: home screen with search' },
        { src: '/work/mobile-search.webp', alt: 'Buyer app: search results in Cebu' },
      ],
    },
  },
  {
    id: 'pickleplay',
    title: 'Pickleplay',
    tagline: 'Courts, bookings and tournaments for pickleball',
    blurb: 'Courts, bookings and tournaments for pickleball. I built the tournament wizard, court bookings, and a security and speed pass.',
    role: 'Full-stack developer',
    period: '2026',
    summary: 'The home of the Philippines’ fastest-growing sport: find courts, book them, and join tournaments and squads.',
    built: [
      'A tournament creation wizard, admin pages for each tournament, and open registration for players.',
      'Court-owner bookings and the court calendar.',
      'A security and speed pass: authenticated APIs, row-level security for roles and bookings, code-split routes and recovery from failed page loads.',
    ],
    stack: ['React', 'Vite', 'TypeScript', 'Express', 'Supabase', 'Tailwind CSS'],
    links: [
      { label: 'Visit pickleplay.ph', href: 'https://www.pickleplay.ph' },
      { label: 'Code', href: 'https://github.com/jfibra/Pickleplay', code: true },
    ],
    visual: { kind: 'browser', src: '/work/pickleplay.jpg', url: 'pickleplay.ph', alt: 'The Pickleplay home page: “Pickleplay Philippines” over an aerial view of a pickleball court, with a court search box' },
  },
  {
    id: 'wanderways',
    title: 'WanderWays',
    tagline: 'Flights and hotel stays, booked together',
    blurb: 'Flights and hotel stays, booked together. On a team of four I built hotel booking and payments, user accounts and the Spring Boot API behind them, then redesigned it in 2026.',
    role: 'Full-stack developer',
    period: '2024, redesigned 2026',
    summary: 'A travel booking app: search flights and places to stay, book and pay for both, and keep a list of favorites.',
    built: [
      'Hotel listings, booking and payment, from the search to the receipt.',
      'User accounts and profiles, with JWT sign-in on the Spring Boot API.',
      'The landing page, and in 2026 a redesign of the whole front end.',
    ],
    stack: ['React', 'Spring Boot', 'MySQL', 'Vite', 'Java'],
    links: [{ label: 'Code', href: 'https://github.com/EshCookiez/WanderWays_AppDev', code: true }],
    note: 'Team school project',
    visual: { kind: 'browser', src: '/work/wanderways.jpg', alt: 'The WanderWays home page: “Wander far, wander free.”, with a flight search box over a lake, palm trees and a volcano' },
  },
  {
    id: 'fitquest',
    title: 'FitQuest',
    tagline: 'A fitness app that plays like a game',
    blurb: 'An Android fitness app that plays like a game: streaks, XP, weekly challenges and an AI squat counter. I built the challenges and leaderboards, then redesigned the whole app in 2026.',
    role: 'Android developer',
    period: '2025, redesigned 2026',
    summary:
      'Workout streaks, XP and levels, weekly challenges, leaderboards, an exercise learning hub, quizzes, premade routines, and goals with progress charts.',
    built: [
      'Weekly challenges and leaderboards for players and groups.',
      'An AI squat counter that tracks your pose with ML Kit and CameraX.',
      'A premium dark redesign of every screen in 2026: the original charcoal and blue, Plus Jakarta Sans, green for success, gold for XP.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Firebase', 'ML Kit', 'Material 3', 'CameraX'],
    links: [{ label: 'Code', href: 'https://github.com/Enriquez-EthanM/FitQuest', code: true }],
    note: 'Team school project. The screens are design renders of the 2026 redesign.',
    // Design renders of the redesign, not captures of the running app.
    visual: {
      kind: 'phones',
      size: [372, 805],
      screens: [
        { src: '/work/fitquest-login.jpg', alt: 'FitQuest redesign: the login screen with the FitQuest logo' },
        { src: '/work/fitquest-home.jpg', alt: 'FitQuest redesign: home screen with level, XP, streak and the weekly challenge' },
        { src: '/work/fitquest-leaderboard.jpg', alt: 'FitQuest redesign: the weekly squat leaderboard' },
      ],
    },
  },
  {
    id: 'skyber',
    title: 'SKyber',
    tagline: 'A website for the local youth council',
    blurb: 'A website for the Sangguniang Kabataan, a barangay’s youth council: announcements, project budgets and progress, volunteering, scholarships and jobs. I built the web app and its sign-in.',
    role: 'Web developer',
    period: '2025',
    summary:
      'A digital governance platform for the Sangguniang Kabataan, on web and Android: announcements, open project budgets and progress, a volunteer hub, candidates, scholarships, job listings and the SK officials.',
    built: [
      'The web app in React and Mantine UI: announcements, projects, volunteer hub, candidates, scholarships, job listings and the SK officials page.',
      'Sign-up and sign-in with Firebase Auth, checked by the Spring Boot API.',
      'Adding, editing and removing announcements and projects, and the Docker setup that deploys the API.',
    ],
    stack: ['React', 'Mantine UI', 'Firebase', 'Spring Boot', 'Tailwind CSS', 'Vite', 'Docker', 'Kotlin'],
    // The live site (skyber-coral.vercel.app) loads, but its backend is down, so its lists come up empty.
    links: [{ label: 'Code', href: 'https://github.com/VinceKimlo/IT342-SKyber', code: true }],
    note: 'Team school project. The screenshot is the original 2025 design, run locally with sample data.',
    visual: { kind: 'browser', src: '/work/skyber.jpg', alt: 'The SKyber Projects page: community projects with their budgets and progress, under a blue header with the SKyber logo' },
  },
  {
    id: 'promptquest',
    title: 'Under Pressure',
    tagline: 'An underwater roguelite shooter',
    blurb: 'An underwater shooter made for the Galactic Pulse hackathon: endless stages, upgrade drafts and boss fights. I added the sprites, the menu and the water currents, then reworked the gameplay, HUD and visuals in 2026.',
    role: 'Game developer',
    period: '2025, reworked 2026',
    summary:
      'A roguelite shooter in the browser: endless stages, upgrade card drafts with rarities, boss fights, a custom HUD, a sound toggle and a saved best score.',
    built: [
      'At the hackathon: the enemy, ship and boss sprites, the main menu, and the water currents.',
      'In 2026: hold-to-fire controls, pause and mute, sound and music, particles and screen shake, and per-stage difficulty.',
      'A new HUD (hull bar, power-ups, stage progress, boss health, score and best) and restyled draft, pause and game-over screens.',
    ],
    stack: ['JavaScript', 'HTML5 Canvas', 'Tailwind CSS', 'HTML & CSS'],
    // The 2026 rework is in pull request #1 on the repo, not merged into main yet.
    links: [{ label: 'Code', href: 'https://github.com/Japh11/PromptQuest--Galactic-Pulse-Hackathon-', code: true }],
    note: 'Hackathon team project (repo: PromptQuest). The screenshot is the 2026 rework.',
    visual: { kind: 'browser', src: '/work/promptquest.jpg', alt: 'Under Pressure gameplay: the red ship fires a triple shot up at enemies and sea mines on stage 6, with the hull bar, score and best score in the HUD' },
  },
  {
    id: 'forgeit',
    title: 'Forgeit',
    tagline: 'Fantasy Blacksmith & Armory, a co-op Roblox game',
    blurb: 'A co-op Roblox game: run a fantasy armory, forge weapons from ore and sell them to soldiers before they walk out. I’m building it, from the Luau code and co-op rooms to soldiers modelled in Blender.',
    role: 'Game developer',
    period: '2026, in development',
    summary:
      'Fantasy Blacksmith & Armory: 1 to 4 players share one shop. Soldiers walk in looking for one piece of gear; you melt ore, hammer it into shape, finish it and put it on show. Meet each coin quota to draw a Challenge Card.',
    built: [
      'The shop run: coin quotas with deadlines, Challenge Cards, and a crew vote on each map.',
      'Co-op rooms for up to four: quick play, private and public rooms with codes, and invites.',
      'Soldier models and the title screen’s anvil-strike animation, made in Blender.',
    ],
    stack: ['Roblox Studio', 'Luau', 'Rojo', 'Blender', 'Git'],
    // Not public on Roblox yet (the place is unrated), and the repo is private, so no links.
    links: [],
    note: 'In development. The picture is the title screen, captured in Roblox Studio.',
    visual: { kind: 'browser', src: '/work/forgeit.jpg', alt: 'The Forgeit title screen: “Fantasy Blacksmith & Armory” on a wooden sign over a red Play button, beside my avatar striking a glowing blade on an anvil' },
  },
];

export const experience = [
  {
    role: 'Junior Software Developer',
    org: 'Homes.ph',
    orgUrl: 'https://www.homes.ph',
    period: '2026 – present',
    summary: 'web platform, mobile apps, internal tools',
    points: [
      'Build features across the Homes.ph web platform (Next.js) and its buyer and agent apps (Expo).',
      'Wrote the mobile API that serves both apps from the web platform’s own code.',
      'Built Koki, the team’s internal desktop app, and AI-assisted workflows for reporting and content.',
    ],
  },
  {
    role: 'Full-stack developer',
    org: 'Pickleplay',
    orgUrl: 'https://www.pickleplay.ph',
    period: '2026',
    summary: 'tournaments, bookings, security pass',
    points: ['Tournaments, court bookings, and a security and performance pass on the web app.'],
  },
];

export const education = {
  school: 'Cebu Institute of Technology – University',
  degree: 'BS Information Technology',
  year: '2026',
};

export const certificates = [
  // StackTrek micro-credentials, May 2026 (IDs SAUT-D8GA44FMB, SAUT-2TSH7PH3U, SAUT-7C77NBPCY, SAUT-4ZR66AD73).
  { name: 'StackTrek: AI Prompting for Automation Level III', year: '2026' },
  { name: 'AWS Academy Cloud Architecture', year: '2025' },
  { name: 'AWS Academy Cloud Foundations', year: '2025' },
  { name: 'CodeChum Java Programming', year: '2024' },
  { name: 'Huawei ICT Academy: Data Communication and Networking Basics', year: '2023' },
];

export const skills = [
  { title: 'Frontend', icon: 'layout', items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'HTML & CSS', 'Responsive UI'] },
  { title: 'Mobile', icon: 'phone', items: ['React Native', 'Expo', 'Kotlin', 'Jetpack Compose'] },
  { title: 'Backend & data', icon: 'server', items: ['Node.js', 'Express', 'Supabase', 'PostgreSQL', 'REST APIs', 'Spring Boot', 'Firebase'] },
  { title: 'Languages', icon: 'code', items: ['TypeScript', 'JavaScript', 'Java', 'Kotlin', 'SQL', 'Python', 'PHP', 'C++'] },
  { title: 'Desktop & tooling', icon: 'tool', items: ['Electron', 'Git & GitHub', 'Vercel', 'Vitest', 'Jest', 'Figma'] },
  // From the StackTrek AI Prompting for Automation Level III courses.
  { title: 'AI', icon: 'spark', items: ['Generative AI', 'AI automation tools', 'Prompting for automation', 'Data privacy and ethics'], note: 'Certified: AI Prompting for Automation Level III, StackTrek, May 2026' },
];

export const moreProjects = [
  {
    title: 'Blockchain Notes',
    description: 'Collaborative notes with real-time updates and storage on Cardano.',
    tech: ['React', 'Firebase', 'Tailwind CSS', 'Cardano SDK'],
    code: 'https://github.com/Enriquez-EthanM/Notes-App--Munchkin',
  },
];
