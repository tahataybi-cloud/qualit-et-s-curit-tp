function total(items) {
  return Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
}

function remise(amount, percent) {
  return Math.round(amount * (1 - percent / 100) * 100) / 100;
}

module.exports = { total, remise };
