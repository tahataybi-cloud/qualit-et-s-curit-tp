const { remise } = require('../../src/cart');
test('sans remise', () => expect(remise(100, 0)).toBe(100));
test('remise de vingt pour cent', () => expect(remise(100, 20)).toBe(80));
test('remise totale', () => expect(remise(100, 100)).toBe(0));
