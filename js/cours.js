// ===== MODULE COURS =====
let matieres = lireListe("matieres");

function sauvegarderMatieres() {
  localStorage.setItem("matieres", JSON.stringify(matieres));
}

function moyenneMatiere(m) {
  if (m.notes.length === 0) return null;
  const somme = m.notes.reduce((a, b) => a + b, 0);
  return somme / m.notes.length;
}

function afficherCours() {
  const liste = document.getElementById("listeMatieres");
  liste.innerHTML = "";
  let totalPoints = 0;
  let totalCoef = 0;

  matieres.forEach((m, i) => {
    const moy = moyenneMatiere(m);
    if (moy !== null) {
      totalPoints += moy * m.coef;
      totalCoef += m.coef;
    }

    const bloc = document.createElement("div");
    bloc.className = "matiere";

    const tete = document.createElement("div");
    tete.className = "matiere-tete";

    const nom = document.createElement("span");
    nom.className = "nom";
    nom.textContent = m.nom + " (coef " + m.coef + ")";

    const moyEl = document.createElement("strong");
    moyEl.textContent = moy === null ? "--" : moy.toFixed(2) + "/20";
    if (moy !== null) moyEl.className = moy >= 10 ? "vert" : "rouge";

    const suppr = document.createElement("button");
    suppr.textContent = "🗑️";
    suppr.addEventListener("click", () => {
      matieres.splice(i, 1);
      sauvegarderMatieres();
      afficherCours();
    });

    tete.appendChild(nom);
    tete.appendChild(moyEl);
    tete.appendChild(suppr);
    bloc.appendChild(tete);

    const zoneNotes = document.createElement("div");
    zoneNotes.className = "notes";
    m.notes.forEach((n, j) => {
      const badge = document.createElement("span");
      badge.className = "note";
      badge.textContent = n + " ✕";
      badge.addEventListener("click", () => {
        matieres[i].notes.splice(j, 1);
        sauvegarderMatieres();
        afficherCours();
      });
      zoneNotes.appendChild(badge);
    });
    bloc.appendChild(zoneNotes);

    const form = document.createElement("div");
    form.className = "formNote";
    const champ = document.createElement("input");
    champ.type = "text";
    champ.inputMode = "decimal";
    champ.placeholder = "Note sur 20";
    const btn = document.createElement("button");
    btn.textContent = "Ajouter";
    btn.addEventListener("click", () => {
      const valeur = parseFloat(champ.value.replace(",", "."));
      if (isNaN(valeur) || valeur < 0 || valeur > 20) {
        alert("Écris une note entre 0 et 20.");
        return;
      }
      matieres[i].notes.push(valeur);
      sauvegarderMatieres();
      afficherCours();
    });
    form.appendChild(champ);
    form.appendChild(btn);
    bloc.appendChild(form);

    liste.appendChild(bloc);
  });

  const gen = document.getElementById("moyenneGenerale");
  if (totalCoef === 0) {
    gen.textContent = "--";
    gen.className = "";
  } else {
    const moyG = totalPoints / totalCoef;
    gen.textContent = moyG.toFixed(2) + "/20";
    gen.className = moyG >= 10 ? "vert" : "rouge";
  }
}

document.getElementById("btnMatiere").addEventListener("click", () => {
  const nom = document.getElementById("matiereNom").value.trim();
  const coef = parseFloat(document.getElementById("matiereCoef").value.replace(",", "."));
  if (nom === "" || isNaN(coef) || coef <= 0) {
    alert("Écris un nom de matière et un coefficient valide.");
    return;
  }
  matieres.push({ nom: nom, coef: coef, notes: [] });
  document.getElementById("matiereNom").value = "";
  document.getElementById("matiereCoef").value = "";
  sauvegarderMatieres();
  afficherCours();
});

afficherCours();
