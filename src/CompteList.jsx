import { dateLisible, monnaie, nomsTypes } from './comptes.js';

export default function CompteList({ comptes, chargement, enCours, onModifier, onSupprimer }) {
  if (chargement) return <p className="empty">Chargement des comptes…</p>;
  if (!comptes.length) return <p className="empty">Aucun compte à afficher.</p>;

  return (
    <div className="table-responsive">
      <table className="table comptes-table align-middle">
        <thead>
          <tr>
            <th scope="col">Titulaire</th><th scope="col">Type</th><th scope="col">Solde</th>
            <th scope="col">Statut</th><th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {comptes.map((compte) => (
            <tr key={compte.id}>
              <td>
                <div className="identity">
                  <span className="initials" aria-hidden="true">
                    {compte.titulaire.split(/\s+/).slice(0, 2).map((mot) => mot[0]).join('').toUpperCase()}
                  </span>
                  <div><strong>{compte.titulaire}</strong><small>{compte.agence} · n° {compte.id}</small></div>
                </div>
              </td>
              <td>{nomsTypes[compte.type]}<small>{dateLisible(compte.dateCreation)}</small></td>
              <td className="amount">{monnaie(compte.solde, compte.devise)}</td>
              <td><span className={'account-status ' + (compte.actif ? 'active' : 'inactive')}>
                {compte.actif ? 'Actif' : 'Inactif'}
              </span></td>
              <td className="row-actions">
                <button type="button" className="btn btn-sm edit-action" disabled={enCours}
                  aria-label={'Modifier ' + compte.titulaire} onClick={() => onModifier(compte)}>Modifier</button>
                <button type="button" className="btn btn-sm delete-action" disabled={enCours}
                  aria-label={'Supprimer ' + compte.titulaire} onClick={() => onSupprimer(compte)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
