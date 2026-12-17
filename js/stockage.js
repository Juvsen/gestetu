// Version 1 : localStorage (remplacée par IndexedDB à l’étape 6).
const CLE = "gestetu-etudiants";
const lireTout = () => JSON.parse(localStorage.getItem(CLE) ?? "[]");
const ecrireTout = (liste) => localStorage.setItem(CLE, JSON.stringify(liste));

/** Premier lancement : charge le jeu de données de départ. */
export async function initialiser() {
  if (localStorage.getItem(CLE) === null) {
    const reponse = await fetch("donnees.json");
    if (!reponse.ok) {
      throw new Error(`Impossible de charger donnees.json (${reponse.status}).`);
    }
    ecrireTout(await reponse.json());
  }
}

export async function tous() {
  return lireTout();
}

export async function enregistrer(etudiant) {
  ecrireTout([
    ...lireTout().filter((element) => element.matricule !== etudiant.matricule),
    etudiant,
  ]);
}

export async function supprimer(matricule) {
  ecrireTout(lireTout().filter((etudiant) => etudiant.matricule !== matricule));
}
