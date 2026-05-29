import * as fs from 'fs';
import * as path from 'path';
import { buildArthurFamilyTree } from './initialization';
import { Gender } from './models/Person';

// ── Helpers ──────────────────────────────────────────────────────────────────

function parseGender(raw: string): Gender | null {
  if (raw === 'Male')   return Gender.Male;
  if (raw === 'Female') return Gender.Female;
  return null;
}

/**
 * Tokenise a command line, respecting double-quoted tokens.
 *
 * Examples:
 *   ADD_CHILD Flora Minerva Female
 *     → ['ADD_CHILD', 'Flora', 'Minerva', 'Female']
 *
 *   GET_RELATIONSHIP "King Arthur" Maternal-Aunt
 *     → ['GET_RELATIONSHIP', 'King Arthur', 'Maternal-Aunt']
 *
 * This lets callers use quoted names that contain spaces (e.g. "King Arthur")
 * while keeping the common single-word-name syntax unquoted.
 */
function tokenise(line: string): string[] {
  const tokens: string[] = [];
  const re = /"([^"]+)"|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(line)) !== null) {
    tokens.push(match[1] ?? match[2]);
  }
  return tokens;
}

// ── Command processor ────────────────────────────────────────────────────────

export function processFile(filePath: string): void {
  if (!fs.existsSync(filePath)) {
    console.error(`Error: file not found – ${filePath}`);
    process.exit(1);
  }

  const tree = buildArthurFamilyTree();

  const lines = fs
    .readFileSync(filePath, 'utf-8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#')); // allow comment lines

  for (const line of lines) {
    const parts = tokenise(line);
    const command = parts[0]?.toUpperCase();

    if (command === 'ADD_CHILD') {
      const [, motherName, childName, genderStr] = parts;

      if (!motherName || !childName || !genderStr) {
        console.log('CHILD_ADDITION_FAILED');
        continue;
      }

      const gender = parseGender(genderStr);
      if (!gender) {
        console.log('CHILD_ADDITION_FAILED');
        continue;
      }

      console.log(tree.addChild(motherName, childName, gender));

    } else if (command === 'GET_RELATIONSHIP') {
      const [, name, relationship] = parts;

      if (!name || !relationship) {
        console.log('NONE');
        continue;
      }

      console.log(tree.getRelationship(name, relationship));

    } else {
      // Unknown commands are silently skipped, consistent with the
      // "deliberately underspecified" note in the challenge brief.
    }
  }
}

// ── CLI entry point ──────────────────────────────────────────────────────────

if (require.main === module) {
  const filePath = process.argv[2];

  if (!filePath) {
    console.error('Usage: ts-node src/index.ts <path-to-input-file>');
    process.exit(1);
  }

  processFile(path.resolve(filePath));
}
