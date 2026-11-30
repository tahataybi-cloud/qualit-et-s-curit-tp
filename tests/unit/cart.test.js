const { total } = require('../../src/cart');
test('panier vide', () => expect(total([])).toBe(0));
test('quantités prises en compte', () => expect(total([{ price: 12, quantity: 3 }])).toBe(36));
test('arrondi monétaire', () => expect(total([{ price: 0.1, quantity: 3 }])).toBe(0.3));
