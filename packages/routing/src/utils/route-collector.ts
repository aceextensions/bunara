import type { Hono } from 'hono';
import { RouteTracker } from './route-tracker';

export interface RouteInfo {
  method: string;
  path: string;
}

/**
 * Route Collector
 * Collects information about registered routes
 * Uses RouteTracker to get tracked routes
 */
export class RouteCollector {
  /**
   * Get all tracked routes
   */
  static getRoutes(): RouteInfo[] {
    return RouteTracker.getRoutes();
  }

  /**
   * Get routes grouped by path
   */
  static getRoutesGrouped(): Record<string, string[]> {
    return RouteTracker.getRoutesGrouped();
  }

  /**
   * Format routes for API documentation
   */
  static formatRoutesForApi(): Record<string, string[]> {
    return RouteTracker.formatRoutesForApi();
  }
}

