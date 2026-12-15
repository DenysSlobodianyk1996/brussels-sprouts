/** Each Game's engine, by the Game's name. Pure TypeScript, no Angular (ADR-0003). */

import { brussels } from './brussels';
import { Position, Rules } from './rules';
import { sprouts } from './sprouts';

export const RULES: Record<'sprouts' | 'brussels', Rules<Position>> = { sprouts, brussels };
