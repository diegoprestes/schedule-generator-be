import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export type RestoreTarget = 'dev' | 'test';

export class RestoreTestDbError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RestoreTestDbError';
  }
}

const TARGET_DATABASE: Record<RestoreTarget, string> = {
  dev: 'schedule_dev',
  test: 'schedule_test',
};

const BACKUP_FILENAME_PATTERN = /^backup-[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}\.sql$/;

const RESET_PUBLIC_SCHEMA_SQL = 'DROP SCHEMA IF EXISTS public CASCADE;';

export function parseRestoreArgs(argv: string[]): {
  target: RestoreTarget;
  filename: string | undefined;
} {
  const first = argv[2];
  const second = argv[3];

  if (first === 'dev' || first === 'test') {
    return { target: first, filename: second };
  }

  return { target: 'test', filename: first };
}

export function resolveBackupFilePath(backupsDir: string, filename: string | undefined): string {
  if (!filename || filename.trim() === '') {
    throw new RestoreTestDbError(
      'Backup filename is required. Usage: npm run db:restore:dev -- backup-YYYY-MM-DD-HHmmss.sql',
    );
  }

  const basename = path.basename(filename);
  if (basename !== filename || basename.includes('..')) {
    throw new RestoreTestDbError(
      'Backup filename must be a plain name inside backups/ (no directories).',
    );
  }

  if (!BACKUP_FILENAME_PATTERN.test(basename)) {
    throw new RestoreTestDbError(
      'Backup filename must match backup-YYYY-MM-DD-HHmmss.sql (see backups/).',
    );
  }

  const filePath = path.join(backupsDir, basename);
  if (!existsSync(filePath)) {
    throw new RestoreTestDbError(`Backup file not found: backups/${basename}`);
  }

  const size = statSync(filePath).size;
  if (size === 0) {
    throw new RestoreTestDbError(`Backup file is empty: backups/${basename}`);
  }

  return filePath;
}

export function resolveLocalDatabaseUrl(url: string | undefined, target: RestoreTarget): string {
  const expectedDatabase = TARGET_DATABASE[target];
  const envName = target === 'dev' ? 'DATABASE_URL' : 'TEST_DATABASE_URL';

  if (!url || url.trim() === '') {
    throw new RestoreTestDbError(`${envName} is not set. Add it to .env (see .env.example).`);
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new RestoreTestDbError(
      `${envName} is malformed. Expected a valid PostgreSQL connection URL.`,
    );
  }

  const host = parsed.hostname.toLowerCase();
  if (host.includes('supabase.co') || host.includes('pooler.supabase.com')) {
    throw new RestoreTestDbError(`${envName} must point to local Postgres, not Supabase.`);
  }

  if (host !== 'localhost' && host !== '127.0.0.1') {
    throw new RestoreTestDbError(`${envName} must use localhost or 127.0.0.1 for safety.`);
  }

  const database = parsed.pathname.replace(/^\//, '');
  if (database !== expectedDatabase) {
    throw new RestoreTestDbError(
      `${envName} must target database ${expectedDatabase}, got "${database || '(empty)'}".`,
    );
  }

  return url;
}

/** Strips pg_dump directives unsupported by older local Postgres (e.g. PG16 vs Supabase PG17+). */
export function sanitizeBackupSql(sql: string): string {
  return sql
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('\\restrict')) return false;
      if (trimmed.startsWith('\\unrestrict')) return false;
      if (/^SET transaction_timeout\b/i.test(trimmed)) return false;
      return true;
    })
    .join('\n');
}

function runPsql(databaseUrl: string, args: string[], input?: string): void {
  const result = spawnSync('psql', [databaseUrl, '-v', 'ON_ERROR_STOP=1', ...args], {
    encoding: 'utf-8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  if (result.error) {
    if ((result.error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(
        'psql not found. Install libpq (e.g. brew install libpq) and ensure psql is in PATH.',
      );
    } else {
      console.error('Failed to run psql:', result.error.message);
    }
    process.exit(1);
  }

  if (result.status !== 0) {
    console.error(
      'psql failed:',
      result.stderr?.trim() || result.stdout?.trim() || 'unknown error',
    );
    process.exit(1);
  }
}

function runRestore(): void {
  const { target, filename } = parseRestoreArgs(process.argv);
  const databaseName = TARGET_DATABASE[target];
  const databaseUrl = resolveLocalDatabaseUrl(
    target === 'dev' ? process.env.DATABASE_URL : process.env.TEST_DATABASE_URL,
    target,
  );

  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const backupsDir = path.resolve(scriptDir, '../../backups');
  const backupPath = resolveBackupFilePath(backupsDir, filename);

  console.log(`Restoring backups/${path.basename(backupPath)} into ${databaseName}...`);

  runPsql(databaseUrl, ['-c', RESET_PUBLIC_SCHEMA_SQL]);

  const backupSql = sanitizeBackupSql(readFileSync(backupPath, 'utf-8'));
  runPsql(databaseUrl, ['-f', '-'], backupSql);

  console.log(`Restore complete: backups/${path.basename(backupPath)} → ${databaseName}`);
}

const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  runRestore();
}
