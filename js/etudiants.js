
// etudiants.js — Règles de gestion
// Fonctions pures, sans DOM, testables avec Node.js

export const FILIERES = {
    GL: 'Génie logiciel',
    RT: 'Réseaux et télécoms',
    IG: 'Informatique de gestion'
};

/**
 * Renvoie la liste des erreurs d'un étudiant.
 * Retourne un tableau vide si tout est correct.
 */
export function valider(e) {
    const erreurs = [];

    // Vérification du matricule
    if (!/^[A-Z]{2}\d-\d{3}$/.test(e.matricule)) {
        erreurs.push('Matricule attendu : GL3-001');
    }

    // Vérification du nom et du prénom
    if (!e.nom.trim() || !e.prenom.trim()) {
        erreurs.push('Nom et prénom obligatoires');
    }

    // Vérification de la filière
    if (!(e.filiere in FILIERES)) {
        erreurs.push('Filière inconnue');
    }

    // Vérification du numéro de téléphone
    if (
        e.telephone &&
        !/^(\+242)?0[4-6]\d{7}$/.test(
            e.telephone.replace(/\s/g, '')
        )
    ) {
        erreurs.push('Téléphone attendu : 06 123 4567');
    }

    return erreurs;
}

// Supprime les accents et convertit en minuscules
const simplifier = (s) =>
    s.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

/**
 * Filtre par texte (nom, prénom, matricule)
 * sans tenir compte des accents, et par filière.
 */
export function rechercher(etudiants, texte, filiere = '') {
    const t = simplifier(texte.trim());

    return etudiants.filter((e) =>
        (!filiere || e.filiere === filiere) &&
        simplifier(`${e.matricule}${e.nom}${e.prenom}`).includes(t)
    );
}

/**
 * Trie les étudiants par nom puis par prénom.
 * Ne modifie pas le tableau original.
 */
export const trier = (etudiants) =>
    [...etudiants].sort(
        (a, b) =>
            a.nom.localeCompare(b.nom, 'fr') ||
            a.prenom.localeCompare(b.prenom, 'fr')
    );
