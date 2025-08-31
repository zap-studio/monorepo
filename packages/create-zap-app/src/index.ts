#!/usr/bin/env node
import { Command } from 'commander';
import { createProject } from './commands/create-project.js';
import { displayWelcome, getPackageVersion } from './utils/cli/cli.js';

async function main() {
  try {
    const version = await getPackageVersion();
    const program = new Command();

    program
      .name('create-zap-app')
      .description(
        'A CLI to bootstrap a Zap.ts project with plugins customization.'
      )
      .version(version || '1.0.0');

    // TODO: add args for project name and directory
    program
      .command('create-zap-app')
      .description('Create a new Next.js project with Zap.ts boilerplate')
      .action(async () => {
        try {
          displayWelcome();
          await createProject();
        } catch (error) {
          process.stderr.write(`Failed to create project: ${error}\n`);
          process.exit(1);
        }
      });

    program.action(async () => {
      try {
        displayWelcome();
        await createProject();
      } catch (error) {
        process.stderr.write(`Failed to create project: ${error}\n`);
        process.exit(1);
      }
    });

    program.parse(process.argv);

    process.on('SIGINT', () => {
      process.exit();
    });
  } catch (error) {
    process.stderr.write(`Failed to initialize CLI: ${error}\n`);
    process.exit(1);
  }
}

main();
