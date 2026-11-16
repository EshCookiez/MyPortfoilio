import { useEffect, useRef } from 'react';
import { profile } from '../data/profile';
import { follow } from './follow';
import './Hero.css';

// The words on the moving band: "WEB · MOBILE · DESKTOP · ", repeated.
const WORDS = `${profile.focus.join(' · ').toUpperCase()} · `;

// GitHub's mark (Octicons, MIT).
const GitHubMark = () => (
  <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

// Parallax as Work slides up over the pinned hero: sets --p (0 to 1, how much
// of the hero's on-screen part Work covers) and --lift (the same in pixels)
// once per frame while scrolling. Hero.css turns those into each layer's speed.
// Also sets --hero-h, so a hero taller than the window (on narrow screens)
// pins by its bottom edge. Nothing runs for visitors who prefer less motion.
function useParallax(heroRef) {
  useEffect(() => {
    const hero = heroRef.current;
    const work = document.getElementById('work');
    if (!hero || !work || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      const height = hero.offsetHeight;
      const visible = Math.min(height, window.innerHeight);
      const p = Math.min(1, Math.max(0, 1 - work.getBoundingClientRect().top / visible));
      hero.style.setProperty('--hero-h', `${height}px`);
      hero.style.setProperty('--p', p.toFixed(4));
      hero.style.setProperty('--lift', `${(p * visible).toFixed(1)}px`);
      hero.toggleAttribute('data-covered', p >= 1);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // The hero's height also changes when its fonts load and the text rewraps.
    const resized = new ResizeObserver(schedule);
    resized.observe(hero);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [heroRef]);
}

const Hero = () => {
  const heroRef = useRef(null);
  useParallax(heroRef);

  return (
    <section id="top" ref={heroRef} className="hero" aria-labelledby="hero-name" data-reveal>
      <div className="container hero-text">
        <h1 id="hero-name" {...follow(0, 'hero-name')}>
          Hi, I’m {profile.shortName}.
        </h1>
        <ul {...follow(1, 'hero-tagline')}>
          {profile.tagline.map((part) => (
            <li key={part}>{part}</li>
          ))}
        </ul>
        <p {...follow(2, 'hero-intro')}>{profile.intro}</p>
        {/* The button, and the status line beside it wherever it sits in the
            words' flow (see Hero.css). */}
        <div className="hero-foot">
          <a {...follow(3, 'hero-button')} href={profile.links.github} target="_blank" rel="noopener noreferrer">
            <GitHubMark />
            GitHub
          </a>
          <p {...follow(4, 'hero-status')}>
            {profile.location}
            <br />
            <strong>{profile.status}</strong>
          </p>
        </div>
      </div>

      {/* Two copies side by side, so sliding by half loops without a seam. */}
      <div className="hero-band" aria-hidden="true">
        <div className="hero-track">
          <span>{WORDS.repeat(4)}</span>
          <span>{WORDS.repeat(4)}</span>
        </div>
      </div>

      <img className="hero-portrait" src={profile.photo} alt={profile.photoAlt} width="1000" height="1000" fetchPriority="high" />
    </section>
  );
};

export default Hero;
