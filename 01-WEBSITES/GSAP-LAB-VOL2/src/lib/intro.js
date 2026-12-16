import gsap from 'gsap';

const SEEN_KEY = 'gsap-lab-vol2-intro-seen';

export function createIntroController({
  curtain,
  barsEl,
  titleEl,
  counterEl,
  fillEl,
  skipBtn,
  prefersReducedMotion,
}) {
  let tl = null;
  let active = false;

  const headline = 'PHYSICS ENGINE V2';
  titleEl.innerHTML = [...headline]
    .map((ch) =>
      ch === ' '
        ? '<span class="intro-char intro-char--space">&nbsp;</span>'
        : `<span class="intro-char">${ch}</span>`
    )
    .join('');

  function finish() {
    if (tl) {
      tl.kill();
      tl = null;
    }
    active = false;
    curtain.hidden = true;
    document.body.classList.remove('intro-locked');
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  function skip() {
    if (!active) return;
    if (tl) tl.kill();
    gsap.to(curtain, {
      opacity: 0,
      duration: 0.25,
      ease: 'power2.out',
      onComplete: () => {
        gsap.set(curtain, { opacity: 1 });
        finish();
      },
    });
  }

  function play({ force = false } = {}) {
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    if (!force) {
      try {
        if (sessionStorage.getItem(SEEN_KEY) === '1') {
          finish();
          return;
        }
      } catch {
        // Play anyway
      }
    }

    active = true;
    curtain.hidden = false;
    document.body.classList.add('intro-locked');
    gsap.set(curtain, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });

    const chars = titleEl.querySelectorAll('.intro-char');
    const bars = barsEl.querySelectorAll('span');
    const counter = { val: 0 };

    if (tl) tl.kill();
    tl = gsap.timeline({ onComplete: finish });
    tl.fromTo(
      bars,
      { scaleY: 0.08, opacity: 0.3 },
      { scaleY: 1, opacity: 1, duration: 0.55, stagger: { each: 0.05, from: 'center' }, ease: 'power3.out' }
    )
      .fromTo(
        chars,
        { y: 42, opacity: 0, rotationZ: -8 },
        { y: 0, opacity: 1, rotationZ: 0, duration: 0.52, stagger: 0.025, ease: 'back.out(1.7)' },
        0.12
      )
      .fromTo(
        fillEl,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 1.05, ease: 'power2.inOut' },
        0.1
      )
      .to(
        counter,
        {
          val: 100,
          duration: 1.05,
          ease: 'power2.inOut',
          onUpdate: () => {
            counterEl.textContent = `${String(Math.round(counter.val)).padStart(3, '0')}%`;
          },
        },
        0.1
      )
      .to(curtain, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.55,
        ease: 'expo.inOut',
      });
  }

  skipBtn.addEventListener('click', skip);

  return {
    play,
    skip,
    isActive: () => active,
  };
}
