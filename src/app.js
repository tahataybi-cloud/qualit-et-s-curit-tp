const express = require('express');
const path = require('node:path');
const db = require('./db');

const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/users/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ erreur: 'id invalide' });
  try {
    const user = await db.findUser(id);
    if (!user) return res.status(404).json({ erreur: 'utilisateur introuvable' });
    return res.json(user);
  } catch (error) {
    return next(error);
  }
});

// Identifiants pédagogiques locaux prévus par le sujet ; ne pas utiliser en production.
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'demo@example.com' && password === 'atelier-local') {
    return res.json({ message: 'Connexion réussie' });
  }
  return res.status(401).json({ erreur: 'identifiants invalides' });
});

app.use((error, req, res, next) => { // Signature à quatre arguments requise par Express.
  res.status(500).json({ erreur: 'erreur interne' });
});

module.exports = app;
