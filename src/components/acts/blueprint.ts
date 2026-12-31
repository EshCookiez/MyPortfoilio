import { choices, type ChoiceId } from '../../content/contact.ts';
import { lessMotion } from '../../lib/motion.ts';

const WIDTH = 1280;
const HEIGHT = 800;
/** How long a new drawing takes, in milliseconds. */
const TIME = 900;

/** What each choice looks like before it is built. A line that ends where it starts is a dot. */
const drawings: Record<ChoiceId, string[]> = {
  website: [
    'M190 120h900v500h-900z M190 180h900', 'M222 150h.1 M250 150h.1 M278 150h.1 M330 150h380',
    'M250 256h360 M250 306h270', 'M250 370h300 M250 402h250', 'M250 450h170v56h-170z',
    'M690 240h340v266h-340z', 'M690 460l110-100 80 70 60-50 90 80', 'M940 300a26 26 0 1 0 .1 0z',
    'M250 566h210 M535 566h210 M820 566h210',
  ],
  'web-app': [
    'M190 120h900v500h-900z M390 120v500 M390 196h700', 'M226 160h100 M226 250h120 M226 300h90 M226 350h110 M226 400h80',
    'M430 158h200 M1010 158a18 18 0 1 0 .1 0z', 'M430 236h180v110h-180z M650 236h180v110h-180z M870 236h180v110h-180z',
    'M460 280h70 M460 312h110 M680 280h70 M680 312h110 M900 280h70 M900 312h110', 'M430 560h620', 'M430 520l100-50 110 26 120-84 110 30 180-60',
  ],
  'mobile-app': [
    'M500 74q0-24 24-24h232q24 0 24 24v552q0 24-24 24h-232q-24 0-24-24z', 'M600 84h80', 'M530 138h130 M530 172h80',
    'M530 214h220v130h-220z M530 316l70-54 50 40 40-30 60 46', 'M530 392h130 M530 424h190 M530 474h130 M530 506h190', 'M500 570h280',
    'M546 610h.1 M608 610h.1 M672 610h.1 M734 610h.1', 'M350 180q0-20 20-20h92 M350 180v380q0 20 20 20h92 M930 180q0-20-20-20h-92 M930 180v380q0 20-20 20h-92',
  ],
  'team-tool': [
    'M180 270h220v170h-220z M530 270h220v170h-220z M880 270h220v170h-220z', 'M412 355h100l-24-20m24 20l-24 20 M762 355h100l-24-20m24 20l-24 20',
    'M220 326h140 M220 356h100 M220 386h120', 'M640 305a50 50 0 1 0 .1 0z M640 336a19 19 0 1 0 .1 0z', 'M640 282v22 M640 406v22 M567 355h22 M691 355h22 M588 303l16 16 M676 391l16 16 M692 303l-16 16 M604 391l-16 16',
    'M930 360l40 40 80-90', 'M990 456v90q0 24-24 24h-652q-24 0-24-24v-90l-20 24m20-24l20 24',
  ],
  fix: [
    'M330 540a310 310 0 0 1 620 0', 'M330 540h40 M950 540h-40 M421 321l28 28 M859 321l-28 28 M640 230v40', 'M640 540l176-150', 'M640 516a24 24 0 1 0 .1 0z',
    'M400 620h480', 'M700 620h180',
  ],
  hire: [
    'M430 190q0-24 24-24h372q24 0 24 24v416q0 24-24 24h-372q-24 0-24-24z', 'M610 200h60', 'M640 166v-90l-70-46 M640 76l70-46',
    'M640 262a56 56 0 1 0 .1 0z', 'M536 478q0-86 104-86t104 86', 'M510 532h260 M560 576h160',
  ],
  'not-sure': ['M400 160h-60v60 M880 160h60v60 M400 580h-60v-60 M880 580h60v-60', 'M560 160h30 M690 160h30 M560 580h30 M690 580h30 M340 340h.1 M340 400h.1 M940 340h.1 M940 400h.1', 'M640 300v140 M570 370h140'],
};

/** The screen of the laptop beside the contact form: your idea, as a blue drawing on white. It is there when the laptop opens. */
export class Blueprint {
  canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  /** Is called after every change of the drawing. */
  onChange: () => void = () => {};
  #next = 0;

  constructor(id: ChoiceId) {
    this.#draw(id, 1);
  }

  /** Draws another one, line by line. */
  show(id: ChoiceId) {
    cancelAnimationFrame(this.#next);
    const start = performance.now();
    const step = (now: number) => {
      const share = lessMotion().matches ? 1 : Math.min(1, Math.max(0, now - start) / TIME);
      this.#draw(id, share);
      this.onChange();
      if (share < 1) this.#next = requestAnimationFrame(step);
    };
    this.#next = requestAnimationFrame(step);
  }

  #draw(id: ChoiceId, share: number) {
    const pen = this.canvas.getContext('2d');
    if (!pen) return;
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, WIDTH, HEIGHT);
    pen.lineCap = pen.lineJoin = 'round';

    pen.setLineDash([]);
    pen.lineWidth = 2;
    pen.strokeStyle = '#ececf1';
    pen.stroke(new Path2D(Array.from({ length: 15 }, (_, i) => `M${(i + 1) * 80} 0v800${i < 9 ? `M0 ${(i + 1) * 80}h1280` : ''}`).join('')));

    pen.lineWidth = 8;
    pen.strokeStyle = '#1226ff';
    const lines = drawings[id];
    const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    lines.forEach((line, i) => {
      // Each line starts a little after the one before it.
      const late = (i / lines.length) * 0.55;
      const part = 1 - (1 - Math.min(1, Math.max(0, (share - late) / (1 - late)))) ** 3;
      if (!part) return;
      ruler.setAttribute('d', line);
      const length = ruler.getTotalLength();
      pen.setLineDash(part < 1 ? [length * part, length] : []);
      pen.stroke(new Path2D(line));
    });

    pen.fillStyle = '#07080d';
    pen.font = '500 38px "IBM Plex Mono", monospace';
    pen.letterSpacing = '3px';
    const label = choices.find((choice) => choice.id === id)?.label.toUpperCase() ?? '';
    pen.fillText(label.slice(0, Math.ceil(label.length * share)), 80, 734);
    pen.textAlign = 'right';
    pen.fillText('YOURS', 1200, 734);
    pen.textAlign = 'left';
  }
}
