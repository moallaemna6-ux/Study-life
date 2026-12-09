// ===== ONGLET PLUS : APPARENCE + SAUVEGARDE =====
const CLES_DONNEES = ["taches", "operations", "matieres", "habitudes"];

// --- Apparence ---
const choixTheme = document.getElementById("choixTheme");
choixTheme.value = localStorage.getItem("theme") || "clair";
choixTheme.addEventListener("change", () => {
  localStorage.setItem("theme", choixTheme.value);
  appliquerTheme();
});

// --- Messages ---
const messageSauvegarde = document.getElementById("messageSauvegarde");
function afficherMessage(texte, ok) {
  messageSauvegarde.textContent = texte;
  messageSauvegarde.className = "message " + (ok ? "ok" : "erreur");
}

// --- Export ---
const zoneExport = document.getElementById("zoneExport");
const actionsExport = document.getElementById("actionsExport");

function construireSauvegarde() {
  const donnees = {};
  CLES_DONNEES.forEach(cle => { donnees[cle] = lireListe(cle); });
  return JSON.stringify({
    application: "STUDY LIFE",
    version: 1,
    date: new Date().toISOString(),
    donnees: donnees
  });
}

document.getElementById("btnExporter").addEventListener("click", () => {
  zoneExport.value = construireSauvegarde();
  zoneExport.hidden = false;
  actionsExport.hidden = false;
  afficherMessage("Sauvegarde prête. Copie le texte ou télécharge le fichier.", true);
});

document.getElementById("btnCopier").addEventListener("click", () => {
  const texte = zoneExport.value;
  const secours = () => {
    zoneExport.select();
    try { document.execCommand("copy"); afficherMessage("Texte copié ✅", true); }
    catch (e) { afficherMessage("Copie impossible : sélectionne le texte à la main.", false); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texte).then(
      () => afficherMessage("Texte copié ✅", true),
      secours
    );
  } else {
    secours();
  }
});

document.getElementById("btnTelecharger").addEventListener("click", () => {
  const blob = new Blob([zoneExport.value], { type: "application/json" });
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = "studylife-sauvegarde-" + cleDate(new Date()) + ".json";
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  afficherMessage("Fichier téléchargé ✅", true);
});

// --- Import ---
document.getElementById("fichierImport").addEventListener("change", e => {
  const fichier = e.target.files[0];
  if (!fichier) return;
  const lecteur = new FileReader();
  lecteur.onload = () => {
    document.getElementById("zoneImport").value = lecteur.result;
    afficherMessage("Fichier chargé. Appuie sur Restaurer.", true);
  };
  lecteur.readAsText(fichier);
});

document.getElementById("btnImporter").addEventListener("click", () => {
  const texte = document.getElementById("zoneImport").value.trim();
  if (texte === "") {
    afficherMessage("Colle d'abord ta sauvegarde.", false);
    return;
  }

  let objet;
  try {
    objet = JSON.parse(texte);
  } catch (e) {
    afficherMessage("Ce texte n'est pas une sauvegarde valide.", false);
    return;
  }

  const donnees = objet && objet.donnees;
  if (!donnees || typeof donnees !== "object") {
    afficherMessage("Ce texte n'est pas une sauvegarde STUDY LIFE.", false);
    return;
  }

  const valides = CLES_DONNEES.filter(cle => Array.isArray(donnees[cle]));
  if (valides.length === 0) {
    afficherMessage("Aucune donnée trouvée dans ce texte.", false);
    return;
  }

  if (!confirm("Remplacer tes données actuelles par cette sauvegarde ?")) return;

  valides.forEach(cle => {
    localStorage.setItem(cle, JSON.stringify(donnees[cle]));
  });
  location.reload();
});
