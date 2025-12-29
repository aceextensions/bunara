/**
 * Shared types and interfaces for Bunara framework
 */

export type Constructor<T = {}> = new (...args: any[]) => T;

export interface ServiceIdentifier<T = any> {
  (): T;
  readonly name?: string;
}

export interface ServiceDefinition<T = any> {
  identifier: ServiceIdentifier<T>;
  factory?: (...args: any[]) => T;
  instance?: T;
  singleton?: boolean;
  dependencies?: ServiceIdentifier[];
}

export interface EventListener<T = any> {
  (event: T): void | Promise<void>;
}

export interface EventSubscriber {
  getSubscribedEvents(): Array<{
    event: string;
    method: string;
    priority?: number;
  }>;
}

export interface Plugin {
  name: string;
  version: string;
  install(container: Container): void;
}

export interface Container {
  register<T>(identifier: ServiceIdentifier<T>, factory: (...args: any[]) => T, options?: { singleton?: boolean; dependencies?: ServiceIdentifier[] }): void;
  get<T>(identifier: ServiceIdentifier<T>): T;
  has(identifier: ServiceIdentifier): boolean;
  registerInstance<T>(identifier: ServiceIdentifier<T>, instance: T): void;
}

