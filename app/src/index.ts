import 'reflect-metadata';
import { bootstrap } from './bootstrap';
import { appConfig } from './config/app';

const app = bootstrap();

console.log(`🚀 Bunara Bookshop API starting on port ${appConfig.port}`);

Bun.serve({
  port: appConfig.port,
  fetch: app.fetch,
});

console.log(`Server running at http://localhost:${appConfig.port}`);

