import { textDemos } from '../demos/text.js';
import { scrollDemos } from '../demos/scroll.js';
import { motionDemos } from '../demos/motion.js';
import { svgDemos } from '../demos/svg.js';
import { buttonDemos } from '../demos/buttons.js';
import { imageDemos } from '../demos/image.js';
import { staggerDemos } from '../demos/stagger.js';
import { physicsDemos } from '../demos/physics.js';

export const DEMOS = [
  ...textDemos,
  ...scrollDemos,
  ...motionDemos,
  ...svgDemos,
  ...buttonDemos,
  ...imageDemos,
  ...staggerDemos,
  ...physicsDemos,
];

export const DEMO_MAP = new Map(DEMOS.map((d) => [d.id, d]));
