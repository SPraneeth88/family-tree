import { Person, Gender } from './models/Person';
import { resolveRelationship } from './relationships/RelationshipResolver';

// ── Result types ──────────────────────────────────────────────────────────────

export type AddChildResult =
  | 'CHILD_ADDED'
  | 'CHILD_ADDITION_FAILED'
  | 'PERSON_NOT_FOUND';

/**
 * The family tree: a named-person store with validated mutation (AddChild)
 * and read (GetRelationship) operations.
 *
 * Design decisions:
 *  - Persons are looked up in O(1) via a Map keyed by name.
 *  - All object references are live: mutating a Person is immediately visible
 *    to anyone who already holds a reference to it.
 *  - Relationship resolution is delegated entirely to RelationshipResolver,
 *    keeping this class focused on structural management only (SRP).
 *  - `_register` is intentionally prefixed to signal it is an internal seam
 *    used by the initialiser; it is not part of the runtime command API.
 */
export class FamilyTree {
  private readonly persons: Map<string, Person> = new Map();

  // ── Initialisation seam ───────────────────────────────────────────────────

  /**
   * Register a pre-built Person directly (trusted initialisation path only).
   * Prefixed with `_` to signal it is not part of the runtime command API.
   * All runtime mutations must go through `addChild`.
   */
  _register(person: Person): void {
    this.persons.set(person.name, person);
  }

  /** Look up a person by name (returns undefined when absent). */
  findPerson(name: string): Person | undefined {
    return this.persons.get(name);
  }

  // ── Public command API ────────────────────────────────────────────────────

  /**
   * Add a new child to the family tree through their mother.
   *
   * Rules (per spec):
   *  - The mother must exist in the tree.
   *  - The parent identified by motherName must be female.
   *  - Child names must be unique across the whole tree.
   *  - The new child automatically inherits the mother's spouse as their father.
   */
  addChild(
    motherName: string,
    childName: string,
    gender: Gender,
  ): AddChildResult {
    const mother = this.persons.get(motherName);

    if (!mother) {
      return 'PERSON_NOT_FOUND';
    }

    if (mother.gender !== Gender.Female) {
      return 'CHILD_ADDITION_FAILED';
    }

    if (this.persons.has(childName)) {
      return 'CHILD_ADDITION_FAILED';
    }

    const child = new Person(childName, gender);
    child.mother = mother;
    child.father = mother.spouse ?? null;
    mother.children.push(child);
    this.persons.set(childName, child);

    return 'CHILD_ADDED';
  }

  /**
   * Return the space-separated names of everyone who satisfies `relationship`
   * for the named person, in insertion order.
   *
   * Returns:
   *  - 'PERSON_NOT_FOUND'  – the name does not exist in the tree.
   *  - 'NONE'              – the relationship is valid but yields no people,
   *                          OR the relationship name is not registered.
   *  - A space-separated name string otherwise.
   */
  getRelationship(name: string, relationship: string): string {
    const person = this.persons.get(name);
    if (!person) {
      return 'PERSON_NOT_FOUND';
    }

    const result = resolveRelationship(person, relationship);

    if (result === null || result.length === 0) {
      return 'NONE';
    }

    return result.map((p) => p.name).join(' ');
  }
}
