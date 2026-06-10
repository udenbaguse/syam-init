import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { generateLicense } from './license/index.js';

export function isCommandAvailable(cmd) {
  try {
    execSync(`${cmd} --version`, { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

export function writeDefaultFiles({
  currentDir,
  selectedManager,
  projectName,
  description,
  entryPoint,
  testCommand,
  author,
  license
}) {
  // 1. Gitignore
  const gitignorePath = path.join(currentDir, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    const gitignoreContent = selectedManager === 'deno'
      ? `.env\n.env.*.local\n.idea/\n.DS_Store\n`
      : `node_modules/\ndist/\nout/\n.env\n.env.*.local\n*.log\n.eslintcache\n.cache/\n.idea/\n.DS_Store\n`;
    fs.writeFileSync(gitignorePath, gitignoreContent);
  }

  // 2. Entry point file
  if (entryPoint) {
    const entryPath = path.join(currentDir, entryPoint);
    if (!fs.existsSync(entryPath)) {
      fs.mkdirSync(path.dirname(entryPath), { recursive: true });
      const entryContent = selectedManager === 'bun'
        ? `console.log("Hello via Bun!");\n`
        : `console.log("Hello World!");\n`;
      fs.writeFileSync(entryPath, entryContent);
    }
  }

  // 3. README.md
  const readmePath = path.join(currentDir, 'README.md');
  if (!fs.existsSync(readmePath)) {
    let installCmd = '';
    let startCmd = '';
    let testCmd = testCommand;

    if (selectedManager === 'npm') {
      installCmd = 'npm install';
      startCmd = `node ${entryPoint || 'index.js'}`;
    } else if (selectedManager === 'pnpm') {
      installCmd = 'pnpm install';
      startCmd = `node ${entryPoint || 'index.js'}`;
    } else if (selectedManager === 'yarn') {
      installCmd = 'yarn install';
      startCmd = `node ${entryPoint || 'index.js'}`;
    } else if (selectedManager === 'bun') {
      installCmd = 'bun install';
      startCmd = `bun run ${entryPoint || 'index.ts'}`;
    } else if (selectedManager === 'deno') {
      installCmd = 'No installation needed (deno runs directly)';
      startCmd = `deno task dev`;
    }

    const readmeContent = `# ${projectName}

${description || 'A new project.'}

## Getting Started

### Installation

\`\`\`bash
${installCmd}
\`\`\`

### Run

\`\`\`bash
${startCmd}
\`\`\`

### Test

\`\`\`bash
${testCmd}
\`\`\`
`;
    fs.writeFileSync(readmePath, readmeContent);
  }

  // 4. LICENSE
  if (license && license !== 'UNLICENSED') {
    const licenseContent = generateLicense(license, author);
    if (licenseContent) {
      fs.writeFileSync(path.join(currentDir, 'LICENSE'), licenseContent);
    }
  }
}
