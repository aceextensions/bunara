import type { Context, Next } from 'hono';

export interface SecurityHeadersOptions {
  contentSecurityPolicy?: string;
  xssProtection?: boolean;
  frameOptions?: 'DENY' | 'SAMEORIGIN';
  contentTypeOptions?: boolean;
  referrerPolicy?: string;
  strictTransportSecurity?: {
    maxAge: number;
    includeSubDomains?: boolean;
    preload?: boolean;
  };
}

/**
 * Security Headers Middleware
 * OWASP-aligned security headers
 */
export function securityHeaders(options: SecurityHeadersOptions = {}) {
  const {
    contentSecurityPolicy = "default-src 'self'",
    xssProtection = true,
    frameOptions = 'DENY',
    contentTypeOptions = true,
    referrerPolicy = 'strict-origin-when-cross-origin',
    strictTransportSecurity,
  } = options;

  return async (c: Context, next: Next) => {
    // Content Security Policy
    c.header('Content-Security-Policy', contentSecurityPolicy);

    // XSS Protection
    if (xssProtection) {
      c.header('X-XSS-Protection', '1; mode=block');
    }

    // Frame Options
    c.header('X-Frame-Options', frameOptions);

    // Content Type Options
    if (contentTypeOptions) {
      c.header('X-Content-Type-Options', 'nosniff');
    }

    // Referrer Policy
    c.header('Referrer-Policy', referrerPolicy);

    // Strict Transport Security
    if (strictTransportSecurity) {
      let hsts = `max-age=${strictTransportSecurity.maxAge}`;
      if (strictTransportSecurity.includeSubDomains) {
        hsts += '; includeSubDomains';
      }
      if (strictTransportSecurity.preload) {
        hsts += '; preload';
      }
      c.header('Strict-Transport-Security', hsts);
    }

    await next();
  };
}

