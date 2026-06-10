import fs from 'fs';
import path from 'path';
import { writeDefaultFiles } from '../utils.js';

export function initDeno(currentDir, options) {
  const denoConfig = {
    name: options.name,
    version: options.version || '1.0.0',
    exports: options.entryPoint || './main.ts',
    tasks: {
      dev: `deno run --watch ${options.entryPoint || './main.ts'}`,
      test: options.testCommand || 'deno test'
    },
    license: options.license || 'MIT',
    imports: {}
  };

  if (options.description) {
    denoConfig.description = options.description;
  }

  fs.writeFileSync(path.join(currentDir, 'deno.json'), JSON.stringify(denoConfig, null, 2) + '\n');

  writeDefaultFiles({
    currentDir,
    selectedManager: 'deno',
    projectName: options.name,
    description: options.description || '',
    entryPoint: options.entryPoint || './main.ts',
    testCommand: options.testCommand || 'deno test',
    author: options.author || '',
    license: options.license || 'MIT'
  });
}
