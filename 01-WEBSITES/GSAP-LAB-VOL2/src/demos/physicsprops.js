import gsap from 'gsap';

export const physicsPropsDemos = [
  {
    id: 'pprops-gyro-ring',
    title: 'Gyroscope Torque Spin',
    category: 'physicsprops',
    plugin: 'PhysicsPropsPlugin',
    difficulty: 'Średni',
    duration: '2.0s',
    tags: ['gyro', 'torque', 'rotation'],
    description: 'Trzy współśrodkowe pierścienie żyroskopu napędzane fizyczną prędkością kątową i tarciem w PhysicsPropsPlugin.',
    code: `gsap.to(outer, {
  duration: 2.0,
  physicsProps: { rotation: { velocity: 420, friction: 0.03 } }
});
gsap.to(inner, {
  duration: 2.0,
  physicsProps: { rotation: { velocity: -540, friction: 0.025 } }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-gyro">
        <span class="v2-gr is-1"></span>
        <span class="v2-gr is-2"></span>
        <span class="v2-gr is-3"></span>
        <em>GYRO</em>
      </div>`;
    },
    play(stage) {
      const rings = stage.querySelectorAll('.v2-gr');
      return gsap
        .timeline()
        .to(rings[0], { duration: 2.0, physicsProps: { rotation: { velocity: 420, friction: 0.03 } } }, 0)
        .to(rings[1], { duration: 2.0, physicsProps: { rotation: { velocity: -540, friction: 0.025 } } }, 0)
        .to(rings[2], { duration: 2.0, physicsProps: { rotation: { velocity: 680, friction: 0.04 } } }, 0);
    },
  },
  {
    id: 'pprops-friction-sled',
    title: 'Dual Friction Race',
    category: 'physicsprops',
    plugin: 'PhysicsPropsPlugin',
    difficulty: 'Łatwy',
    duration: '2.0s',
    tags: ['friction', 'compare', 'velocity'],
    description: 'Porównanie dwóch identycznych rzutów z różnym tarciem (0.015 vs 0.08) — natychmiast widać wpływ parametru friction.',
    code: `gsap.to(ice, {
  duration: 2.0,
  physicsProps: { x: { velocity: 220, friction: 0.015 } }
});
gsap.to(sand, {
  duration: 2.0,
  physicsProps: { x: { velocity: 220, friction: 0.08 } }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-race">
        <div class="v2-lane"><small>ICE 0.015</small><i class="v2-sled is-ice"></i></div>
        <div class="v2-lane"><small>SAND 0.08</small><i class="v2-sled is-sand"></i></div>
      </div>`;
    },
    play(stage) {
      const ice = stage.querySelector('.is-ice');
      const sand = stage.querySelector('.is-sand');
      gsap.set([ice, sand], { x: 0 });
      return gsap
        .timeline()
        .to(ice, { duration: 1.9, physicsProps: { x: { velocity: 190, friction: 0.015 } } }, 0)
        .to(sand, { duration: 1.9, physicsProps: { x: { velocity: 190, friction: 0.08 } } }, 0);
    },
  },
  {
    id: 'pprops-dial-spin',
    title: 'Prize Wheel Coast',
    category: 'physicsprops',
    plugin: 'PhysicsPropsPlugin',
    difficulty: 'Średni',
    duration: '2.2s',
    tags: ['wheel', 'spin', 'coast'],
    description: 'Tarcza sektorowa rozpędzona impulsem rotation velocity i płynnie wytracająca energię pod wpływem tarcia.',
    code: `gsap.to(wheel, {
  duration: 2.2,
  physicsProps: {
    rotation: { velocity: 820, friction: 0.025 }
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-prize-wrap">
        <span class="v2-prize-ptr">▼</span>
        <div class="v2-prize-wheel"></div>
      </div>`;
    },
    play(stage) {
      const wheel = stage.querySelector('.v2-prize-wheel');
      return gsap.to(wheel, {
        duration: 2.2,
        physicsProps: {
          rotation: { velocity: 820, friction: 0.025 },
        },
      });
    },
  },
  {
    id: 'pprops-pendulum-kick',
    title: 'Accelerated Launch Bar',
    category: 'physicsprops',
    plugin: 'PhysicsPropsPlugin',
    difficulty: 'Średni',
    duration: '1.6s',
    tags: ['acceleration', 'thrust', 'bar'],
    description: 'Kapsuła z rosnącym przyspieszeniem (acceleration: 340) pokazująca różnicę między stałą prędkością a ciągiem.',
    code: `gsap.to(pod, {
  duration: 1.2,
  physicsProps: {
    x: { velocity: 15, acceleration: 260 }
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-thrust-track">
        <div class="v2-pod">BOOST →</div>
        <span class="v2-thrust-glow"></span>
      </div>`;
    },
    play(stage) {
      const pod = stage.querySelector('.v2-pod');
      const glow = stage.querySelector('.v2-thrust-glow');
      gsap.set(pod, { x: -95 });
      gsap.set(glow, { scaleX: 0, opacity: 0.4 });
      return gsap
        .timeline()
        .to(pod, { duration: 1.15, physicsProps: { x: { velocity: 14, acceleration: 270 } } }, 0)
        .to(glow, { scaleX: 1, opacity: 1, duration: 0.85, ease: 'power2.in' }, 0)
        .to(glow, { opacity: 0, duration: 0.35 }, 0.9);
    },
  },
  {
    id: 'pprops-speed-needle',
    title: 'Analog Tachometer Surge',
    category: 'physicsprops',
    plugin: 'PhysicsPropsPlugin',
    difficulty: 'Łatwy',
    duration: '1.8s',
    tags: ['gauge', 'needle', 'rpm'],
    description: 'Wskazówka obrotomierza z bezwładnością przyspieszająca ku czerwonej strefie i opadająca po odpuszczeniu gazu.',
    code: `gsap.timeline()
  .to(needle, { rotation: 112, duration: 0.7, ease: 'power3.in' })
  .to(needle, { rotation: 84, duration: 0.25, ease: 'rough' })
  .to(needle, { rotation: -108, duration: 0.9, ease: 'power2.out' });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-tacho">
        <div class="v2-tacho-arc"></div>
        <div class="v2-tacho-needle"></div>
        <span class="v2-tacho-label">RPM</span>
      </div>`;
    },
    play(stage) {
      const needle = stage.querySelector('.v2-tacho-needle');
      return gsap
        .timeline()
        .fromTo(needle, { rotation: -110 }, { rotation: 110, duration: 0.65, ease: 'power3.in' })
        .to(needle, { rotation: 96, duration: 0.14, yoyo: true, repeat: 3, ease: 'sine.inOut' })
        .to(needle, { rotation: -110, duration: 0.85, ease: 'power2.out' });
    },
  },
  {
    id: 'pprops-coin-tumble',
    title: '3D Coin Toss Tumble',
    category: 'physicsprops',
    plugin: 'PhysicsPropsPlugin',
    difficulty: 'Średni',
    duration: '1.8s',
    tags: ['coin', '3d', 'rotationX'],
    description: 'Podrzut monety łączący parabolę wysokości (y) z wirowaniem rotationX opartym o PhysicsPropsPlugin.',
    code: `gsap.timeline()
  .to(coin, { y: -62, duration: 0.45, ease: 'power2.out' })
  .to(coin, { y: 0, duration: 0.65, ease: 'bounce.out' })
  .to(coin, { duration: 1.4, physicsProps: { rotationX: { velocity: 1200, friction: 0.03 } } }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-coin-stage">
        <div class="v2-coin-shadow"></div>
        <div class="v2-coin">V2</div>
      </div>`;
    },
    play(stage) {
      const coin = stage.querySelector('.v2-coin');
      const shadow = stage.querySelector('.v2-coin-shadow');
      return gsap
        .timeline()
        .fromTo(coin, { y: 0, rotationX: 0 }, { y: -60, duration: 0.45, ease: 'power2.out' }, 0)
        .to(coin, { y: 0, duration: 0.65, ease: 'bounce.out' }, 0.45)
        .to(coin, { duration: 1.25, physicsProps: { rotationX: { velocity: 1080, friction: 0.02 } } }, 0)
        .to(shadow, { scale: 0.45, opacity: 0.25, duration: 0.45, ease: 'power2.out' }, 0)
        .to(shadow, { scale: 1, opacity: 0.7, duration: 0.65, ease: 'bounce.out' }, 0.45);
    },
  },
];
