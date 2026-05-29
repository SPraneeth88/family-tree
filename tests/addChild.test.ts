import { buildArthurFamilyTree } from '../src/initialization';
import { Gender } from '../src/models/Person';

describe('FamilyTree.addChild', () => {
  // ── Happy path ──────────────────────────────────────────────────────────

  it('returns CHILD_ADDED and registers the new person', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Flora', 'Minerva', Gender.Female)).toBe('CHILD_ADDED');
    expect(tree.findPerson('Minerva')).toBeDefined();
  });

  it('appends new child to the end of the mother\'s children array', () => {
    const tree = buildArthurFamilyTree();
    tree.addChild('Flora', 'Minerva', Gender.Female);
    const flora = tree.findPerson('Flora')!;
    expect(flora.children[flora.children.length - 1].name).toBe('Minerva');
  });

  it('sets mother reference on the new child', () => {
    const tree = buildArthurFamilyTree();
    tree.addChild('Flora', 'Minerva', Gender.Female);
    const minerva = tree.findPerson('Minerva')!;
    expect(minerva.mother?.name).toBe('Flora');
  });

  it('sets father to the mother\'s spouse', () => {
    const tree = buildArthurFamilyTree();
    tree.addChild('Flora', 'Minerva', Gender.Female);
    const minerva = tree.findPerson('Minerva')!;
    expect(minerva.father?.name).toBe('Bill');
  });

  it('sets father to null when mother has no spouse', () => {
    const tree = buildArthurFamilyTree();
    // Victoire has no named spouse in the initial tree
    tree.addChild('Victoire', 'NoFather', Gender.Male);
    const child = tree.findPerson('NoFather')!;
    expect(child.father).toBeNull();
  });

  it('allows adding a child with Male gender', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Audrey', 'NewSon', Gender.Male)).toBe('CHILD_ADDED');
    expect(tree.findPerson('NewSon')?.gender).toBe(Gender.Male);
  });

  it('the new child is immediately visible via getRelationship', () => {
    const tree = buildArthurFamilyTree();
    tree.addChild('Flora', 'Minerva', Gender.Female);
    // Remus's maternal aunt should now include Minerva
    const result = tree.getRelationship('Remus', 'Maternal-Aunt');
    expect(result).toContain('Minerva');
  });

  // ── Error: person not found ─────────────────────────────────────────────

  it('returns PERSON_NOT_FOUND when mother does not exist in the tree', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Luna', 'Lola', Gender.Female)).toBe('PERSON_NOT_FOUND');
  });

  it('returns PERSON_NOT_FOUND for an empty mother name edge case', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('', 'Child', Gender.Male)).toBe('PERSON_NOT_FOUND');
  });

  // ── Error: male parent ──────────────────────────────────────────────────

  it('returns CHILD_ADDITION_FAILED when the named parent is male', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Ted', 'Bella', Gender.Female)).toBe('CHILD_ADDITION_FAILED');
  });

  it('returns CHILD_ADDITION_FAILED for male parents regardless of gender of child', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Hugo', 'BabyBoy', Gender.Male)).toBe('CHILD_ADDITION_FAILED');
  });

  // ── Error: duplicate name ───────────────────────────────────────────────

  it('returns CHILD_ADDITION_FAILED when child name already exists in the tree', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Flora', 'Ted', Gender.Male)).toBe('CHILD_ADDITION_FAILED');
  });

  // ── Chained additions ───────────────────────────────────────────────────

  it('allows multiple children to be added to the same mother sequentially', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Flora', 'Child1', Gender.Female)).toBe('CHILD_ADDED');
    expect(tree.addChild('Flora', 'Child2', Gender.Male)).toBe('CHILD_ADDED');
    const flora = tree.findPerson('Flora')!;
    const childNames = flora.children.map((c) => c.name);
    expect(childNames).toContain('Child1');
    expect(childNames).toContain('Child2');
    // Original children still present
    expect(childNames).toContain('Victoire');
    expect(childNames).toContain('Ted');
  });
});
