/**
 * @bunara/core - Foundation package for Bunara framework
 */

// Dependency Injection
export { Container } from './di';
export type { ServiceIdentifier, ServiceDefinition, Container as IContainer } from './types';

// Events
export { EventDispatcher } from './events';
export type { EventListener, EventSubscriber } from './types';

// Hono Integration
export { HonoAppFactory } from './hono';
export type { Hono, Context } from 'hono';

// Types
export type { Constructor, Plugin } from './types';

