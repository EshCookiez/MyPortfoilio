import { Suspense } from 'react';
import { About } from '../components/home/About.tsx';
import { Capabilities } from '../components/home/Capabilities.tsx';
import { Contact } from '../components/home/Contact.tsx';
import { Hero } from '../components/home/Hero.tsx';
import { Lab } from '../components/home/Lab.tsx';
import { SelectedWork } from '../components/home/SelectedWork.tsx';
import { pages } from '../content/pages.ts';
import { site } from '../content/site.ts';
import { pageMeta } from '../lib/meta.ts';

export function meta() {
  return [...pageMeta(pages.home), { 'script:ld+json': person }];
}

/** The same facts as on the page, in a form search engines can read. */
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  alternateName: site.fullName,
  url: site.address,
  jobTitle: site.role,
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Cebu Institute of Technology – University' },
  address: { '@type': 'PostalAddress', addressLocality: 'Cebu City', addressCountry: 'PH' },
  sameAs: [site.gitHub, site.linkedIn],
};

/** Each section wakes up by itself. So a tap waits for the section it is in, and not for the whole page. */
export default function Home() {
  return (
    <>
      <div className="frame">
        <Suspense>
          <Hero />
        </Suspense>
        <Suspense>
          <Capabilities />
        </Suspense>
        <Suspense>
          <SelectedWork />
        </Suspense>
        <Suspense>
          <About />
        </Suspense>
      </div>
      <Suspense>
        <Lab />
      </Suspense>
      <div className="frame">
        <Suspense>
          <Contact />
        </Suspense>
      </div>
    </>
  );
}
