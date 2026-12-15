import { InjectionToken } from '@angular/core';

import { Random } from '../engine/computer';
import { COMPUTERS } from '../engine/computers';
import { Move, Position } from '../engine/rules';
import { Difficulty, Game } from '../settings/new-game-settings';
import type { ComputerReply, ComputerRequest } from './messages';

/**
 * The Computer opponent (A2, ADR-0004): given a position, the Game and the Difficulty, it answers
 * with a legal Move for the player to move, its Curve as a polyline. Asynchronous, so it can think
 * in a Web Worker; tests inject a synchronous, seeded one.
 */
export interface Computer {
  /** A legal Move on `board`; rejects only when there is none (the game is over). */
  move(board: Position, game: Game, difficulty: Difficulty | null): Promise<Move>;
}

/** The Computer the app plays against: in a Web Worker where the platform has one. */
export const COMPUTER = new InjectionToken<Computer>('computer', {
  providedIn: 'root',
  factory: () => (typeof Worker === 'undefined' ? inlineComputer() : new WorkerComputer()),
});

/** The least time the Computer takes over a Move, in ms, so that its answer never feels abrupt. */
export const COMPUTER_PAUSE = new InjectionToken<number>('computer pause', {
  providedIn: 'root',
  factory: () => 700,
});

/** A Computer that thinks on the calling thread, with the given random source (tests seed it). */
export function inlineComputer(random: Random = Math.random): Computer {
  return {
    move: async (board, game, difficulty) => COMPUTERS[game](board, difficulty, random),
  };
}

/** A Computer that thinks in a Web Worker, started on its first Move. */
class WorkerComputer implements Computer {
  private worker: Worker | null = null;
  private nextId = 0;
  private readonly waiting = new Map<
    number,
    { resolve: (move: Move) => void; reject: (error: Error) => void }
  >();

  move(board: Position, game: Game, difficulty: Difficulty | null): Promise<Move> {
    const worker = (this.worker ??= this.start());
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.waiting.set(id, { resolve, reject });
      const request: ComputerRequest = { id, board, game, difficulty };
      worker.postMessage(request);
    });
  }

  private start(): Worker {
    const worker = new Worker(new URL('./computer.worker', import.meta.url), { type: 'module' });
    worker.addEventListener('message', ({ data }: MessageEvent<ComputerReply>) => {
      const waiting = this.waiting.get(data.id);
      this.waiting.delete(data.id);
      if ('move' in data) {
        waiting?.resolve(data.move);
      } else {
        waiting?.reject(new Error(data.error));
      }
    });
    worker.addEventListener('error', (event) => {
      const error = new Error(event.message || 'The Computer stopped');
      this.waiting.forEach(({ reject }) => reject(error));
      this.waiting.clear();
      this.worker = null;
    });
    return worker;
  }
}
