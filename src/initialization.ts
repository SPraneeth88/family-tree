import { FamilyTree } from './FamilyTree';
import { Person, Gender } from './models/Person';

// ── Private helpers ──────────────────────────────────────────────────────────

/**
 * Create a coupled pair of people, wire their spouse references, and register
 * both in the tree.
 */
function createCouple(
  tree: FamilyTree,
  personAName: string,
  personAGender: Gender,
  personBName: string,
  personBGender: Gender,
): [Person, Person] {
  const personA = new Person(personAName, personAGender);
  const personB = new Person(personBName, personBGender);
  personA.spouse = personB;
  personB.spouse = personA;
  tree._register(personA);
  tree._register(personB);
  return [personA, personB];
}

/**
 * Create a child, wire its parent references, append it to the mother's
 * children array, and register it in the tree.
 */
function addChild(
  tree: FamilyTree,
  mother: Person,
  name: string,
  gender: Gender,
): Person {
  const child = new Person(name, gender);
  child.mother = mother;
  child.father = mother.spouse ?? null;
  mother.children.push(child);
  tree._register(child);
  return child;
}

/**
 * Add a named person as the spouse of an existing tree member.
 * Wire both spouse references and register the new person.
 */
function addSpouse(
  tree: FamilyTree,
  existing: Person,
  spouseName: string,
  spouseGender: Gender,
): Person {
  const spouse = new Person(spouseName, spouseGender);
  existing.spouse = spouse;
  spouse.spouse = existing;
  tree._register(spouse);
  return spouse;
}

// ── Tree construction ────────────────────────────────────────────────────────

/**
 * Build and return the fully initialised Arthur family tree.
 *
 * Tree structure (from the challenge diagram):
 *
 * King Arthur + Queen Margaret
 * ├── Bill + Flora
 * │   ├── Victoire  ──►  Remus
 * │   ├── Ted
 * │   ├── Dominique
 * │   └── Louis
 * ├── Charlie
 * ├── Percy + Audrey
 * │   ├── Molly
 * │   └── Lucy
 * ├── Ronald + Helen
 * │   ├── Rose + Malfoy
 * │   │   ├── Draco
 * │   │   └── Aster
 * │   └── Hugo
 * └── Ginerva + Harry
 *     ├── James + Darcy  ──►  William
 *     ├── Albus + Alice  ──►  Ron, Ginny
 *     └── Lily
 */
export function buildArthurFamilyTree(): FamilyTree {
  const tree = new FamilyTree();

  // ── Generation 1 ──────────────────────────────────────────────────────────
  const [, margaret] = createCouple(
    tree,
    'King Arthur', Gender.Male,
    'Queen Margaret', Gender.Female,
  );

  // ── Generation 2 — children of Arthur & Margaret ──────────────────────────
  const bill     = addChild(tree, margaret, 'Bill',    Gender.Male);
  /*charlie*/     addChild(tree, margaret, 'Charlie', Gender.Male);
  const percy    = addChild(tree, margaret, 'Percy',   Gender.Male);
  const ronald   = addChild(tree, margaret, 'Ronald',  Gender.Male);
  const ginerva  = addChild(tree, margaret, 'Ginerva', Gender.Female);

  // ── Generation 2 — spouses ────────────────────────────────────────────────
  const flora   = addSpouse(tree, bill,    'Flora',  Gender.Female);
  const audrey  = addSpouse(tree, percy,   'Audrey', Gender.Female);
  const helen   = addSpouse(tree, ronald,  'Helen',  Gender.Female);
  /*harry*/      addSpouse(tree, ginerva, 'Harry',  Gender.Male);

  // ── Generation 3 — Bill & Flora ───────────────────────────────────────────
  const victoire = addChild(tree, flora, 'Victoire',  Gender.Female);
                   addChild(tree, flora, 'Ted',       Gender.Male);
                   addChild(tree, flora, 'Dominique', Gender.Female);
                   addChild(tree, flora, 'Louis',     Gender.Male);

  // Victoire's child (father is unnamed/not in tree)
  addChild(tree, victoire, 'Remus', Gender.Male);

  // ── Generation 3 — Percy & Audrey ─────────────────────────────────────────
  addChild(tree, audrey, 'Molly', Gender.Female);
  addChild(tree, audrey, 'Lucy',  Gender.Female);

  // ── Generation 3 — Ronald & Helen ─────────────────────────────────────────
  const rose = addChild(tree, helen, 'Rose', Gender.Female);
               addChild(tree, helen, 'Hugo', Gender.Male);

  addSpouse(tree, rose, 'Malfoy', Gender.Male);
  addChild(tree, rose, 'Draco', Gender.Male);
  addChild(tree, rose, 'Aster', Gender.Female);

  // ── Generation 3 — Ginerva & Harry ────────────────────────────────────────
  // Ginerva is the mother here (Harry is registered as her spouse above).
  // We need Harry's reference to use him as a father; retrieve via the tree.
  const james = addChild(tree, ginerva, 'James', Gender.Male);
  const albus = addChild(tree, ginerva, 'Albus', Gender.Male);
               addChild(tree, ginerva, 'Lily',  Gender.Female);

  const darcy = addSpouse(tree, james, 'Darcy', Gender.Female);
  addChild(tree, darcy, 'William', Gender.Male);

  const alice = addSpouse(tree, albus, 'Alice', Gender.Female);
  addChild(tree, alice, 'Ron',  Gender.Male);
  addChild(tree, alice, 'Ginny', Gender.Female);

  return tree;
}
