import gsap from 'gsap';

export function createIntroController({ curtain, titleEl, counterEl, fillEl, statusEl, skipBtn, prefersReducedMotion }) {
  let ctx = null;
  let active = false;

  const statuses = [
    'INICJALIZACJA SILNIKA…',
    'ŁADOWANIE SCROLLTRIGGER…',
    'KOMPILACJA 45 DEMONSTRACJI…',
    'GOTOWE.',
  ];

  function finish() {
    if (!active && curtain.hidden) return;
    active = false;
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    curtain.hidden = true;
    document.body.classList.remove('intro-locked');
    try {
      sessionStorage.setItem('gsap-lab-2027-intro-seen', '1');
    } catch {
      // Ignore storage errors
    }
  }

  function play({ force = false } = {}) {
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    if (!force) {
      try {
        if (sessionStorage.getItem('gsap-lab-2027-intro-seen') === '1') {
          finish();
          return;
        }
      } catch {
        // Proceed with intro
      }
    }

    if (ctx) ctx.revert();
    active = true;
    curtain.hidden = false;
    document.body.classList.add('intro-locked');

    const rawText = 'GSAP LAB 2027';
    titleEl.innerHTML = [...rawText]
      .map((ch) => (ch === ' ' ? '<span class="intro-char intro-char--space">&nbsp;</span>' : `<span class="intro-char">${ch}</span>`))
      .join('');

    const progress = { value: 0 };
    gsap.set(curtain, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
    gsap.set(fillEl, { scaleX: 0, transformOrigin: 'left center' });
    counterEl.textContent = '00%';
    statusEl.textContent = statuses[0];

    ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: finish,
      });

      tl.fromTo(
        '.intro-ring-arc',
        { strokeDashoffset: 239 },
        { strokeDashoffset: 0, duration: 0.9, ease: 'power3.inOut' },
        0
      )
        .fromTo(
          '.intro-arrow',
          { opacity: 0, scale: 0.5, transformOrigin: 'center center' },
          { opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.9)' },
          0.35
        )
        .fromTo(
          '.intro-char',
          { yPercent: 115, opacity: 0, rotateX: -75 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.65,
            stagger: 0.032,
            ease: 'power4.out',
          },
          0.18
        )
        .to(
          progress,
          {
            value: 100,
            duration: 1.25,
            ease: 'power2.inOut',
            onUpdate: () => {
              const v = Math.round(progress.value);
              counterEl.textContent = `${String(v).padStart(2, '0')}%`;
              gsap.set(fillEl, { scaleX: progress.value / 100 });
              const idx = v >= 95 ? 3 : v >= 60 ? 2 : v >= 28 ? 1 : 0;
              statusEl.textContent = statuses[idx];
            },
          },
          0.15
        )
        .to(
          '.intro-curtain__inner',
          { y: -32, opacity: 0, duration: 0.35, ease: 'power3.in' },
          '+=0.08'
        )
        .to(
          curtain,
          { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.55, ease: 'power4.inOut' },
          '-=0.14'
        );
    }, curtain);
  }

  function skip() {
    if (!active) return;
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    gsap.to(curtain, {
      opacity: 0,
      duration: 0.22,
      onComplete: finish,
    });
  }

  skipBtn.addEventListener('click', skip);

  return {
    play,
    skip,
    isActive: () => active,
  };
}
