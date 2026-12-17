
// stockage.js — Version 1 : localStorage
// (Remplacée par IndexedDB à l'étape 6)

const CLE = 'gestetu-etudiants';

// Lire tous les étudiants enregistrés
const lireTout = () =>
    JSON.parse(localStorage.getItem(CLE) ?? '[]');

// Enregistrer toute la liste des étudiants
const ecrireTout = (liste) =>
    localStorage.setItem(CLE, JSON.stringify(liste));

/**
 * Premier lancement :
 * On charge le jeu de données de départ.
 */
export async function initialiser() {
    if (localStorage.getItem(CLE) === null) {
        const reponse = await fetch('donnees.json');
        const donnees = await reponse.json();

        ecrireTout(donnees);
    }
}

// Récupérer tous les étudiants
export async function tous() {
    return lireTout();
}

// Ajouter ou modifier un étudiant
export async function enregistrer(e) {
    const liste = lireTout();

    const nouvelleListe = [
        ...liste.filter((x) => x.matricule !== e.matricule),
        e
    ];

    ecrireTout(nouvelleListe);
}

// Supprimer un étudiant par son matricule
export async function supprimer(matricule) {
    const nouvelleListe = lireTout().filter(
        (x) => x.matricule !== matricule
    );

    ecrireTout(nouvelleListe);
}
