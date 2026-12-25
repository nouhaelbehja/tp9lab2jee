import { useEffect, useRef, useState } from 'react';
import CompteForm from './CompteForm.jsx';
import CompteList from './CompteList.jsx';
import { comptesApi, monnaie } from './comptes.js';

export default function App() {
  const [comptes, setComptes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [connecte, setConnecte] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState(null);
  const [enEdition, setEnEdition] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);
  const [versionFormulaire, setVersionFormulaire] = useState(0);
  const [filtre, setFiltre] = useState('');
  const [type, setType] = useState('');
  const panneau = useRef(null);
  const dialogue = useRef(null);

  async function charger(signal) {
    setChargement(true);
    setMessage(null);
    try {
      setComptes(await comptesApi.lister(signal));
      setConnecte(true);
    } catch (erreur) {
      if (erreur.name === 'AbortError') return;
      setConnecte(false);
      setMessage({ erreur: true, texte: 'Impossible de charger les comptes. Vérifie que le TP 8 est démarré.' });
    } finally {
      if (!signal?.aborted) setChargement(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    charger(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (aSupprimer) dialogue.current.showModal();
    else dialogue.current.close();
  }, [aSupprimer]);

  function modifier(compte) {
    setEnEdition(compte);
    setMessage(null);
    panneau.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function viderFormulaire() {
    setEnEdition(null);
    setVersionFormulaire((version) => version + 1);
  }

  async function enregistrer(saisie) {
    setEnCours(true);
    setMessage(null);
    try {
      if (enEdition) {
        const compte = await comptesApi.modifier(enEdition.id, saisie);
        setComptes((liste) => liste.map((item) => item.id === compte.id ? compte : item));
      } else {
        const compte = await comptesApi.creer(saisie);
        setComptes((liste) => [...liste, compte]);
      }
      setMessage({ texte: enEdition ? 'Compte mis à jour.' : 'Compte créé.' });
      viderFormulaire();
    } catch (erreur) {
      setMessage({ erreur: true, texte: erreur.message });
    } finally {
      setEnCours(false);
    }
  }

  async function supprimer() {
    if (!aSupprimer || enCours) return;
    const { id } = aSupprimer;
    setEnCours(true);
    setMessage(null);
    try {
      await comptesApi.supprimer(id);
      setComptes((liste) => liste.filter((item) => item.id !== id));
      if (enEdition?.id === id) viderFormulaire();
      setMessage({ texte: 'Compte supprimé.' });
    } catch (erreur) {
      setMessage({ erreur: true, texte: erreur.message });
    } finally {
      setEnCours(false);
      setASupprimer(null);
    }
  }

  const recherche = filtre.trim().toLocaleLowerCase('fr');
  const visibles = comptes.filter((compte) =>
    (!type || compte.type === type) &&
    (compte.titulaire + ' ' + compte.agence + ' ' + compte.id).toLocaleLowerCase('fr').includes(recherche));
  const actifs = comptes.filter((compte) => compte.actif).length;
  const totalMad = comptes.filter((compte) => compte.devise === 'MAD')
    .reduce((centimes, compte) => centimes + Math.round(compte.solde * 100), 0) / 100;

  return (
    <>
      <header className="app-header">
        <div className="app-shell header-row">
          <div className="brand"><span aria-hidden="true">A</span> Atlas Banque</div>
          <div className={'connexion ' + (connecte ? 'online' : '')}>
            <span aria-hidden="true" />{chargement ? 'Connexion…' : connecte ? 'API connectée' : 'API indisponible'}
          </div>
        </div>
      </header>
      <main className="app-shell">
        <div className="page-heading">
          <div><h1>Comptes bancaires</h1><p>Consulte et gère les comptes par titulaire, agence et devise.</p></div>
          <button type="button" className="btn refresh" onClick={() => charger()} disabled={chargement || enCours}>Actualiser</button>
        </div>
        <div className="stats">
          <div className="stat"><span>Comptes enregistrés</span><strong>{comptes.length}</strong></div>
          <div className="stat"><span>Comptes actifs</span><strong>{actifs}</strong></div>
          <div className="stat balance"><span>Solde cumulé en dirhams</span><strong>{monnaie(totalMad, 'MAD')}</strong></div>
        </div>
        {message && <div role={message.erreur ? 'alert' : 'status'}
          className={'feedback ' + (message.erreur ? 'failure' : 'success')}>{message.texte}</div>}
        <div className="workspace-grid">
          <section className="panel registry" aria-labelledby="registry-title">
            <div className="panel-head">
              <h2 id="registry-title">Registre des comptes</h2>
              {!chargement && <span className="result-count">{visibles.length} sur {comptes.length}</span>}
            </div>
            <div className="filters">
              <label><span className="visually-hidden">Rechercher</span>
                <input type="search" className="form-control" value={filtre}
                  onChange={(event) => setFiltre(event.target.value)} placeholder="Titulaire, agence ou identifiant" />
              </label>
              <label><span className="visually-hidden">Filtrer par type</span>
                <select className="form-select" value={type} onChange={(event) => setType(event.target.value)}>
                  <option value="">Tous les types</option><option value="COURANT">Courant</option><option value="EPARGNE">Épargne</option>
                </select>
              </label>
            </div>
            <CompteList comptes={visibles} chargement={chargement} enCours={enCours}
              onModifier={modifier} onSupprimer={setASupprimer} />
          </section>
          <section className="panel editor" ref={panneau} aria-labelledby="editor-title">
            <div className="panel-head"><h2 id="editor-title">{enEdition ? 'Modifier le compte' : 'Nouveau compte'}</h2></div>
            <CompteForm key={(enEdition?.id || 'nouveau') + ':' + versionFormulaire} compte={enEdition}
              enCours={enCours || !connecte} onEnregistrer={enregistrer} onAnnuler={viderFormulaire} />
          </section>
        </div>
      </main>
      <dialog ref={dialogue} onCancel={(event) => {
        event.preventDefault();
        if (!enCours) setASupprimer(null);
      }} aria-labelledby="delete-title">
        <h2 id="delete-title">Supprimer le compte</h2>
        <p>Confirmer la suppression du compte de {aSupprimer?.titulaire} ?</p>
        <div className="form-actions">
          <button className="btn btn-light" onClick={() => setASupprimer(null)} disabled={enCours} autoFocus>Annuler</button>
          <button className="btn btn-danger" onClick={supprimer} disabled={enCours}>Supprimer le compte</button>
        </div>
      </dialog>
    </>
  );
}
