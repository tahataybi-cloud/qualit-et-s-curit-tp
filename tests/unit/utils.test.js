const { genererToken, classer } = require('../../src/utils');
test.each([[20, 'parfait'], [12, 'admis'], [10, 'admis'], [9, 'refusé']])('classer(%i) = %s', (note, attendu) => {
  expect(classer(note)).toBe(attendu);
});
test('jeton de 32 caractères hexadécimaux', () => expect(genererToken()).toMatch(/^[0-9a-f]{32}$/));
test('jetons distincts', () => expect(genererToken()).not.toBe(genererToken()));
