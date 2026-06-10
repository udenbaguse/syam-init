import fs from 'fs';
import path from 'path';
import { writeDefaultFiles } from '../utils.js';

export function initYarn(currentDir, options) {
  const packageJson = {
    name: options.name,
    version: options.version || '1.0.0',
    description: options.description || '',
    main: options.entryPoint || 'index.js',
    type: options.type || 'module',
    scripts: {
      test: options.testCommand || 'echo "Error: no test specified" && exit 1'
    },
    keywords: options.keywords || [],
    author: options.author || '',
    license: options.license || 'MIT'
  };

  if (options.gitRepository) {
    packageJson.repository = {
      type: 'git',
      url: options.gitRepository
    };
  }

  fs.writeFileSync(path.join(currentDir, 'package.json'), JSON.stringify(packageJson, null, 2) + '\n');

  writeDefaultFiles({
    currentDir,
    selectedManager: 'yarn',
    projectName: options.name,
    description: options.description || '',
    entryPoint: options.entryPoint || 'index.js',
    testCommand: options.testCommand || 'echo "Error: no test specified" && exit 1',
    author: options.author || '',
    license: options.license || 'MIT'
  });
}
