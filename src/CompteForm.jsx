import { useState } from 'react';
import { nomsTypes } from './comptes.js';

function dateLocale() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((valeur) => String(valeur).padStart(2, '0')).join('-');
}

export default function CompteForm({ compte, enCours, onEnregistrer, onAnnuler }) {
  const [champs, setChamps] = useState(() => compte || {
    titulaire: '', agence: '', solde: '', dateCreation: dateLocale(),
    type: 'COURANT', devise: 'MAD', actif: true,
  });

  function changer({ target }) {
    const { name, type, checked, value } = target;
    setChamps((precedent) => ({ ...precedent, [name]: type === 'checkbox' ? checked : value }));
    if (target.validity.customError) target.setCustomValidity('');
  }

  function soumettre(event) {
    event.preventDefault();
    const form = event.currentTarget;
    for (const nom of ['titulaire', 'agence']) {
      if (!champs[nom].trim()) {
        form.elements[nom].setCustomValidity('Renseigne ce champ.');
        form.reportValidity();
        return;
      }
    }
    const { titulaire, agence, solde, dateCreation, type, devise, actif } = champs;
    onEnregistrer({ titulaire: titulaire.trim(), agence: agence.trim(), solde: Number(solde),
      dateCreation, type, devise, actif });
  }

  return (
    <form onSubmit={soumettre} className="compte-form">
      <fieldset disabled={enCours}>
        <div className="form-grid">
          <label className="full">Titulaire
            <input className="form-control" name="titulaire" value={champs.titulaire} onChange={changer}
              placeholder="Ex. Amal Idrissi" required maxLength={100} />
          </label>
          <label className="full">Agence
            <input className="form-control" name="agence" value={champs.agence} onChange={changer}
              placeholder="Ex. Rabat Agdal" required maxLength={80} />
          </label>
          <label>Solde
            <input className="form-control" name="solde" value={champs.solde} onChange={changer}
              type="number" inputMode="decimal" required min="0" max="999999999999.99" step="0.01" placeholder="0,00" />
          </label>
          <label>Devise
            <select className="form-select" name="devise" value={champs.devise} onChange={changer}>
              <option>MAD</option><option>EUR</option><option>USD</option>
            </select>
          </label>
          <label className="full">Date de création
            <input className="form-control" name="dateCreation" value={champs.dateCreation} onChange={changer}
              type="date" required max={dateLocale()} />
          </label>
          <label className="full">Type de compte
            <select className="form-select" name="type" value={champs.type} onChange={changer}>
              {Object.entries(nomsTypes).map(([cle, libelle]) => <option key={cle} value={cle}>{libelle}</option>)}
            </select>
          </label>
          <label className="full form-check form-switch">
            <input className="form-check-input" name="actif" type="checkbox" checked={champs.actif} onChange={changer} />
            Compte actif
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn action-primary">{compte ? 'Enregistrer' : 'Créer le compte'}</button>
          {compte && <button type="button" className="btn btn-light" onClick={onAnnuler}>Annuler</button>}
        </div>
      </fieldset>
    </form>
  );
}
