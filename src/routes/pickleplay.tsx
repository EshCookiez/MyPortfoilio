import { CaseStudy } from '../components/CaseStudy.tsx';
import { SpeedChart } from '../components/SpeedChart.tsx';
import { pages } from '../content/pages.ts';
import { picklePlay } from '../content/pickleplay.ts';
import { pageMeta } from '../lib/meta.ts';

export const meta = () => pageMeta(pages.picklePlay);

export default function PicklePlay() {
  return (
    <CaseStudy study={picklePlay}>
      <SpeedChart />
    </CaseStudy>
  );
}
