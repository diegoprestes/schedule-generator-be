import { describe, expect, it } from 'vitest';
import { BackupUrlError, resolveSupabaseBackupUrl } from '../../src/scripts/backup-supabase.js';

const directUrl =
  'postgresql://postgres.abc:secret@db.abc.supabase.co:5432/postgres?sslmode=require';

const transactionPoolerUrl =
  'postgresql://postgres.abc:secret@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require';

const sessionPoolerUrl =
  'postgresql://postgres.abc:secret@aws-0-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require';

describe('resolveSupabaseBackupUrl', () => {
  it('accepts a valid direct URL on port 5432', () => {
    expect(resolveSupabaseBackupUrl(directUrl)).toBe(directUrl);
  });

  it('accepts a direct URL without an explicit port (defaults to 5432)', () => {
    const url = 'postgresql://postgres.abc:secret@db.abc.supabase.co/postgres?sslmode=require';
    expect(resolveSupabaseBackupUrl(url)).toBe(url);
  });

  it('accepts session pooler URL on port 5432 (IPv4-friendly)', () => {
    expect(resolveSupabaseBackupUrl(sessionPoolerUrl)).toBe(sessionPoolerUrl);
  });

  it('rejects transaction pooler URL on port 6543', () => {
    expect(() => resolveSupabaseBackupUrl(transactionPoolerUrl)).toThrow(BackupUrlError);
    expect(() => resolveSupabaseBackupUrl(transactionPoolerUrl)).toThrow(/6543|5432/i);
  });

  it('rejects missing URL', () => {
    expect(() => resolveSupabaseBackupUrl(undefined)).toThrow(/not set/i);
    expect(() => resolveSupabaseBackupUrl('')).toThrow(/not set/i);
    expect(() => resolveSupabaseBackupUrl('   ')).toThrow(/not set/i);
  });

  it('rejects malformed URL', () => {
    expect(() => resolveSupabaseBackupUrl('not-a-url')).toThrow(/malformed/i);
  });

  it('rejects direct host with wrong port', () => {
    const url = 'postgresql://postgres.abc:secret@db.abc.supabase.co:6543/postgres?sslmode=require';
    expect(() => resolveSupabaseBackupUrl(url)).toThrow(/6543|5432/i);
  });

  it('rejects unknown host', () => {
    const url = 'postgresql://postgres:secret@example.com:5432/postgres';
    expect(() => resolveSupabaseBackupUrl(url)).toThrow(/Direct|Session pooler/i);
  });
});
