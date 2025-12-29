import type { ServiceIdentifier, ServiceDefinition, Container as IContainer } from '../types';

/**
 * Dependency Injection Container
 */
export class Container implements IContainer {
  private services = new Map<ServiceIdentifier, ServiceDefinition>();
  private instances = new Map<ServiceIdentifier, any>();

  /**
   * Register a service with the container
   */
  register<T>(
    identifier: ServiceIdentifier<T>,
    factory: (...args: any[]) => T,
    options?: { singleton?: boolean; dependencies?: ServiceIdentifier[] }
  ): void {
    const definition: ServiceDefinition<T> = {
      identifier,
      factory,
      singleton: options?.singleton ?? true,
      dependencies: options?.dependencies ?? [],
    };

    this.services.set(identifier, definition);
  }

  /**
   * Register an instance directly
   */
  registerInstance<T>(identifier: ServiceIdentifier<T>, instance: T): void {
    this.instances.set(identifier, instance);
  }

  /**
   * Get a service from the container
   */
  get<T>(identifier: ServiceIdentifier<T>): T {
    // Check if instance already exists
    if (this.instances.has(identifier)) {
      return this.instances.get(identifier) as T;
    }

    const definition = this.services.get(identifier);
    if (!definition) {
      throw new Error(`Service not found: ${identifier.name || 'unknown'}`);
    }

    // Resolve dependencies
    const dependencies = (definition.dependencies || []).map((dep) => this.get(dep));

    // Create instance
    if (!definition.factory) {
      throw new Error(`No factory defined for service: ${identifier.name || 'unknown'}`);
    }

    const instance = definition.factory(...dependencies);

    // Store instance if singleton
    if (definition.singleton) {
      this.instances.set(identifier, instance);
    }

    return instance as T;
  }

  /**
   * Check if a service is registered
   */
  has(identifier: ServiceIdentifier): boolean {
    return this.services.has(identifier) || this.instances.has(identifier);
  }

  /**
   * Clear all services and instances
   */
  clear(): void {
    this.services.clear();
    this.instances.clear();
  }
}

