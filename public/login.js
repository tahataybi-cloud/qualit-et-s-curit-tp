document.querySelector('#login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = document.querySelector('#result');
  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(event.target))),
    });
    const data = await response.json();
    result.textContent = data.message || data.erreur;
  } catch {
    result.textContent = 'Serveur inaccessible';
  }
});
