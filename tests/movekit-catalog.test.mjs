import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeExerciseCatalog, matchesExercise, findExerciseByName } from '../src/lib/movekit-adapter.ts';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const source = read('../src/data/movekit-catalog.json');
const legacy = read('../src/data/exercises.json').exercises;
const merged = mergeExerciseCatalog(legacy, source.exercises);

test('pinned catalog carries every source ID and no restricted media', () => {
  assert.equal(source.count, 697);
  assert.equal(new Set(source.exercises.map(e => e.id)).size, source.count);
  assert.equal(new Set(merged.filter(e => e.moveKitId).map(e => e.moveKitId)).size, source.count);
  assert.equal(new Set(merged.map(e => e.id)).size, merged.length);
  assert.doesNotMatch(JSON.stringify(source), /previews\.movekit\.com|\.mp4|\.webp/);
});
test('every existing exercise retains its ID, name and authored content', () => {
  for (const exercise of legacy) {
    const retained = merged.find(e => e.id === exercise.id);
    assert.ok(retained);
    for (const key of Object.keys(exercise)) assert.deepEqual(retained[key], exercise[key]);
  }
  assert.equal(findExerciseByName(merged, 'Bench Press').id, 'bench-press');
});
test('localized aliases and accents are searchable; imported entries have no invented coaching', () => {
  const move = merged.find(e => e.moveKitId === '589');
  assert.ok(matchesExercise(move, 'Caida de dos pies'));
  assert.deepEqual(move.instructions, []);
  assert.deepEqual(move.tips, []);
  assert.equal(move.videoUrl, undefined);
  assert.ok(merged.find(e => e.moveKitId === '19').equipment.includes('barbell'));
});
