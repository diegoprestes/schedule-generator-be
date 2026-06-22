import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export class BackupUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupUrlError';
  }
}

export function resolveSupabaseBackupUrl(url: string | undefined): string {
  if (!url || url.trim() === '') {
    throw new BackupUrlError(
      'SUPABASE_DIRECT_URL is not set. Add it to .env.supabase (see .env.supabase.example).',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new BackupUrlError(
      'SUPABASE_DIRECT_URL is malformed. Expected a valid PostgreSQL connection URL.',
    );
  }

  const port = parsed.port === '' ? 5432 : Number.parseInt(parsed.port, 10);
  if (port !== 5432) {
    throw new BackupUrlError(
      `SUPABASE_DIRECT_URL must use port 5432, got ${port}. Transaction pooler (6543) is not supported for pg_dump.`,
    );
  }

  const isDirect = /^db\.[^.]+\.supabase\.co$/.test(parsed.hostname);
  const isSessionPooler = parsed.hostname.includes('pooler.supabase.com');

  if (isDirect || isSessionPooler) {
    return url;
  }

  throw new BackupUrlError(
    'SUPABASE_DIRECT_URL must be Direct (db.[ref].supabase.co:5432) or Session pooler (pooler.supabase.com:5432).',
  );
}

function formatTimestamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function runBackup(): void {
  const url = resolveSupabaseBackupUrl(process.env.SUPABASE_DIRECT_URL);

  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const backupsDir = path.resolve(scriptDir, '../../backups');
  mkdirSync(backupsDir, { recursive: true });

  const filename = `backup-${formatTimestamp(new Date())}.sql`;
  const outputPath = path.join(backupsDir, filename);

  const result = spawnSync(
    'pg_dump',
    [url, '--schema=public', '--no-owner', '--no-acl', '--file', outputPath],
    { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] },
  );

  if (result.error) {
    if ((result.error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(
        'pg_dump not found. Install libpq (e.g. brew install libpq) and ensure pg_dump is in PATH.',
      );
    } else {
      console.error('Failed to run pg_dump:', result.error.message);
    }
    process.exit(1);
  }

  if (result.status !== 0) {
    console.error('pg_dump failed:', result.stderr?.trim() || 'unknown error');
    process.exit(1);
  }

  if (!existsSync(outputPath)) {
    console.error('Backup file was not created.');
    process.exit(1);
  }

  const size = statSync(outputPath).size;
  if (size === 0) {
    console.error('Backup file is empty.');
    process.exit(1);
  }

  console.log(`Backup written to ${outputPath} (${size} bytes)`);
}

const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  runBackup();
}
