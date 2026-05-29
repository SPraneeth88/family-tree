# Family Tree – Glynac Data Engineer Coding Challenge

A **TypeScript** implementation of the Arthur family tree supporting two operations:
- **`ADD_CHILD`** – add a child to any family through the mother
- **`GET_RELATIONSHIP`** – retrieve all relatives matching a given relationship type

---

## Requirements

- **Node.js** ≥ 18
- **npm** ≥ 9

---

## Setup

```bash
git clone <repo>
cd family-tree
npm install
```

---

## Running the program

The program reads commands from a text file passed as a command-line argument
and prints results to stdout.

```bash
# Using npm (note the -- to pass args through npm)
npm start -- input.txt

# Or directly with ts-node
npx ts-node --transpile-only src/index.ts input.txt

# Or compile first, then run
npm run build
node dist/index.js input.txt
```

A sample input file (`input.txt`) is included in the repo.

---

## Running the tests

```bash
# Run Jest test suite (requires npm install)
npm test

# Run with coverage report
npm run test:coverage

# Run the standalone verification script (no Jest required)
npm run verify
```

The standalone `tests/verify.ts` script can be run without `npm install` and
covers all the same scenarios as the Jest suite. It is provided as a fallback
for reviewers who want to see results immediately.

---

## Type checking

```bash
npm run typecheck
```

---

## Input file format

One command per line. Blank lines and lines starting with `#` are ignored.
Names containing spaces must be quoted.

```
ADD_CHILD  <mother-name>  <child-name>  <Male|Female>
GET_RELATIONSHIP  <name>  <relationship>
```

Examples:

```
ADD_CHILD Flora Minerva Female
GET_RELATIONSHIP Remus Maternal-Aunt
GET_RELATIONSHIP "Queen Margaret" Son
GET_RELATIONSHIP Lily Sister-In-Law
```

---

## Output format

| Situation | Output |
|---|---|
| Child successfully added | `CHILD_ADDED` |
| Parent found but is male | `CHILD_ADDITION_FAILED` |
| Mother name not in tree | `PERSON_NOT_FOUND` |
| Duplicate child name | `CHILD_ADDITION_FAILED` |
| Relationship resolved | Space-separated names in insertion order |
| Person not in tree | `PERSON_NOT_FOUND` |
| No results / unknown relationship | `NONE` |

---

## Supported relationships

| Name | Definition |
|---|---|
| `Son` | Male children |
| `Daughter` | Female children |
| `Siblings` | All siblings (same mother), any gender |
| `Paternal-Uncle` | Father's brothers |
| `Maternal-Uncle` | Mother's brothers |
| `Paternal-Aunt` | Father's sisters |
| `Maternal-Aunt` | Mother's sisters |
| `Sister-In-Law` | Spouse's sisters + wives of male siblings |
| `Brother-In-Law` | Spouse's brothers + husbands of female siblings |

New relationships can be added **without modifying any existing code**:

```typescript
import { registerRelationship } from './src/relationships/RelationshipResolver';

registerRelationship('Grandchildren', (p) =>
  p.children.flatMap((c) => c.children)
);
```

---

## Project structure

```
src/
├── models/
│   └── Person.ts                  # Domain model; Gender enum; computed helpers
├── relationships/
│   └── RelationshipResolver.ts    # Open registry of named relationship functions
├── FamilyTree.ts                  # Core class: person store + addChild/getRelationship
├── initialization.ts              # Builds the initial Arthur family tree
└── index.ts                       # CLI entry point; command file parser

tests/
├── Person.test.ts                 # Unit tests for the Person model
├── addChild.test.ts               # All ADD_CHILD scenarios including edge cases
├── getRelationship.test.ts        # All GET_RELATIONSHIP scenarios + extensibility
└── verify.ts                      # Standalone verification script (no Jest needed)
```

---

## Design decisions

### Data model (`Person`)

Each `Person` stores direct object references to `mother`, `father`, `spouse`,
and `children`. Relationship traversal is a simple chain of property accesses —
O(1) per hop — with no repeated map lookups.

`children` is an ordered `Array` so results are returned in insertion order,
satisfying the spec requirement directly.

### Relationship resolver as a registry (Open/Closed Principle)

Relationships are stored as a `Map<string, (person: Person) => Person[]>`.
To add a new relationship, call `registerRelationship(name, fn)` anywhere —
no changes to the resolver, `FamilyTree`, or any existing relationship function.

### Separation of concerns (Single Responsibility Principle)

| Module | Responsibility |
|---|---|
| `Person` | Pure domain object; no knowledge of storage or relationships |
| `RelationshipResolver` | Stateless, pure functions; no knowledge of storage |
| `FamilyTree` | Manages the name-keyed `Map`; validates all runtime mutations |
| `initialization.ts` | Trusted setup data; populates the tree via `_register` |
| `index.ts` | I/O only — reads the file, tokenises, prints; no business logic |

### Initialisation vs. runtime path

The `buildArthurFamilyTree` function wires objects directly using `_register`
(prefixed to signal internal use) because the initial data is statically known
and correct. The public `addChild` method is the validated path for all
runtime mutations — it checks existence, gender, and uniqueness before accepting
a new child.

---

## Assumptions

1. **Children are added only through the mother.** The mother must already exist
   in the tree and be female. The child's father is inferred automatically from
   the mother's spouse.

2. **Names are unique** across the entire tree. Attempting to add a duplicate
   name returns `CHILD_ADDITION_FAILED`.

3. **Unknown relationship names** return `NONE` (same as "no results") because
   the spec does not define a separate error code for this case.

4. **`Siblings` returns all siblings regardless of gender.** The spec sample on
   page 9 shows `Victoire Dominique Louis` for `Minerva Siblings` — omitting
   `Ted`. This appears to be an editorial oversight: `Ted` is clearly a child
   of Flora in the diagram and is included in the output.

5. **Victoire** has no named spouse in the diagram. `Remus` is initialised with
   `father = null`.

6. **No persistence.** The tree lives in-memory for the duration of a single
   process run, as required by the spec.

7. **Names with spaces** (e.g. `King Arthur`, `Queen Margaret`) must be quoted
   in the input file: `GET_RELATIONSHIP "Queen Margaret" Son`.
