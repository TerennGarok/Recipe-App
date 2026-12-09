/**
 * Regression guard: with the React Compiler on, a hook that subscribes with useSyncExternalStore
 * but then reads a module-level variable during render gets cached forever (the batch screen
 * never updated). Store hooks must use the value useSyncExternalStore returns.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const libDir = join(__dirname, '..', 'src', 'lib');

describe('store hooks', () => {
  it('use the value returned by useSyncExternalStore', () => {
    const offenders: string[] = [];
    for (const f of readdirSync(libDir).filter((n) => /\.tsx?$/.test(n))) {
      readFileSync(join(libDir, f), 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (/^\s*useSyncExternalStore\(/.test(line)) offenders.push(`${f}:${i + 1}`);
        });
    }
    expect(offenders).toEqual([]);
  });
});
