import { main } from './dist/index.js';

main().catch((error) => {
  console.error('[schedule-generator-be] Failed to start:', error);
  process.exit(1);
});
