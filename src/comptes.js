const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const url = base + '/comptes';

async function appeler(suffixe = '', options = {}) {
  const { body, ...rest } = options;
  const response = await fetch(url + suffixe, {
    ...rest,
    headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const erreur = await response.json().catch(() => null);
    throw new Error(erreur?.detail || 'La requête a échoué (HTTP ' + response.status + ').');
  }

  return response.status === 204 ? undefined : response.json();
}

export const comptesApi = {
  lister: (signal) => appeler('', { signal }),
  creer: (compte) => appeler('', { method: 'POST', body: compte }),
  modifier: (id, compte) => appeler('/' + id, { method: 'PUT', body: compte }),
  supprimer: (id) => appeler('/' + id, { method: 'DELETE' }),
};

export const nomsTypes = { COURANT: 'Courant', EPARGNE: 'Épargne' };

export function monnaie(montant, devise) {
  return new Intl.NumberFormat('fr-MA', { style: 'currency', currency: devise, currencyDisplay: 'code' })
    .format(montant);
}

export function dateLisible(valeur) {
  return new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC' }).format(new Date(valeur + 'T00:00:00Z'));
}
