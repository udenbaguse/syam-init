#!/usr/bin/env node

import { intro, outro, select, text, confirm, isCancel, spinner } from '@clack/prompts';
import color from 'picocolors';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { isCommandAvailable } from './utils.js';
import { initializeProject } from './init/init.js';

// Helper to cancel cleanly on Ctrl+C
function handleCancel(value) {
  if (isCancel(value)) {
    outro(color.red('Operation cancelled.'));
    process.exit(0);
  }
  return value;
}

// Helper to get git config values
function getGitConfig(key) {
  try {
    return execSync(`git config --get ${key}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch (e) {
    return '';
  }
}

// CLI helper
function showHelp() {
  console.log(`
${color.bold('Syam Init CLI')}
Custom project initializer supporting npm, pnpm, yarn, deno, and bun.

${color.bold('Usage:')}
  ${color.cyan('syam init')}                      Interactive wizard to initialize a project
  ${color.cyan('syam init <manager>')}            Interactive wizard using the specified package manager
  ${color.cyan('syam init -y')}                   Quick init with default configurations (ESModule by default)
  ${color.cyan('syam init <manager> -y')}         Quick init using specified package manager and defaults

${color.bold('Managers:')}
  npm, pnpm, yarn, deno, bun
`);
}

async function run() {
  const args = process.argv.slice(2);

  // If no arguments or first argument is not 'init', or help is requested
  if (args.length === 0 || args[0] !== 'init' || args.includes('--help') || args.includes('-h')) {
    showHelp();
    process.exit(0);
  }

  // Parse arguments
  const managers = ['npm', 'pnpm', 'yarn', 'deno', 'bun'];
  
  // Find if a manager is specified (excluding flags starting with -)
  const managerArg = args.slice(1).find(arg => !arg.startsWith('-') && managers.includes(arg));
  const isYes = args.includes('-y') || args.includes('--yes');

  // Let's get defaults
  const currentDir = process.cwd();
  const dirName = path.basename(currentDir);
  const defaultProjectName = dirName.toLowerCase().replace(/[^a-z0-9-_]/g, '');

  const gitUser = getGitConfig('user.name');
  const gitEmail = getGitConfig('user.email');
  const gitAuthor = gitUser && gitEmail ? `${gitUser} <${gitEmail}>` : (gitUser || '');
  const gitRepoUrl = getGitConfig('remote.origin.url');

  // If yes (-y), we do auto-init
  if (isYes) {
    let selectedManager = managerArg;
    
    // Auto detect manager if not specified
    if (!selectedManager) {
      if (fs.existsSync(path.join(currentDir, 'package-lock.json'))) {
        selectedManager = 'npm';
      } else if (fs.existsSync(path.join(currentDir, 'pnpm-lock.yaml'))) {
        selectedManager = 'pnpm';
      } else if (fs.existsSync(path.join(currentDir, 'yarn.lock'))) {
        selectedManager = 'yarn';
      } else if (fs.existsSync(path.join(currentDir, 'bun.lockb')) || fs.existsSync(path.join(currentDir, 'bun.lock'))) {
        selectedManager = 'bun';
      } else if (fs.existsSync(path.join(currentDir, 'deno.json')) || fs.existsSync(path.join(currentDir, 'deno.lock'))) {
        selectedManager = 'deno';
      } else {
        selectedManager = 'npm'; // Default fallback
      }
    }

    const s = spinner();
    s.start(`Quick initializing project with ${color.cyan(selectedManager)}...`);

    try {
      const isBun = selectedManager === 'bun';
      const isDeno = selectedManager === 'deno';
      const options = {
        name: defaultProjectName,
        version: '1.0.0',
        description: '',
        entryPoint: isDeno ? './main.ts' : (isBun ? 'index.ts' : 'index.js'),
        type: 'module',
        testCommand: isDeno ? 'deno test' : (isBun ? 'bun test' : 'echo "Error: no test specified" && exit 1'),
        author: gitAuthor,
        license: 'MIT',
        gitRepository: gitRepoUrl
      };

      initializeProject(selectedManager, currentDir, options);
      s.stop(`Initialized project successfully for ${color.cyan(selectedManager)}!`);
    } catch (err) {
      s.stop(color.red('Failed to initialize project.'));
      console.error(err);
      process.exit(1);
    }
    process.exit(0);
  }

  // Interactive flow
  intro(`${color.bgCyan(color.black(' syam init '))}`);

  // 1. Select manager
  let selectedManager = managerArg;
  if (!selectedManager) {
    selectedManager = handleCancel(await select({
      message: 'Which package manager do you want to use?',
      options: [
        { value: 'npm', label: 'npm' },
        { value: 'pnpm', label: 'pnpm' },
        { value: 'yarn', label: 'yarn' },
        { value: 'deno', label: 'deno' },
        { value: 'bun', label: 'bun' }
      ]
    }));
  } else {
    // Show user we are using their specified manager
    console.log(`${color.gray('│')}  Using package manager: ${color.cyan(selectedManager)}`);
  }

  // 2. Package Name
  const name = handleCancel(await text({
    message: 'Package name:',
    placeholder: defaultProjectName,
    initialValue: defaultProjectName,
    validate(val) {
      if (selectedManager !== 'deno' && val.length > 0) {
        const nameRegex = /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
        if (!nameRegex.test(val)) {
          return 'Invalid package name format for npm.';
        }
      }
    }
  }));

  // 3. Version
  const version = handleCancel(await text({
    message: 'Version:',
    placeholder: '1.0.0',
    initialValue: '1.0.0'
  }));

  // 4. Description
  const description = handleCancel(await text({
    message: 'Description:',
    placeholder: '',
    initialValue: ''
  }));

  // 5. Entry point
  const defaultEntry = selectedManager === 'deno' ? './main.ts' : (selectedManager === 'bun' ? 'index.ts' : 'index.js');
  const entryPoint = handleCancel(await text({
    message: selectedManager === 'deno' ? 'Exports entry point:' : 'Entry point:',
    placeholder: defaultEntry,
    initialValue: defaultEntry
  }));

  // 6. Test command
  const defaultTest = selectedManager === 'deno' 
    ? 'deno test' 
    : (selectedManager === 'bun' ? 'bun test' : 'echo "Error: no test specified" && exit 1');
  const testCommand = handleCancel(await text({
    message: 'Test command:',
    placeholder: defaultTest,
    initialValue: defaultTest
  }));

  // 7. Git repository
  const gitRepository = handleCancel(await text({
    message: 'Git repository:',
    placeholder: gitRepoUrl,
    initialValue: gitRepoUrl
  }));

  // 8. Keywords
  const keywordsInput = handleCancel(await text({
    message: 'Keywords:',
    placeholder: '',
    initialValue: ''
  }));
  const keywords = keywordsInput
    ? keywordsInput.split(/[\s,]+/).filter(Boolean)
    : [];

  // 9. Author
  const author = handleCancel(await text({
    message: 'Author:',
    placeholder: gitAuthor,
    initialValue: gitAuthor
  }));

  // 10. License (Choice selection)
  const license = handleCancel(await select({
    message: 'License:',
    options: [
      { value: 'MIT', label: 'MIT' },
      { value: 'ISC', label: 'ISC' },
      { value: 'Apache-2.0', label: 'Apache-2.0' },
      { value: 'GPL-3.0', label: 'GPL-3.0' },
      { value: 'BSD-3-Clause', label: 'BSD-3-Clause' },
      { value: 'UNLICENSED', label: 'UNLICENSED (Proprietary)' }
    ],
    initialValue: 'MIT'
  }));

  // 11. Type (Choice selection) - only for non-deno
  let type = 'module';
  if (selectedManager !== 'deno') {
    type = handleCancel(await select({
      message: 'Module type:',
      options: [
        { value: 'module', label: 'module (ESModule)' },
        { value: 'commonjs', label: 'commonjs (CommonJS)' }
      ],
      initialValue: 'module'
    }));
  }

  // Pre-confirm visual preview (mock/simulate the written content)
  let previewContent = '';
  let fileName = selectedManager === 'deno' ? 'deno.json' : 'package.json';

  if (selectedManager === 'deno') {
    const denoConfig = {
      name,
      version,
      exports: entryPoint,
      tasks: {
        test: testCommand,
        dev: `deno run --watch ${entryPoint}`
      },
      license
    };
    if (description) {
      denoConfig.description = description;
    }
    denoConfig.imports = {};
    previewContent = JSON.stringify(denoConfig, null, 2) + '\n';
  } else {
    const packageJson = {
      name,
      version,
      description,
      main: selectedManager === 'bun' ? undefined : entryPoint,
      module: selectedManager === 'bun' ? entryPoint : undefined,
      type,
      scripts: {
        test: testCommand
      }
    };
    if (gitRepository) {
      packageJson.repository = {
        type: 'git',
        url: gitRepository
      };
    }
    packageJson.keywords = keywords;
    packageJson.author = author;
    packageJson.license = license;
    previewContent = JSON.stringify(packageJson, null, 2) + '\n';
  }

  // Verify and write
  console.log(color.gray('\nAbout to write to ' + path.join(currentDir, fileName) + ':\n'));
  console.log(color.cyan(previewContent));

  const isConfirmed = handleCancel(await confirm({
    message: 'Is this OK?',
    initialValue: true
  }));

  if (isConfirmed) {
    try {
      const options = {
        name,
        version,
        description,
        entryPoint,
        type,
        testCommand,
        gitRepository,
        keywords,
        author,
        license
      };
      
      initializeProject(selectedManager, currentDir, options);
      outro(color.green(`Successfully initialized project with ${selectedManager}!`));
    } catch (err) {
      outro(color.red('Failed to write configuration file.'));
      console.error(err);
      process.exit(1);
    }
  } else {
    outro(color.yellow('Aborted.'));
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
