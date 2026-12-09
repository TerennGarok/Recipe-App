import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
vi.mock('expo-keep-awake', () => ({ activateKeepAwakeAsync: async () => {}, deactivateKeepAwake: () => {} }));
vi.mock('expo-file-system', () => {
  class File {
    uri: string;
    size = 1000;
    exists = true;
    constructor(...parts: unknown[]) {
      this.uri = parts.map((p) => (typeof p === 'string' ? p : (p as { uri: string }).uri)).join('/');
    }
    async copy() {}
    delete() {}
    async base64() {
      return 'JVBERi0=';
    }
  }
  class Directory extends File {
    create() {}
  }
  return { File, Directory, Paths: { document: { uri: 'doc' }, cache: { uri: 'cache' } } };
});
vi.mock('../src/lib/db', () => ({ getDb: () => ({ runAsync: async () => {}, getFirstAsync: async () => null }) }));
vi.mock('../src/lib/id', () => {
  let n = 0;
  return { newId: () => `id${n++}` };
});
vi.mock('../src/lib/claude', () => ({
  MAX_PDF_BYTES: 30 * 1024 * 1024,
  recipeFromPhotos: async (uris: string[]) => {
    calls.push(`photos:${uris.length}`);
    return { title: 'R' };
  },
  recipesFromPdf: async () => [{ title: 'P1' }, { title: 'P2' }],
}));
vi.mock('../src/lib/recipes', () => ({
  createRecipe: async (d: { title: string }) => ({ id: `rec-${d.title}`, title: d.title }),
  draftFromUrl: async () => ({ title: 'L' }),
}));

const batch = await import('../src/lib/batch');

const flush = async () => {
  for (let i = 0; i < 50; i++) await new Promise((r) => setTimeout(r, 0));
};

describe('batch worker', () => {
  beforeEach(() => {
    calls.length = 0;
  });

  it('processes every queued photo when started (two at a time, all of them)', async () => {
    await batch.addPhotos(Array.from({ length: 9 }, (_, i) => ({ uri: `file:///p${i}.jpg`, kind: 'image' as const })));
    batch.startBatch();
    await flush();
    expect(calls.length).toBe(9);
  });
});
