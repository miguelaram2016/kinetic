import type { Exercise, Equipment, MuscleGroup, MovementPattern, Difficulty } from './exercise-types';

export type LocalizedNames = Record<string, { name: string; aliases: string[] }>;
export interface MoveKitRecord {
  id: string; slug: string; name: string; aliases: string[];
  primaryMuscles: string[]; secondaryMuscles: string[]; equipment: string[];
  movementPattern: string[]; difficulty: string; implementsNeeded: number | null;
  met: number; mechanic: string | null; forceType: string; isUnilateral: boolean;
  localized: LocalizedNames;
}

export const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slug = (value: string) => normalize(value).replace(/ /g, '-');
const muscle = (value: string) => (value === 'Trapezius' ? 'traps' : slug(value)) as MuscleGroup;
const equipmentAliases: Record<string, string> = { 'Cable Machine': 'cable', Band: 'resistance-band', 'Suspension Straps': 'trx' };
const equipment = (value: string) => (equipmentAliases[value] || slug(value)) as Equipment;

// Only reviewed name/equipment matches. Legacy variants with ambiguous equipment are deliberately retained separately.
// Never change these Kinetic IDs: existing favorites, logs and saved programs may reference them.
const legacyLinks: Record<string, string> = {
  'bench-press': '19', 'incline-bench-press': '28', 'dumbbell-bench-press': '89',
  squat: '38', 'front-squat': '279', deadlift: '24', 'pull-ups': '197',
  'chin-ups': '85', 'overhead-press': '30', 'close-grip-bench': '22',
  crunches: '567', 'hanging-leg-raise': '682', 'hip-thrust': '221',
  'glute-bridge': '280', 'kettlebell-swing': '174',
};

function metadata(record: MoveKitRecord) {
  return {
    moveKitId: record.id, moveKitSlug: record.slug, aliases: Array.from(new Set([record.name, ...record.aliases])),
    localized: record.localized, mechanic: record.mechanic, forceType: record.forceType,
    isUnilateral: record.isUnilateral, met: record.met, implementsNeeded: record.implementsNeeded,
  };
}

export function mergeExerciseCatalog(legacy: Exercise[], source: MoveKitRecord[]): Exercise[] {
  const byId = new Map(source.map(record => [record.id, record]));
  const linked = new Set<string>();
  const curated = legacy.map(exercise => {
    const record = byId.get(legacyLinks[exercise.id]);
    if (!record) return exercise;
    linked.add(record.id);
    return { ...exercise, ...metadata(record) };
  });
  const imported: Exercise[] = source.filter(record => !linked.has(record.id)).map(record => ({
    id: 'movekit-' + record.id, name: record.name,
    muscleGroups: record.primaryMuscles.map(muscle), secondaryMuscles: record.secondaryMuscles.map(muscle),
    equipment: record.equipment.map(equipment), difficulty: record.difficulty as Difficulty,
    movementPattern: record.movementPattern.map(value => slug(value) as MovementPattern),
    instructions: [], tips: [], ...metadata(record),
  }));
  return [...curated, ...imported];
}

export function exerciseTerms(exercise: Exercise): string[] {
  return [exercise.name, ...(exercise.aliases || []), ...Object.values(exercise.localized || {}).flatMap(translation => [translation.name, ...translation.aliases])];
}

export function matchesExercise(exercise: Exercise, query: string): boolean {
  const needle = normalize(query);
  if (!needle) return true;
  return exerciseTerms(exercise).some(term => normalize(term).includes(needle));
}

export function findExerciseByName(exercises: Exercise[], name: string): Exercise | undefined {
  const needle = normalize(name);
  if (!needle) return undefined;
  const exact = exercises.find(exercise => normalize(exercise.name) === needle);
  if (exact) return exact;
  const matches = exercises.filter(exercise => exerciseTerms(exercise).some(term => normalize(term) === needle));
  return matches.length === 1 ? matches[0] : undefined;
}
