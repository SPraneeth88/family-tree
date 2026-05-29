export enum Gender {
  Male = 'Male',
  Female = 'Female',
}

/**
 * Represents a single person in the family tree.
 *
 * Parents/spouse are stored as direct object references so traversal is O(1).
 * Children are stored in insertion order, which preserves the "order in which
 * they are added to the family tree" requirement from the spec.
 */
export class Person {
  readonly name: string;
  readonly gender: Gender;

  mother: Person | null = null;
  father: Person | null = null;
  spouse: Person | null = null;
  readonly children: Person[] = [];

  constructor(name: string, gender: Gender) {
    this.name = name;
    this.gender = gender;
  }

  // ── Derived helpers ────────────────────────────────────────────────────────

  /** All siblings (same mother), preserving insertion order. */
  get siblings(): Person[] {
    if (!this.mother) return [];
    return this.mother.children.filter((child) => child !== this);
  }

  get brothers(): Person[] {
    return this.siblings.filter((s) => s.gender === Gender.Male);
  }

  get sisters(): Person[] {
    return this.siblings.filter((s) => s.gender === Gender.Female);
  }

  get sons(): Person[] {
    return this.children.filter((c) => c.gender === Gender.Male);
  }

  get daughters(): Person[] {
    return this.children.filter((c) => c.gender === Gender.Female);
  }
}
