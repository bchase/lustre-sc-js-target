// Entry point for the server - avoids circular dependencies

import { startServer } from './http_server.mjs';

console.log('Starting Lustre Server Component Counter...');
startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
