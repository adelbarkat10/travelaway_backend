'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const ignoredDirectories = new Set(['node_modules', '.git', 'uploads']);
const sourceFiles = [];

function collectJavaScriptFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        collectJavaScriptFiles(path.join(directory, entry.name));
      }
      continue;
    }

    if (entry.isFile() && entry.name.endsWith('.js')) {
      sourceFiles.push(path.join(directory, entry.name));
    }
  }
}

collectJavaScriptFiles(projectRoot);

const failures = [];

for (const file of sourceFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });

  if (result.status !== 0) {
    failures.push({ file: path.relative(projectRoot, file), output: result.stderr.trim() });
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    process.stderr.write(`\n${failure.file}\n${failure.output}\n`);
  }

  process.exitCode = 1;
} else {
  process.stdout.write(`JavaScript syntax check passed (${sourceFiles.length} files).\n`);
}
