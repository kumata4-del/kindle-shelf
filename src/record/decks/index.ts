import type { DeckId } from '../../core/prefs.ts';
import type { DeckKind } from './kit.ts';
import walnut from './walnut.ts';
import silver from './silver.ts';
import halo from './halo.ts';
import astral from './astral.ts';
import skeleton from './skeleton.ts';

export const DECKS: Record<DeckId, DeckKind> = { walnut, silver, halo, astral, skeleton };
