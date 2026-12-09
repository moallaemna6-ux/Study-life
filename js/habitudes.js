// ===== MODULE HABITUDES =====
let habitudes = lireListe("habitudes");

function sauvegarderHabitudes() {
  localStorage.setItem("habitudes", JSON.stringify(habitudes));
}

function calculerSerie(h) {
  let serie = 0;
  let decalage = h.jours.includes(cleDate(dateIlYa(0))) ? 0 : 1;
  while (h.jours.includes(cleDate(dateIlYa(decalage)))) {
    serie++;
    decalage++;
  }
  return serie;
}

function afficherHabitudes() {
  const liste = document.getElementById("listeHabitudes");
  liste.innerHTML = "";
  const aujourdhui = cleDate(new Date());
  const lettres = ["D", "L", "M", "M", "J", "V", "S"];
  let faitesAujourdhui = 0;

  habitudes.forEach((h, i) => {
    const faite = h.jours.includes(aujourdhui);
    if (faite) faitesAujourdhui++;

    const bloc = document.createElement("div");
    bloc.className = "habitude";

    const tete = document.createElement("div");
    tete.className = "habitude-tete";

    const caseCocher = document.createElement("input");
    caseCocher.type = "checkbox";
    caseCocher.checked = faite;
    caseCocher.addEventListener("change", () => {
      if (faite) {
        habitudes[i].jours = habitudes[i].jours.filter(j => j !== aujourdhui);
      } else {
        habitudes[i].jours.push(aujourdhui);
      }
      sauvegarderHabitudes();
      afficherHabitudes();
    });

    const nom = document.createElement("span");
    nom.className = "nom";
    nom.textContent = h.nom;

    const serie = document.createElement("span");
    serie.className = "serie";
    serie.textContent = "🔥 " + calculerSerie(h);

    const suppr = document.createElement("button");
    suppr.textContent = "🗑️";
    suppr.addEventListener("click", () => {
      habitudes.splice(i, 1);
      sauvegarderHabitudes();
      afficherHabitudes();
    });

    tete.appendChild(caseCocher);
    tete.appendChild(nom);
    tete.appendChild(serie);
    tete.appendChild(suppr);
    bloc.appendChild(tete);

    const semaine = document.createElement("div");
    semaine.className = "semaine";
    for (let n = 6; n >= 0; n--) {
      const d = dateIlYa(n);
      const jour = document.createElement("div");
      jour.className = "jour" + (h.jours.includes(cleDate(d)) ? " ok" : "");
      const pastille = document.createElement("div");
      pastille.className = "pastille";
      const lettre = document.createElement("span");
      lettre.textContent = lettres[d.getDay()];
      jour.appendChild(pastille);
      jour.appendChild(lettre);
      semaine.appendChild(jour);
    }
    bloc.appendChild(semaine);

    liste.appendChild(bloc);
  });

  const prog = document.getElementById("progressionJour");
  if (habitudes.length === 0) {
    prog.textContent = "--";
    prog.className = "";
  } else {
    prog.textContent = faitesAujourdhui + " / " + habitudes.length;
    prog.className = faitesAujourdhui === habitudes.length ? "vert" : "";
  }
}

document.getElementById("btnHabitude").addEventListener("click", () => {
  const champ = document.getElementById("nouvelleHabitude");
  const nom = champ.value.trim();
  if (nom === "") return;
  habitudes.push({ nom: nom, jours: [] });
  champ.value = "";
  sauvegarderHabitudes();
  afficherHabitudes();
});

afficherHabitudes();
