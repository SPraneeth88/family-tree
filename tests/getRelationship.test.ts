import { buildArthurFamilyTree } from '../src/initialization';
import { Gender } from '../src/models/Person';

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Split a space-separated result string into a sorted name array. */
function names(result: string): string[] {
  return result.split(' ').sort();
}

/** Assert a result string contains exactly these names (order-insensitive). */
function expectNames(result: string, expected: string[]): void {
  expect(names(result)).toEqual([...expected].sort());
}

// ── Test suites ──────────────────────────────────────────────────────────────

describe('FamilyTree.getRelationship — error cases', () => {
  it('returns PERSON_NOT_FOUND for a name not in the tree', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Luna', 'Maternal-Aunt')).toBe('PERSON_NOT_FOUND');
  });

  it('returns PERSON_NOT_FOUND regardless of relationship type', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Voldemort', 'Siblings')).toBe('PERSON_NOT_FOUND');
  });

  it('returns NONE for a known person but unknown relationship', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Remus', 'Godparent')).toBe('NONE');
  });

  it('returns NONE when no people satisfy the relationship', () => {
    const tree = buildArthurFamilyTree();
    // Charlie has no spouse, no children, so Son → NONE
    expect(tree.getRelationship('Charlie', 'Son')).toBe('NONE');
  });
});

// ── Spec sample scenarios (from the challenge PDF) ───────────────────────────

describe('Spec sample scenarios', () => {
  it('Sample from page 9: ADD_CHILD Flora Minerva Female, Remus Maternal-Aunt, Minerva Siblings', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Flora', 'Minerva', Gender.Female)).toBe('CHILD_ADDED');
    expectNames(tree.getRelationship('Remus', 'Maternal-Aunt'), ['Dominique', 'Minerva']);
    // Siblings includes all siblings regardless of gender
    expectNames(tree.getRelationship('Minerva', 'Siblings'), ['Victoire', 'Ted', 'Dominique', 'Louis']);
  });

  it('Sample 1 (page 10): Luna does not exist → PERSON_NOT_FOUND twice', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Luna', 'Lola', Gender.Female)).toBe('PERSON_NOT_FOUND');
    expect(tree.getRelationship('Luna', 'Maternal-Aunt')).toBe('PERSON_NOT_FOUND');
  });

  it('Sample 2 (page 10): Ted is male → CHILD_ADDITION_FAILED; Remus Siblings → NONE (only child)', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.addChild('Ted', 'Bella', Gender.Female)).toBe('CHILD_ADDITION_FAILED');
    // Remus is the only child of Victoire → no siblings
    expect(tree.getRelationship('Remus', 'Siblings')).toBe('NONE');
  });

  it('Sample 3 (page 10): Lily Sister-In-Law → Darcy Alice', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Lily', 'Sister-In-Law'), ['Darcy', 'Alice']);
  });
});

// ── Son / Daughter ───────────────────────────────────────────────────────────

describe('Son and Daughter', () => {
  it('Son of Queen Margaret returns all male children', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Queen Margaret', 'Son'), ['Bill', 'Charlie', 'Percy', 'Ronald']);
  });

  it('Daughter of Queen Margaret returns Ginerva only', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Queen Margaret', 'Daughter')).toBe('Ginerva');
  });

  it('Son of Helen', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Helen', 'Son')).toBe('Hugo');
  });

  it('Daughter of Helen', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Helen', 'Daughter')).toBe('Rose');
  });

  it('Daughter of Audrey', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Audrey', 'Daughter'), ['Molly', 'Lucy']);
  });
});

// ── Siblings ─────────────────────────────────────────────────────────────────

describe('Siblings', () => {
  it('Siblings of Bill includes Charlie, Percy, Ronald, Ginerva', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Bill', 'Siblings'), ['Charlie', 'Percy', 'Ronald', 'Ginerva']);
  });

  it('Siblings of Ginerva', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Ginerva', 'Siblings'), ['Bill', 'Charlie', 'Percy', 'Ronald']);
  });

  it('Siblings of Remus → NONE (only child)', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Remus', 'Siblings')).toBe('NONE');
  });

  it('Siblings of Rose includes Hugo', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Rose', 'Siblings')).toBe('Hugo');
  });
});

// ── Paternal-Uncle ────────────────────────────────────────────────────────────

describe('Paternal-Uncle', () => {
  it('Paternal-Uncle of Victoire (father=Bill) → Charlie, Percy, Ronald', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Victoire', 'Paternal-Uncle'), ['Charlie', 'Percy', 'Ronald']);
  });

  it('Paternal-Uncle of Hugo (father=Ronald) → Bill, Charlie, Percy', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Hugo', 'Paternal-Uncle'), ['Bill', 'Charlie', 'Percy']);
  });

  it('Paternal-Uncle of Draco (father=Malfoy, no tree-relatives) → NONE', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Draco', 'Paternal-Uncle')).toBe('NONE');
  });

  it('Paternal-Uncle of Remus (father=null, Victoire has no spouse) → NONE', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Remus', 'Paternal-Uncle')).toBe('NONE');
  });
});

// ── Maternal-Uncle ────────────────────────────────────────────────────────────

describe('Maternal-Uncle', () => {
  it('Maternal-Uncle of Draco (mother=Rose) → Hugo', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Draco', 'Maternal-Uncle')).toBe('Hugo');
  });

  it('Maternal-Uncle of William (mother=Darcy, no tree-relatives) → NONE', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('William', 'Maternal-Uncle')).toBe('NONE');
  });

  it('Maternal-Uncle of James (mother=Ginerva) → Bill, Charlie, Percy, Ronald', () => {
    const tree = buildArthurFamilyTree();
    expectNames(
      tree.getRelationship('James', 'Maternal-Uncle'),
      ['Bill', 'Charlie', 'Percy', 'Ronald'],
    );
  });
});

// ── Paternal-Aunt ─────────────────────────────────────────────────────────────

describe('Paternal-Aunt', () => {
  it('Paternal-Aunt of Victoire (father=Bill) → Ginerva', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Victoire', 'Paternal-Aunt')).toBe('Ginerva');
  });

  it('Paternal-Aunt of Ron (father=Albus) → Lily', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Ron', 'Paternal-Aunt')).toBe('Lily');
  });

  it('Paternal-Aunt of Ginny (father=Albus) → Lily', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Ginny', 'Paternal-Aunt')).toBe('Lily');
  });
});

// ── Maternal-Aunt ─────────────────────────────────────────────────────────────

describe('Maternal-Aunt', () => {
  it('Maternal-Aunt of Remus before any add (mother=Victoire) → Dominique', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Remus', 'Maternal-Aunt')).toBe('Dominique');
  });

  it('Maternal-Aunt of Remus after adding Minerva → Dominique, Minerva', () => {
    const tree = buildArthurFamilyTree();
    tree.addChild('Flora', 'Minerva', Gender.Female);
    expectNames(tree.getRelationship('Remus', 'Maternal-Aunt'), ['Dominique', 'Minerva']);
  });

  it('Maternal-Aunt of Albus (mother=Ginerva) → NONE (Ginerva has no sisters)', () => {
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Albus', 'Maternal-Aunt')).toBe('NONE');
  });
});

// ── Sister-In-Law ─────────────────────────────────────────────────────────────

describe('Sister-In-Law', () => {
  it('Lily Sister-In-Law → Darcy (James wife) + Alice (Albus wife)', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Lily', 'Sister-In-Law'), ['Darcy', 'Alice']);
  });

  it('Ronald Sister-In-Law → Audrey (Percy wife) + wives of Bill and Ginerva\'s husband\'s sisters', () => {
    const tree = buildArthurFamilyTree();
    // Ronald's spouse is Helen → Helen has no tree-sisters
    // Ronald's sisters: Ginerva
    // Ginerva's spouse: Harry (male) → not a wife
    // Ronald's brothers: Bill (wife=Flora), Charlie (no wife), Percy (wife=Audrey)
    // Sister-In-Law = spouse's sisters + wives of male siblings
    // Spouse (Helen) sisters → NONE
    // Male siblings with wives: Bill→Flora, Percy→Audrey
    expectNames(tree.getRelationship('Ronald', 'Sister-In-Law'), ['Flora', 'Audrey']);
  });

  it('Charlie Sister-In-Law → Flora (Bill wife) + Audrey (Percy wife) + Helen (Ronald wife)', () => {
    const tree = buildArthurFamilyTree();
    // Charlie has no spouse → no spouse sisters
    // Charlie's male siblings: Bill (wife=Flora), Percy (wife=Audrey), Ronald (wife=Helen)
    expectNames(
      tree.getRelationship('Charlie', 'Sister-In-Law'),
      ['Flora', 'Audrey', 'Helen'],
    );
  });
});

// ── Brother-In-Law ────────────────────────────────────────────────────────────

describe('Brother-In-Law', () => {
  it('Helen Brother-In-Law → Bill, Charlie, Percy (Ronald\'s brothers)', () => {
    const tree = buildArthurFamilyTree();
    expectNames(tree.getRelationship('Helen', 'Brother-In-Law'), ['Bill', 'Charlie', 'Percy']);
  });

  it('Alice Brother-In-Law → James (Albus brother)', () => {
    const tree = buildArthurFamilyTree();
    // Alice spouse = Albus; Albus's brothers = James
    // Alice's siblings → none in tree
    expect(tree.getRelationship('Alice', 'Brother-In-Law')).toBe('James');
  });

  it('Ginerva Brother-In-Law → Bill, Charlie, Percy, Ronald (Harry\'s brothers via spouse)', () => {
    // Harry has no tree relatives → no spouse brothers
    // Ginerva's male siblings with wives: Bill, Percy, Ronald → their husbands
    // Wait: Brother-In-Law = spouse's brothers + husbands of female siblings
    // Ginerva's spouse is Harry. Harry's brothers → none in tree
    // Ginerva's female siblings → none (Ginerva is the only female)
    const tree = buildArthurFamilyTree();
    expect(tree.getRelationship('Ginerva', 'Brother-In-Law')).toBe('NONE');
  });
});

// ── Extensibility: registering a custom relationship ─────────────────────────

describe('registerRelationship extensibility', () => {
  it('allows adding a custom "Grandchildren" relationship at runtime', () => {
    const { registerRelationship } = require('../src/relationships/RelationshipResolver');
    const tree = buildArthurFamilyTree();

    registerRelationship('Grandchildren', (p: any) =>
      p.children.flatMap((c: any) => c.children),
    );

    // Queen Margaret's grandchildren via Margaret → all gen-3 children
    const result = tree.getRelationship('Queen Margaret', 'Grandchildren');
    expect(result).not.toBe('NONE');
    expect(result).toContain('Victoire');
    expect(result).toContain('Rose');
    expect(result).toContain('Lily');
  });
});
