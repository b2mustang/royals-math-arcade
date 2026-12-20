import {launchOrders} from './orders-game.mjs';
import {JESTER_CHAPTERS} from './jester-levels.mjs';

// The Jester's Mix-up: a debugging game on Royal Orders' board. Each room starts with the jester's program, which
// almost works; the player runs it, finds what goes wrong and fixes it in as few changes as they can.
const JESTER = {chapters:JESTER_CHAPTERS, title:'The Jester’s <span>Mix-up</span>', debug:true,
  keys:{chapter:'kh-royals-jesters-mixup-chapter-v1', best:'kh-royals-jesters-mixup-best-v1'}};

export function launchQuest(container, quest, callbacks) {
  return launchOrders(container, quest, callbacks, JESTER);
}
