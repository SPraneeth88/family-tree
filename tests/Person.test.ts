import { Person, Gender } from '../src/models/Person';

describe('Person', () => {
  describe('siblings', () => {
    it('returns empty array when person has no mother', () => {
      const p = new Person('Orphan', Gender.Male);
      expect(p.siblings).toEqual([]);
    });

    it('returns empty array for an only child', () => {
      const mother = new Person('Mother', Gender.Female);
      const child = new Person('Child', Gender.Male);
      child.mother = mother;
      mother.children.push(child);
      expect(child.siblings).toEqual([]);
    });

    it('does not include the person themselves', () => {
      const mother = new Person('Mother', Gender.Female);
      const a = new Person('A', Gender.Male);
      const b = new Person('B', Gender.Female);
      a.mother = mother;
      b.mother = mother;
      mother.children.push(a, b);
      expect(a.siblings).toEqual([b]);
      expect(b.siblings).toEqual([a]);
    });

    it('preserves insertion order', () => {
      const mother = new Person('Mother', Gender.Female);
      const names = ['First', 'Second', 'Third'];
      const children = names.map((n) => {
        const c = new Person(n, Gender.Male);
        c.mother = mother;
        mother.children.push(c);
        return c;
      });
      expect(children[0].siblings).toEqual([children[1], children[2]]);
    });
  });

  describe('brothers / sisters', () => {
    let mother: Person;
    let son: Person;
    let daughter: Person;

    beforeEach(() => {
      mother   = new Person('Mother', Gender.Female);
      son      = new Person('Son',    Gender.Male);
      daughter = new Person('Daughter', Gender.Female);
      son.mother      = mother;
      daughter.mother = mother;
      mother.children.push(son, daughter);
    });

    it('brothers returns male siblings only', () => {
      expect(daughter.brothers).toEqual([son]);
    });

    it('sisters returns female siblings only', () => {
      expect(son.sisters).toEqual([daughter]);
    });
  });

  describe('sons / daughters', () => {
    it('sons returns male children', () => {
      const p = new Person('Parent', Gender.Female);
      const s = new Person('Son',      Gender.Male);
      const d = new Person('Daughter', Gender.Female);
      p.children.push(s, d);
      expect(p.sons).toEqual([s]);
    });

    it('daughters returns female children', () => {
      const p = new Person('Parent', Gender.Female);
      const s = new Person('Son',      Gender.Male);
      const d = new Person('Daughter', Gender.Female);
      p.children.push(s, d);
      expect(p.daughters).toEqual([d]);
    });
  });
});
