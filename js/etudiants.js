// Règles de gestion pures, sans dépendance au navigateur.
export const FILIERES = {
  GL: "Génie logiciel",
  RT: "Réseaux et télécoms",
  IG: "Informatique de gestion",
};

export function valider(etudiant) {
  const erreurs = [];

  if (!/^[A-Z]{2}\d-\d{3}$/.test(etudiant.matricule)) {
    erreurs.push("Matricule attendu : GL3-001");
  }
  if (!etudiant.nom.trim() || !etudiant.prenom.trim()) {
    erreurs.push("Nom et prénom obligatoires");
  }
  if (!Object.hasOwn(FILIERES, etudiant.filiere)) {
    erreurs.push("Filière inconnue");
  }
  if (
    etudiant.telephone &&
    !/^(?:\+242)?0[4-6]\d{7}$/.test(etudiant.telephone.replace(/\s/g, ""))
  ) {
    erreurs.push("Téléphone attendu : 06 123 4567");
  }

  return erreurs;
}

const simplifier = (texte) =>
  texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function rechercher(etudiants, texte, filiere = "") {
  const terme = simplifier(texte.trim());

  return etudiants.filter(
    (etudiant) =>
      (!filiere || etudiant.filiere === filiere) &&
      simplifier(`${etudiant.matricule} ${etudiant.nom} ${etudiant.prenom}`).includes(terme),
  );
}

export const trier = (etudiants) =>
  [...etudiants].sort(
    (a, b) =>
      a.nom.localeCompare(b.nom, "fr") ||
      a.prenom.localeCompare(b.prenom, "fr"),
  );

exportconstMATIERES = {
  PWA: { libelle:'Développement PWA', coef: 4 }, BDD: { libelle: 'Bases de données', coef: 3 },
  ALG: { libelle:'’Algorithmique’', coef: 3 }, ANG: { libelle:'Anglais technique', coef: 2 },
};
/**Moyennepondéréeparlescoefficients,arrondie aucentième; nulls’iln’yaaucunenote.*/
export function moyenne(notes) {
  const coefs = notes.reduce((s, n) => s + MATIERES[n.matiere].coef, 0);
  if (coefs === 0) return null;
  const total = notes.reduce((s, n) => s + n.note * MATIERES[n.matiere].coef, 0);
  return Math.round((total / coefs) * 100) / 100;
}
