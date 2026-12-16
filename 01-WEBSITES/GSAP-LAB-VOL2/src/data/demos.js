import { draggableDemos } from '../demos/draggable.js';
import { inertiaDemos } from '../demos/inertia.js';
import { observerDemos } from '../demos/observer.js';
import { physics2dDemos } from '../demos/physics2d.js';
import { physicsPropsDemos } from '../demos/physicsprops.js';
import { easesDemos } from '../demos/eases.js';
import { scrollToDemos } from '../demos/scrollto.js';
import { transitionsDemos } from '../demos/transitions.js';

export const DEMOS = [
  ...draggableDemos,
  ...inertiaDemos,
  ...observerDemos,
  ...physics2dDemos,
  ...physicsPropsDemos,
  ...easesDemos,
  ...scrollToDemos,
  ...transitionsDemos,
];

export const DEMO_MAP = new Map(DEMOS.map((d) => [d.id, d]));
