import { Hono } from 'hono';
import type { Context } from 'hono';

/**
 * Hono App Factory
 * Creates and configures Hono app instances
 */
export class HonoAppFactory {
  /**
   * Create a new Hono app instance
   */
  static create<Env = any>(options?: {
    strict?: boolean;
    router?: 'SmartRouter' | 'RegExpRouter' | 'TrieRouter';
  }): Hono<Env> {
    return new Hono(options);
  }

  /**
   * Create a Hono app with default configuration
   */
  static createDefault<Env = any>(): Hono<Env> {
    return new Hono();
  }
}

export type { Hono, Context };

