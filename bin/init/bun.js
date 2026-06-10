import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { isCommandAvailable, writeDefaultFiles } from '../utils.js';

export function initBun(currentDir, options) {
  if (isCommandAvailable('bun')) {
    // Run native bun init -y
    execSync('bun init -y', { cwd: currentDir, stdio: 'ignore' });
    
    const packageJsonPath = path.join(currentDir, 'package.json');
    let packageJson = {};
    if (fs.existsSync(packageJsonPath)) {
      packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    }
    
    packageJson.name = options.name;
    packageJson.version = options.version || '1.0.0';
    packageJson.description = options.description || '';
    packageJson.module = options.entryPoint || 'index.ts';
    packageJson.type = options.type || 'module';
    packageJson.scripts = {
      ...(packageJson.scripts || {}),
      test: options.testCommand || 'bun test'
    };
    if (options.keywords && options.keywords.length) {
      packageJson.keywords = options.keywords;
    }
    packageJson.author = options.author || '';
    packageJson.license = options.license || 'MIT';
    if (options.gitRepository) {
      packageJson.repository = {
        type: 'git',
        url: options.gitRepository
      };
    }
    
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
    
    // Rename index.ts if different entry point was chosen
    const entryPoint = options.entryPoint || 'index.ts';
    if (entryPoint !== 'index.ts' && fs.existsSync(path.join(currentDir, 'index.ts'))) {
      const newEntryPath = path.join(currentDir, entryPoint);
      fs.mkdirSync(path.dirname(newEntryPath), { recursive: true });
      fs.renameSync(path.join(currentDir, 'index.ts'), newEntryPath);
    }
    
    writeDefaultFiles({
      currentDir,
      selectedManager: 'bun',
      projectName: options.name,
      description: options.description || '',
      entryPoint,
      testCommand: options.testCommand || 'bun test',
      author: options.author || '',
      license: options.license || 'MIT'
    });
  } else {
    // Fallback manual initialization
    const entryPoint = options.entryPoint || 'index.ts';
    const packageJson = {
      name: options.name,
      version: options.version || '1.0.0',
      description: options.description || '',
      module: entryPoint,
      type: 'module',
      private: true,
      scripts: {
        test: options.testCommand || 'bun test'
      },
      keywords: options.keywords || [],
      author: options.author || '',
      license: options.license || 'MIT',
      devDependencies: {
        "@types/bun": "latest"
      },
      peerDependencies: {
        "typescript": "^5"
      }
    };
    
    if (options.gitRepository) {
      packageJson.repository = {
        type: 'git',
        url: options.gitRepository
      };
    }
    
    fs.writeFileSync(path.join(currentDir, 'package.json'), JSON.stringify(packageJson, null, 2) + '\n');
    
    const tsconfigPath = path.join(currentDir, 'tsconfig.json');
    if (!fs.existsSync(tsconfigPath)) {
      const tsconfig = {
        compilerOptions: {
          lib: ["ESNext"],
          target: "ESNext",
          module: "Preserve",
          moduleDetection: "force",
          jsx: "react-jsx",
          allowJs: true,
          types: ["bun"],
          moduleResolution: "bundler",
          allowImportingTsExtensions: true,
          verbatimModuleSyntax: true,
          noEmit: true,
          strict: true,
          skipLibCheck: true,
          noFallthroughCasesInSwitch: true,
          noUncheckedIndexedAccess: true,
          noImplicitOverride: true
        }
      };
      fs.writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 2) + '\n');
    }
    
    writeDefaultFiles({
      currentDir,
      selectedManager: 'bun',
      projectName: options.name,
      description: options.description || '',
      entryPoint,
      testCommand: options.testCommand || 'bun test',
      author: options.author || '',
      license: options.license || 'MIT'
    });
  }
}
