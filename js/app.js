import { FILIERES, valider, rechercher, trier } from "./etudiants.js";
import * as stockage from "./stockage.js";

const $ = (selecteur) => document.querySelector(selecteur);
let etudiants = [];

function remplirFilieres(select) {
  for (const [code, libelle] of Object.entries(FILIERES)) {
    select.add(new Option(libelle, code));
  }
}

function creerCarte(etudiant) {
  const li = document.createElement("li");
  li.className = "carte";
  li.dataset.matricule = etudiant.matricule;

  const nom = document.createElement("strong");
  nom.textContent = `${etudiant.nom} ${etudiant.prenom}`;

  const infos = document.createElement("small");
  infos.textContent = `${etudiant.matricule} · ${FILIERES[etudiant.filiere]}`;

  const bouton = document.createElement("button");
  bouton.className = "supprimer";
  bouton.type = "button";
  bouton.textContent = "Supprimer";
  bouton.setAttribute("aria-label", `Supprimer ${etudiant.nom} ${etudiant.prenom}`);

  li.append(nom, infos, bouton);
  return li;
}

function afficher() {
  const visibles = trier(
    rechercher(etudiants, $("#recherche").value, $("#filtre-filiere").value),
  );
  $("#liste").replaceChildren(...visibles.map(creerCarte));
  $("#compteur").textContent = `${visibles.length} étudiant(s)`;
}

async function recharger() {
  etudiants = await stockage.tous();
  afficher();
}

$("#formulaire").addEventListener("submit", async (evenement) => {
  evenement.preventDefault();
  const etudiant = Object.fromEntries(new FormData(evenement.currentTarget));
  etudiant.matricule = etudiant.matricule.trim().toUpperCase();
  etudiant.nom = etudiant.nom.trim().toUpperCase();
  etudiant.prenom = etudiant.prenom.trim();
  etudiant.telephone = etudiant.telephone.trim();

  const erreurs = valider(etudiant);
  if (etudiants.some((element) => element.matricule === etudiant.matricule)) {
    erreurs.push("Ce matricule existe déjà");
  }
  $("#erreur").textContent = erreurs.join(" · ");
  if (erreurs.length) {
    return;
  }

  $("#erreur").textContent = "";
  await stockage.enregistrer(etudiant);
  evenement.currentTarget.reset();
  await recharger();
});

$("#liste").addEventListener("click", async (evenement) => {
  const bouton = evenement.target.closest("button.supprimer");
  if (!bouton) {
    return;
  }

  const matricule = bouton.closest("li").dataset.matricule;
  if (confirm(`Supprimer l’étudiant ${matricule} ?`)) {
    await stockage.supprimer(matricule);
    await recharger();
  }
});

$("#recherche").addEventListener("input", afficher);
$("#filtre-filiere").addEventListener("change", afficher);
remplirFilieres($("#filtre-filiere"));
remplirFilieres($("#formulaire select[name=filiere]"));

try {
  await stockage.initialiser();
  await recharger();
} catch (erreur) {
  $("#erreur").textContent = `Impossible de charger les étudiants : ${erreur.message}`;
  console.error("Erreur lors du démarrage de GestÉtu :", erreur);
}

//---Étape3 : installation
let invitation = null;
window.addEventListener('beforeinstallprompt', (ev) => {
  ev.preventDefault(); //on garde l’invitation pour plus tard
  invitation= ev;
  $('#installer').hidden = false;
});
$('#installer').addEventListener('click', async () => {
  invitation.prompt();
  await invitation.userChoice; //’accepted’ ou’dismissed’
  invitation = null;
  $('#installer').hidden= true;
});
window.addEventListener('appinstalled',() => {$('#installer').hidden=true; });
const modeInstalle = matchMedia('(display-mode: standalone)').matches;
document.body.classList.toggle('installee' ,modeInstalle);

if('serviceWorker' in navigator){
window.addEventListener('load', async()=>{
try{
const reg=await navigator.serviceWorker.register('./sw.js');
console.log('Service worker actif, portée:', reg.scope);
} catch (e){
console.error('Échec de l\'enregistrement:',e);
}
});
}

//--- Étape4: service worker etmisesà jour
if('serviceWorker' in navigator) {
navigator.serviceWorker.register('sw.js').then((reg)=>{
constproposer=(sw)=>{
$('#maj').hidden= false;
$('#maj button').onclick= ()=>sw.postMessage('activer');
};
if (reg.waiting && navigator.serviceWorker.controller) proposer(reg.waiting);
reg.addEventListener('updatefound', () =>{
constnouveau=reg.installing;
nouveau.addEventListener('statechange',() =>{
if(nouveau.state=== 'installed' && navigator.serviceWorker.controller) proposer(nouveau);
});
});
});
letdejaRecharge = !navigator.serviceWorker.controller; //1revisite: pasderechargement
navigator.serviceWorker.addEventListener('controllerchange', ()=>{
if (!dejaRecharge){dejaRecharge =true;location.reload();}
});
}