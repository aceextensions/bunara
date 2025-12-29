import type { EventListener, EventSubscriber } from '../types';

/**
 * Event Dispatcher for handling application events
 */
export class EventDispatcher {
  private listeners = new Map<string, Array<{ listener: EventListener; priority: number }>>();
  private subscribers: EventSubscriber[] = [];

  /**
   * Add an event listener
   */
  on<T = any>(event: string, listener: EventListener<T>, priority: number = 0): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }

    const listeners = this.listeners.get(event)!;
    listeners.push({ listener, priority });
    
    // Sort by priority (higher priority first)
    listeners.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Remove an event listener
   */
  off<T = any>(event: string, listener: EventListener<T>): void {
    const listeners = this.listeners.get(event);
    if (!listeners) return;

    const index = listeners.findIndex((l) => l.listener === listener);
    if (index !== -1) {
      listeners.splice(index, 1);
    }
  }

  /**
   * Dispatch an event
   */
  async dispatch<T = any>(event: string, payload: T): Promise<void> {
    const listeners = this.listeners.get(event);
    if (!listeners || listeners.length === 0) return;

    for (const { listener } of listeners) {
      await listener(payload);
    }
  }

  /**
   * Add an event subscriber
   */
  addSubscriber(subscriber: EventSubscriber): void {
    this.subscribers.push(subscriber);
    const events = subscriber.getSubscribedEvents();

    for (const { event, method, priority = 0 } of events) {
      const listener = (subscriber as any)[method].bind(subscriber);
      this.on(event, listener, priority);
    }
  }

  /**
   * Remove an event subscriber
   */
  removeSubscriber(subscriber: EventSubscriber): void {
    const index = this.subscribers.indexOf(subscriber);
    if (index !== -1) {
      this.subscribers.splice(index, 1);
    }
  }

  /**
   * Clear all listeners
   */
  clear(): void {
    this.listeners.clear();
    this.subscribers = [];
  }
}

