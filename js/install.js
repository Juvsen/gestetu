let invite = null;
const bouton = document.querySelector('#installer');
window.addEventListener('beforeinstallprompt',(e)=>{
    e.preventDefault(); //empêche la mini-barre automatique
    invite=e; //ongardel’événementpourplustard
    bouton.hidden = false;
});
bouton.addEventListener('click', async () => {
    invite.prompt();
    const {outcome} = await invite.userChoice; // ’accepted’ou’dismissed’
    invite=null;
    bouton.hidden =true;
});
window.addEventListener('appinstalled',() => console.log('Installée !'));

const installee =
    matchMedia('(display-mode:standalone)').matches||
    navigator.standalone ===true; //ancieniOS
if (!installee && /iPhone|iPad/.test(navigator.userAgent)) {
afficherAide('Touchez Partager puis « Sur l\’écran d\’accueil»');
}
