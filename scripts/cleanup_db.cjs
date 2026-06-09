#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const IGNORES = ['node_modules', '.git', 'backups', 'dist'];
const exts = ['.db', '.sqlite'];

function isIgnored(p) {
  return IGNORES.some(i => p.split(path.sep).includes(i));
}

function findDbFiles(dir) {
  const results = [];
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const it of items) {
    const full = path.join(dir, it.name);
    if (isIgnored(full)) continue;
    if (it.isDirectory()) {
      results.push(...findDbFiles(full));
    } else if (it.isFile()) {
      if (exts.includes(path.extname(it.name).toLowerCase())) results.push(full);
    }
  }
  return results;
}

function ensureDir(d) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
}

function rel(from, to) {
  return path.relative(from, to).split(path.sep).join('/');
}

function main() {
  const cwd = process.cwd();
  const files = findDbFiles(cwd);
  if (!files.length) {
    console.log('No .db or .sqlite files found.');
    return;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupRoot = path.join(cwd, 'backups', `db-backup-${timestamp}`);
  ensureDir(backupRoot);

  const args = new Set(process.argv.slice(2));
  const doMove = args.has('--move');
  const doDelete = args.has('--delete');
  const force = args.has('--yes');

  console.log(`Found ${files.length} DB file(s). \nBackup folder: ${backupRoot}`);

  for (const f of files) {
    const relative = rel(cwd, f);
    const dest = path.join(backupRoot, relative);
    ensureDir(path.dirname(dest));
    if (doMove) {
      fs.renameSync(f, dest);
      console.log(`Moved: ${relative} -> ${rel(cwd, dest)}`);
    } else {
      fs.copyFileSync(f, dest);
      console.log(`Copied: ${relative} -> ${rel(cwd, dest)}`);
      if (doDelete) {
        if (!force) {
          console.warn(`Skipping delete of ${relative}: pass --yes to confirm permanent deletion.`);
        } else {
          fs.unlinkSync(f);
          console.log(`Deleted original: ${relative}`);
        }
      }
    }
  }

  console.log('\nDone. Review backups before removing originals.');
  console.log('Usage: node scripts/cleanup_db.cjs [--move] [--delete --yes]');
}

try {
  main();
} catch (err) {
  console.error('Error:', err);
  process.exit(1);
}
