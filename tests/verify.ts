/**
 * Standalone verification script – runs without Jest.
 * Execute: ts-node --transpile-only tests/verify.ts
 */
import { buildArthurFamilyTree } from '../src/initialization';
import { Gender } from '../src/models/Person';
import { Person } from '../src/models/Person';

// ── Minimal test harness ──────────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function expect(label: string, actual: unknown, expected: unknown): void {
  const ok =
    JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    console.log(`  ✓  ${label}`);
    passed++;
  } else {
    console.error(`  ✗  ${label}`);
    console.error(`       expected: ${JSON.stringify(expected)}`);
    console.error(`       received: ${JSON.stringify(actual)}`);
    failed++;
  }
}

function expectContains(label: string, actual: string, ...names: string[]): void {
  const allPresent = names.every((n) => actual.includes(n));
  if (allPresent && actual !== 'NONE' && actual !== 'PERSON_NOT_FOUND') {
    console.log(`  ✓  ${label}`);
    passed++;
  } else {
    console.error(`  ✗  ${label} – "${actual}" missing one of ${names.join(', ')}`);
    failed++;
  }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

// ── Person model ──────────────────────────────────────────────────────────────
console.log('\n[Person model]');
{
  const mother = new Person('Mother', Gender.Female);
  const a = new Person('A', Gender.Male);
  const b = new Person('B', Gender.Female);
  a.mother = mother; b.mother = mother;
  mother.children.push(a, b);
  expect('siblings excludes self', a.siblings.map(p => p.name), ['B']);
  expect('brothers filter', b.brothers.map(p => p.name), ['A']);
  expect('sisters filter', a.sisters.map(p => p.name), ['B']);
  expect('no-mother → empty siblings', new Person('X', Gender.Male).siblings, []);
}

// ── ADD_CHILD ──────────────────────────────────────────────────────────────────
console.log('\n[addChild]');
{
  const tree = buildArthurFamilyTree();
  expect('CHILD_ADDED',             tree.addChild('Flora', 'Minerva', Gender.Female), 'CHILD_ADDED');
  expect('PERSON_NOT_FOUND',        tree.addChild('Luna', 'Lola', Gender.Female),     'PERSON_NOT_FOUND');
  expect('CHILD_ADDITION_FAILED male parent', tree.addChild('Ted', 'Bella', Gender.Female), 'CHILD_ADDITION_FAILED');
  expect('CHILD_ADDITION_FAILED duplicate',   tree.addChild('Flora', 'Ted', Gender.Male),  'CHILD_ADDITION_FAILED');
  const minerva = tree.findPerson('Minerva');
  expect('child mother ref', minerva?.mother?.name, 'Flora');
  expect('child father ref', minerva?.father?.name, 'Bill');
}

// ── GET_RELATIONSHIP ──────────────────────────────────────────────────────────
console.log('\n[getRelationship – error cases]');
{
  const tree = buildArthurFamilyTree();
  expect('PERSON_NOT_FOUND',        tree.getRelationship('Luna', 'Maternal-Aunt'), 'PERSON_NOT_FOUND');
  expect('NONE unknown relationship', tree.getRelationship('Remus', 'Godparent'),  'NONE');
  expect('NONE no results',           tree.getRelationship('Charlie', 'Son'),       'NONE');
}

console.log('\n[Spec sample scenarios]');
{
  // Page 9 sample
  const tree = buildArthurFamilyTree();
  tree.addChild('Flora', 'Minerva', Gender.Female);
  expect('Remus Maternal-Aunt after add',   tree.getRelationship('Remus', 'Maternal-Aunt'), 'Dominique Minerva');
  expect('Minerva Siblings (includes Ted)', tree.getRelationship('Minerva', 'Siblings'),    'Victoire Ted Dominique Louis');
  // Page 10 sample 2
  expect('Ted Bella → CHILD_ADDITION_FAILED', tree.addChild('Ted', 'Bella', Gender.Female), 'CHILD_ADDITION_FAILED');
  expect('Remus Siblings → NONE',             tree.getRelationship('Remus', 'Siblings'),    'NONE');
  // Page 10 sample 3
  expect('Lily Sister-In-Law',                tree.getRelationship('Lily', 'Sister-In-Law'), 'Darcy Alice');
}

console.log('\n[Son / Daughter]');
{
  const tree = buildArthurFamilyTree();
  expect('Son of Queen Margaret',    tree.getRelationship('Queen Margaret', 'Son'),      'Bill Charlie Percy Ronald');
  expect('Daughter of Queen Margaret', tree.getRelationship('Queen Margaret', 'Daughter'), 'Ginerva');
  expect('Son of Helen',             tree.getRelationship('Helen', 'Son'),               'Hugo');
  expect('Daughter of Helen',        tree.getRelationship('Helen', 'Daughter'),          'Rose');
  expect('Daughter of Audrey',       tree.getRelationship('Audrey', 'Daughter'),         'Molly Lucy');
}

console.log('\n[Siblings]');
{
  const tree = buildArthurFamilyTree();
  expect('Bill Siblings',   tree.getRelationship('Bill', 'Siblings'),    'Charlie Percy Ronald Ginerva');
  expect('Rose Siblings',   tree.getRelationship('Rose', 'Siblings'),    'Hugo');
  expect('Remus Siblings → NONE', tree.getRelationship('Remus', 'Siblings'), 'NONE');
}

console.log('\n[Paternal-Uncle]');
{
  const tree = buildArthurFamilyTree();
  expect('Victoire Paternal-Uncle', tree.getRelationship('Victoire', 'Paternal-Uncle'), 'Charlie Percy Ronald');
  expect('Hugo Paternal-Uncle',     tree.getRelationship('Hugo', 'Paternal-Uncle'),     'Bill Charlie Percy');
  expect('Draco Paternal-Uncle → NONE', tree.getRelationship('Draco', 'Paternal-Uncle'), 'NONE');
  expect('Remus Paternal-Uncle → NONE', tree.getRelationship('Remus', 'Paternal-Uncle'), 'NONE');
}

console.log('\n[Maternal-Uncle]');
{
  const tree = buildArthurFamilyTree();
  expect('Draco Maternal-Uncle',     tree.getRelationship('Draco', 'Maternal-Uncle'),    'Hugo');
  expect('William Maternal-Uncle → NONE', tree.getRelationship('William', 'Maternal-Uncle'), 'NONE');
}

console.log('\n[Paternal-Aunt]');
{
  const tree = buildArthurFamilyTree();
  expect('Victoire Paternal-Aunt', tree.getRelationship('Victoire', 'Paternal-Aunt'), 'Ginerva');
  expect('Ron Paternal-Aunt',      tree.getRelationship('Ron', 'Paternal-Aunt'),      'Lily');
  expect('Ginny Paternal-Aunt',    tree.getRelationship('Ginny', 'Paternal-Aunt'),    'Lily');
}

console.log('\n[Maternal-Aunt]');
{
  const tree = buildArthurFamilyTree();
  expect('Remus Maternal-Aunt (before add)', tree.getRelationship('Remus', 'Maternal-Aunt'), 'Dominique');
  tree.addChild('Flora', 'Minerva', Gender.Female);
  expect('Remus Maternal-Aunt (after add)',  tree.getRelationship('Remus', 'Maternal-Aunt'), 'Dominique Minerva');
  expect('Albus Maternal-Aunt → NONE', tree.getRelationship('Albus', 'Maternal-Aunt'), 'NONE');
}

console.log('\n[Sister-In-Law]');
{
  const tree = buildArthurFamilyTree();
  expect('Lily Sister-In-Law',    tree.getRelationship('Lily', 'Sister-In-Law'),   'Darcy Alice');
  expect('Ronald Sister-In-Law',  tree.getRelationship('Ronald', 'Sister-In-Law'), 'Flora Audrey');
  expect('Charlie Sister-In-Law', tree.getRelationship('Charlie', 'Sister-In-Law'), 'Flora Audrey Helen');
}

console.log('\n[Brother-In-Law]');
{
  const tree = buildArthurFamilyTree();
  expect('Helen Brother-In-Law', tree.getRelationship('Helen', 'Brother-In-Law'), 'Bill Charlie Percy');
  expect('Alice Brother-In-Law', tree.getRelationship('Alice', 'Brother-In-Law'), 'James');
  expect('Ginerva Brother-In-Law → NONE', tree.getRelationship('Ginerva', 'Brother-In-Law'), 'NONE');
}

// ── Summary ───────────────────────────────────────────────────────────────────
console.log(`\n${'─'.repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
