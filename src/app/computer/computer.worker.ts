/// <reference lib="webworker" />

/**
 * The Computer's Web Worker (ADR-0004): it chooses and routes Moves off the main thread, so the
 * board and menus stay responsive while it thinks.
 */

import { computerMove } from '../engine/computer';
import type { ComputerReply, ComputerRequest } from './messages';

addEventListener('message', ({ data }: MessageEvent<ComputerRequest>) => {
  let reply: ComputerReply;
  try {
    reply = { id: data.id, move: computerMove(data.board, data.difficulty, Math.random) };
  } catch (error) {
    reply = { id: data.id, error: String(error) };
  }
  postMessage(reply);
});
