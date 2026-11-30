const { test, expect } = require('@playwright/test');
test('connexion depuis le navigateur', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Adresse e-mail').fill('demo@example.com');
  await page.getByLabel('Mot de passe').fill('atelier-local');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('status')).toHaveText('Connexion réussie');
});
test('mauvais identifiants', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Adresse e-mail').fill('demo@example.com');
  await page.getByLabel('Mot de passe').fill('incorrect');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('status')).toHaveText('identifiants invalides');
});
