import { Person, Gender } from '../models/Person';

/**
 * A function that, given a Person, returns the list of people satisfying a
 * particular relationship with that person.
 */
export type RelationshipFn = (person: Person) => Person[];

/**
 * Central registry of named relationships.
 *
 * New relationships can be added at any time via `registerRelationship`,
 * making the system open for extension without modifying existing code
 * (Open/Closed principle).
 */
const registry = new Map<string, RelationshipFn>([
  // ── Direct lineage ─────────────────────────────────────────────────────────
  ['Son', (p) => p.sons],
  ['Daughter', (p) => p.daughters],

  // ── Siblings ───────────────────────────────────────────────────────────────
  ['Siblings', (p) => p.siblings],

  // ── Paternal relatives (through father) ───────────────────────────────────
  ['Paternal-Uncle', (p) => (p.father ? p.father.brothers : [])],
  ['Paternal-Aunt',  (p) => (p.father ? p.father.sisters  : [])],

  // ── Maternal relatives (through mother) ───────────────────────────────────
  ['Maternal-Uncle', (p) => (p.mother ? p.mother.brothers : [])],
  ['Maternal-Aunt',  (p) => (p.mother ? p.mother.sisters  : [])],

  // ── In-laws ────────────────────────────────────────────────────────────────
  [
    'Sister-In-Law',
    (p) => {
      // Spouse's sisters
      const spouseSisters: Person[] = p.spouse ? p.spouse.sisters : [];

      // Wives of male siblings
      const siblingsWives: Person[] = p.siblings
        .filter(
          (s): s is Person =>
            s.gender === Gender.Male &&
            s.spouse !== null &&
            s.spouse.gender === Gender.Female,
        )
        .map((s) => s.spouse as Person);

      return [...spouseSisters, ...siblingsWives];
    },
  ],
  [
    'Brother-In-Law',
    (p) => {
      // Spouse's brothers
      const spouseBrothers: Person[] = p.spouse ? p.spouse.brothers : [];

      // Husbands of female siblings
      const siblingsHusbands: Person[] = p.siblings
        .filter(
          (s): s is Person =>
            s.gender === Gender.Female &&
            s.spouse !== null &&
            s.spouse.gender === Gender.Male,
        )
        .map((s) => s.spouse as Person);

      return [...spouseBrothers, ...siblingsHusbands];
    },
  ],
]);

/**
 * Look up the people who satisfy `relationship` for `person`.
 *
 * Returns `null` when the relationship name is not registered (unknown),
 * so callers can distinguish "no results" from "unknown relationship".
 */
export function resolveRelationship(
  person: Person,
  relationship: string,
): Person[] | null {
  const fn = registry.get(relationship);
  if (!fn) return null;
  return fn(person);
}

/**
 * Register (or overwrite) a named relationship.
 * Use this to extend the system with new relationship types.
 */
export function registerRelationship(name: string, fn: RelationshipFn): void {
  registry.set(name, fn);
}
