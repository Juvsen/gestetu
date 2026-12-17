import{FILIERES,MATIERES,valider,rechercher,trier,moyenne} from './etudiants.js';import * as stockage from "./stockage.js";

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
//--- Étape6: fichedel’étudiant, notes etsauvegarde
let ficheCourante =null;
async function ouvrirFiche(matricule){
const e= etudiants.find((x)=>x.matricule===matricule);
ficheCourante =e;
$('#fiche-titre').textContent='${e.nom} ${e.prenom}';
$('#fiche-infos').textContent='${e.matricule} · ${FILIERES[e.filiere]} · ${e.telephone || ’sans téléphone’}';
const notes=await stockage.notesDe(matricule);
$('#fiche-notes').replaceChildren(...notes.map((n)=>{
const tr=document.createElement('tr');
for(const v of[MATIERES[n.matiere].libelle,MATIERES[n.matiere].coef,n.note])
tr.insertCell().textContent=v;
return tr;
}));
constm= moyenne(notes);
$('#fiche-moyenne').textContent= m ===null? '–':'${m}/20';
if(!$('#fiche').open) $('#fiche').showModal();
}
$('#liste').addEventListener('click', (ev) =>{
const carte= ev.target.closest('li.carte');
if(carte && !ev.target.closest('button'))ouvrirFiche(carte.dataset.matricule);
});

for(const[code,m] of Object.entries(MATIERES))$('#form-noteselect').add(new Option(m.libelle,code));
$('#form-note').addEventListener('submit', async(ev)=> {
ev.preventDefault();
const{matiere, note}= Object.fromEntries(newFormData(ev.target));
await stockage.enregistrerNote({matricule:ficheCourante.matricule,matiere,note:Number(note)});
ev.target.reset();
await ouvrirFiche(ficheCourante.matricule);
});
$('#fermer-fiche').addEventListener('click',()=>$('#fiche').close());
$('#exporter').addEventListener('click',async() => {
const json=JSON.stringify(await stockage.exporter(),null,1);
constlien=document.createElement('a');
lien.href=URL.createObjectURL(newBlob([json],{type:'application/json' }));
lien.download ='gestetu-sauvegarde.json';
lien.click();
});
$('#importer').addEventListener('change',async(ev)=> {
if(!ev.target.files[0]) return;
await stockage.importerTout(JSON.parse(await ev.target.files[0].text()));
await recharger();
});

