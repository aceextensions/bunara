export interface RouteInfo {
  method: string;
  path: string;
}

/**
 * Route Tracker
 * Tracks routes as they are registered
 */
export class RouteTracker {
  private static routes: RouteInfo[] = [];

  /**
   * Track a route
   */
  static track(method: string, path: string): void {
    this.routes.push({ method: method.toUpperCase(), path });
  }

  /**
   * Get all tracked routes
   */
  static getRoutes(): RouteInfo[] {
    return [...this.routes];
  }

  /**
   * Get routes grouped by path
   */
  static getRoutesGrouped(): Record<string, string[]> {
    const grouped: Record<string, string[]> = {};

    this.routes.forEach((route) => {
      if (!grouped[route.path]) {
        grouped[route.path] = [];
      }
      if (!grouped[route.path].includes(route.method)) {
        grouped[route.path].push(route.method);
      }
    });

    return grouped;
  }

  /**
   * Format routes for API documentation
   */
  static formatRoutesForApi(): Record<string, string[]> {
    return this.getRoutesGrouped();
  }

  /**
   * Clear all tracked routes
   */
  static clear(): void {
    this.routes = [];
  }
}

