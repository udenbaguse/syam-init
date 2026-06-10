# syam-init

A beautiful, modern, and interactive command-line interface (CLI) to quickly bootstrap configurations for new projects. It supports **NPM**, **PNPM**, **Yarn**, **Deno**, and **Bun** with elegant terminal wizards and fast-scaffolding shortcuts.

## Features

- 🌟 **Beautiful Prompts**: Built with `@clack/prompts` for smooth terminal animations and interactions.
- 📦 **Multi-Manager Support**: Works with `npm`, `pnpm`, `yarn`, `deno`, and `bun` out of the box.
- ⚙️ **Git Integration**: Auto-detects local Git configurations (author details, repository URL) to pre-fill prompts.
- ⚡ **Fast Init (`-y`)**: Skip all questions and initialize instantly.
  - Automatically sets `"type": "module"` (ESModule) by default for npm/pnpm/yarn/bun.
  - Detects existing lockfiles to automatically pick the right package manager if none is specified.
  - Generates Native `deno.json` configuration for Deno projects.

## Installation

You can run `syam` directly using `npx`:

```bash
npx syam-init init
```

Or install it globally:

```bash
npm install -g syam-init
```

## Usage

### 1. Interactive Mode
Run the wizard to choose your manager and enter project details (name, version, description, entry point, test command, git repo, keywords, author, license, and module type):

```bash
syam init
```

If you already know which manager you want to use, pass it as an argument to skip the manager selection prompt:

```bash
syam init pnpm
```

### 2. Quick Initialization (Yes Mode)
Initialize the project instantly with default settings. The generated package config will be configured with ESModule (`type: "module"`) format by default:

```bash
syam init -y
```

You can combine it with a manager argument:

```bash
syam init bun -y
```

## Generated Config Files
- **NPM / PNPM / Yarn / Bun**: Generates `package.json`
- **Deno**: Generates `deno.json`

## License

MIT
