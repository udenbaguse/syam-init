import { initNpm } from './npm.js';
import { initPnpm } from './pnpm.js';
import { initYarn } from './yarn.js';
import { initBun } from './bun.js';
import { initDeno } from './deno.js';

export function initializeProject(manager, currentDir, options) {
  switch (manager.toLowerCase()) {
    case 'npm':
      initNpm(currentDir, options);
      break;
    case 'pnpm':
      initPnpm(currentDir, options);
      break;
    case 'yarn':
      initYarn(currentDir, options);
      break;
    case 'bun':
      initBun(currentDir, options);
      break;
    case 'deno':
      initDeno(currentDir, options);
      break;
    default:
      throw new Error(`Unsupported package manager: ${manager}`);
  }
}
