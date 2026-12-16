import gsap from 'gsap';

export const physics2dDemos = [
  {
    id: 'phys2d-gravity-fountain',
    title: 'Gravity Fountain Cannon',
    category: 'physics2d',
    plugin: 'Physics2DPlugin',
    difficulty: 'Średni',
    duration: '1.8s',
    tags: ['physics2d', 'gravity', 'fountain'],
    description: 'Fontanna 20 cząsteczek wystrzelonych w górę z losowym kątem i grawitacją obliczaną przez Physics2DPlugin.',
    code: `gsap.to(dots, {
  duration: 1.8,
  physics2D: {
    velocity: 'random(180, 310)',
    angle: 'random(-112, -68)',
    gravity: 440
  },
  opacity: 0,
  stagger: 0.025
});`,
    renderStage(stage) {
      const dots = Array.from({ length: 20 }, (_, i) => `<i class="v2-pdot ${i % 2 ? 'is-alt' : ''}"></i>`).join('');
      stage.innerHTML = `<div class="v2-p2d-stage is-bottom">${dots}<span class="v2-emitter"></span></div>`;
    },
    play(stage) {
      const dots = stage.querySelectorAll('.v2-pdot');
      gsap.set(dots, { x: 0, y: 0, opacity: 1, scale: 1 });
      return gsap.to(dots, {
        duration: 1.65,
        physics2D: {
          velocity: 'random(150, 260)',
          angle: 'random(-116, -64)',
          gravity: 420,
        },
        opacity: 0,
        scale: 0.35,
        stagger: 0.02,
      });
    },
  },
  {
    id: 'phys2d-firework-bloom',
    title: 'Radial Firework Bloom',
    category: 'physics2d',
    plugin: 'Physics2DPlugin',
    difficulty: 'Średni',
    duration: '1.5s',
    tags: ['firework', 'friction', 'radial'],
    description: 'Eksplozja 24 iskier na 360° z tarciem powietrza (friction: 0.05) i lekkim opadaniem grawitacyjnym.',
    code: `gsap.to(sparks, {
  duration: 1.5,
  physics2D: {
    velocity: 'random(80, 210)',
    angle: (i) => i * 15,
    gravity: 130,
    friction: 0.05
  },
  opacity: 0
});`,
    renderStage(stage) {
      const sparks = Array.from({ length: 24 }, (_, i) => `<i class="v2-spark ${i % 3 === 0 ? 'is-gold' : ''}"></i>`).join('');
      stage.innerHTML = `<div class="v2-p2d-stage">${sparks}</div>`;
    },
    play(stage) {
      const sparks = stage.querySelectorAll('.v2-spark');
      gsap.set(sparks, { x: 0, y: -12, opacity: 1, scale: 1.1 });
      return gsap.to(sparks, {
        duration: 1.45,
        physics2D: {
          velocity: 'random(75, 195)',
          angle: (i) => i * 15,
          gravity: 140,
          friction: 0.05,
        },
        opacity: 0,
        scale: 0.2,
      });
    },
  },
  {
    id: 'phys2d-meteor-streak',
    title: 'Diagonal Meteor Shower',
    category: 'physics2d',
    plugin: 'Physics2DPlugin',
    difficulty: 'Łatwy',
    duration: '1.7s',
    tags: ['meteor', 'diagonal', 'shower'],
    description: 'Deszcz 10 ukośnych meteorów przyspieszających z użyciem Physics2DPlugin (acceleration: 260).',
    code: `gsap.to(meteors, {
  duration: 1.1,
  physics2D: {
    velocity: 140,
    angle: 28,
    acceleration: 280,
    accelerationAngle: 28
  },
  stagger: 0.08
});`,
    renderStage(stage) {
      const meteors = Array.from({ length: 8 }, () => '<i class="v2-meteor"></i>').join('');
      stage.innerHTML = `<div class="v2-p2d-stage is-space">${meteors}</div>`;
    },
    play(stage) {
      const meteors = stage.querySelectorAll('.v2-meteor');
      gsap.set(meteors, {
        x: -140,
        y: (i) => -65 + i * 16,
        opacity: 1,
        rotation: 26,
      });
      return gsap.to(meteors, {
        duration: 1.05,
        physics2D: {
          velocity: 160,
          angle: 26,
          acceleration: 300,
          accelerationAngle: 26,
        },
        opacity: 0,
        stagger: 0.09,
      });
    },
  },
  {
    id: 'phys2d-bouncing-spheres',
    title: 'Multi-Mass Drop Spheres',
    category: 'physics2d',
    plugin: 'Physics2DPlugin',
    difficulty: 'Łatwy',
    duration: '1.7s',
    tags: ['bounce', 'gravity', 'spheres'],
    description: 'Zestaw 5 kul spadających pod różną grawitacją i odbijających się elastycznie od dolnej belki.',
    code: `gsap.fromTo(balls,
  { y: -62 },
  { y: 36, duration: 0.9, stagger: 0.1, ease: 'bounce.out' }
);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-drop-floor">
        <span class="v2-sphere s1"></span><span class="v2-sphere s2"></span><span class="v2-sphere s3"></span><span class="v2-sphere s4"></span><span class="v2-sphere s5"></span>
        <div class="v2-floor-line"></div>
      </div>`;
    },
    play(stage) {
      const balls = stage.querySelectorAll('.v2-sphere');
      return gsap
        .timeline()
        .fromTo(
          balls,
          { y: -58, scaleY: 1, scaleX: 1 },
          { y: 34, duration: 0.95, stagger: { each: 0.09, from: 'center' }, ease: 'bounce.out' }
        )
        .to(balls, { x: 'random(-18, 18)', duration: 0.45, ease: 'power2.out' }, 0.4);
    },
  },
  {
    id: 'phys2d-confetti-wind',
    title: 'Crosswind Confetti Drift',
    category: 'physics2d',
    plugin: 'Physics2DPlugin',
    difficulty: 'Średni',
    duration: '2.0s',
    tags: ['wind', 'confetti', 'acceleration'],
    description: 'Konfetti unoszone bocznym wiatrem — Physics2DPlugin łączy grawitację z poziomym przyspieszeniem accelerationAngle.',
    code: `gsap.to(strips, {
  duration: 1.9,
  physics2D: {
    velocity: 'random(70, 140)',
    angle: 'random(-135, -45)',
    gravity: 210,
    acceleration: 140,
    accelerationAngle: 0
  },
  rotation: 'random(-360, 360)'
});`,
    renderStage(stage) {
      const items = Array.from({ length: 18 }, (_, i) => `<i class="v2-ribbon c${i % 4}"></i>`).join('');
      stage.innerHTML = `<div class="v2-p2d-stage">${items}</div>`;
    },
    play(stage) {
      const ribbons = stage.querySelectorAll('.v2-ribbon');
      gsap.set(ribbons, { x: -45, y: 20, opacity: 1, rotation: 0 });
      return gsap.to(ribbons, {
        duration: 1.9,
        physics2D: {
          velocity: 'random(80, 160)',
          angle: 'random(-120, -50)',
          gravity: 220,
          acceleration: 150,
          accelerationAngle: 0,
        },
        rotation: 'random(-320, 320)',
        opacity: 0,
        stagger: 0.025,
      });
    },
  },
  {
    id: 'phys2d-ember-rise',
    title: 'Buoyant Ember Rise',
    category: 'physics2d',
    plugin: 'Physics2DPlugin',
    difficulty: 'Łatwy',
    duration: '2.0s',
    tags: ['embers', 'buoyancy', 'particles'],
    description: 'Ujemna grawitacja (gravity: -160) unosi żarzące się iskry w górę z subtelnym rozproszeniem.',
    code: `gsap.to(embers, {
  duration: 1.8,
  physics2D: {
    velocity: 'random(40, 100)',
    angle: 'random(-110, -70)',
    gravity: -160,
    friction: 0.02
  },
  opacity: 0
});`,
    renderStage(stage) {
      const embers = Array.from({ length: 20 }, () => '<i class="v2-ember"></i>').join('');
      stage.innerHTML = `<div class="v2-p2d-stage is-bottom is-ember">${embers}</div>`;
    },
    play(stage) {
      const embers = stage.querySelectorAll('.v2-ember');
      gsap.set(embers, { x: () => gsap.utils.random(-70, 70), y: 8, opacity: 0.95, scale: 'random(0.6, 1.3)' });
      return gsap.to(embers, {
        duration: 1.75,
        physics2D: {
          velocity: 'random(30, 85)',
          angle: 'random(-112, -68)',
          gravity: -155,
          friction: 0.02,
        },
        opacity: 0,
        scale: 0.2,
        stagger: 0.04,
      });
    },
  },
];
