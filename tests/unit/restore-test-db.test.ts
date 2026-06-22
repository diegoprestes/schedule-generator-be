import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  RestoreTestDbError,
  parseRestoreArgs,
  resolveBackupFilePath,
  resolveLocalDatabaseUrl,
  sanitizeBackupSql,
} from '../../src/scripts/restore-test-db.js';

const backupsDir = path.resolve(import.meta.dirname, '../../backups');
const validBackup = 'backup-2026-06-22-124340.sql';

describe('parseRestoreArgs', () => {
  it('parses explicit dev target and filename', () => {
    expect(parseRestoreArgs(['node', 'script', 'dev', validBackup])).toEqual({
      target: 'dev',
      filename: validBackup,
    });
  });

  it('parses explicit test target and filename', () => {
    expect(parseRestoreArgs(['node', 'script', 'test', validBackup])).toEqual({
      target: 'test',
      filename: validBackup,
    });
  });

  it('defaults to test when only filename is provided', () => {
    expect(parseRestoreArgs(['node', 'script', validBackup])).toEqual({
      target: 'test',
      filename: validBackup,
    });
  });
});

describe('resolveBackupFilePath', () => {
  it('accepts a valid backup filename in backups/', () => {
    const filePath = resolveBackupFilePath(backupsDir, validBackup);
    expect(filePath).toBe(path.join(backupsDir, validBackup));
  });

  it('rejects missing filename', () => {
    expect(() => resolveBackupFilePath(backupsDir, undefined)).toThrow(/required/i);
  });

  it('rejects path traversal', () => {
    expect(() => resolveBackupFilePath(backupsDir, '../package.json')).toThrow(RestoreTestDbError);
    expect(() => resolveBackupFilePath(backupsDir, 'subdir/backup.sql')).toThrow(/directories/i);
  });

  it('rejects invalid filename pattern', () => {
    expect(() => resolveBackupFilePath(backupsDir, 'dump.sql')).toThrow(/backup-YYYY-MM-DD/i);
  });

  it('rejects missing backup file', () => {
    expect(() => resolveBackupFilePath(backupsDir, 'backup-2099-01-01-000000.sql')).toThrow(
      /not found/i,
    );
  });
});

describe('resolveLocalDatabaseUrl', () => {
  const devUrl = 'postgresql://postgres:postgres@localhost:5432/schedule_dev';
  const testUrl = 'postgresql://postgres:postgres@localhost:5432/schedule_test';

  it('accepts schedule_dev for dev target', () => {
    expect(resolveLocalDatabaseUrl(devUrl, 'dev')).toBe(devUrl);
  });

  it('accepts schedule_test for test target', () => {
    expect(resolveLocalDatabaseUrl(testUrl, 'test')).toBe(testUrl);
  });

  it('rejects schedule_dev when target is test', () => {
    expect(() => resolveLocalDatabaseUrl(devUrl, 'test')).toThrow(/schedule_test/i);
  });

  it('rejects schedule_test when target is dev', () => {
    expect(() => resolveLocalDatabaseUrl(testUrl, 'dev')).toThrow(/schedule_dev/i);
  });

  it('rejects missing URL', () => {
    expect(() => resolveLocalDatabaseUrl(undefined, 'test')).toThrow(/not set/i);
  });

  it('rejects Supabase URLs', () => {
    const url =
      'postgresql://postgres:secret@db.abc.supabase.co:5432/schedule_test?sslmode=require';
    expect(() => resolveLocalDatabaseUrl(url, 'test')).toThrow(/local Postgres/i);
  });

  it('rejects remote hosts', () => {
    const url = 'postgresql://postgres:postgres@192.168.1.10:5432/schedule_test';
    expect(() => resolveLocalDatabaseUrl(url, 'test')).toThrow(/localhost|127\.0\.0\.1/i);
  });
});

describe('sanitizeBackupSql', () => {
  it('removes pg_dump 18 restrict directives and PG17+ SET options', () => {
    const sql = [
      '-- header',
      '\\restrict abc123',
      'SET transaction_timeout = 0;',
      'CREATE TABLE foo (id int);',
      '\\unrestrict abc123',
    ].join('\n');

    expect(sanitizeBackupSql(sql)).toBe(['-- header', 'CREATE TABLE foo (id int);'].join('\n'));
  });
});
