/** What every page shares: the name, the links, the header and the footer. */
export const site = {
  /** The live address, for search engines and shared links. */
  address: 'https://bayonaportfolio.vercel.app',
  name: 'JV Bayona',
  fullName: 'Jaevie Bayona',
  role: 'Software Developer',
  openTo: 'Open to freelance and remote work',
  place: 'Cebu City, Philippines, GMT+8',
  email: 'jaevie.bayona14@gmail.com',
  linkedIn: 'https://www.linkedin.com/in/jaevie-bayona-254378168/',
  gitHub: 'https://github.com/EshCookiez',
  gitHubName: 'EshCookiez',
  resume: '/files/resume.pdf',
  copyright: '© 2027 JV Bayona',
};

/** The five places in the header, in the order of the home page. The id is the section's own. */
export const places = [
  { id: 'build', label: 'What I build' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'lab', label: 'Lab' },
  { id: 'contact', label: 'Contact' },
];
