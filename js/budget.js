// ===== MODULE BUDGET =====
let operations = lireListe("operations");

function sauvegarderOperations() {
  localStorage.setItem("operations", JSON.stringify(operations));
}

function formater(nombre) {
  return nombre.toFixed(3) + " DT";
}

function afficherGraphe() {
  const zone = document.getElementById("graphe");
  zone.innerHTML = "";
  const noms = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
  const mois = [];

  for (let n = 5; n >= 0; n--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - n);
    const cle = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    mois.push({ cle: cle, nom: noms[d.getMonth()], rev: 0, dep: 0 });
  }

  const moisActuel = cleDate(new Date()).slice(0, 7);
  operations.forEach(op => {
    const cle = op.date ? op.date.slice(0, 7) : moisActuel;
    const m = mois.find(x => x.cle === cle);
    if (!m) return;
    if (op.type === "revenu") m.rev += op.montant;
    else m.dep += op.montant;
  });

  const maxi = Math.max(...mois.map(m => Math.max(m.rev, m.dep)));
  if (maxi === 0) {
    const vide = document.createElement("div");
    vide.className = "videGraphe";
    vide.textContent = "Ajoute des opérations pour voir le graphique";
    zone.appendChild(vide);
    return;
  }

  const graphe = document.createElement("div");
  graphe.className = "graphe";
  mois.forEach(m => {
    const colonne = document.createElement("div");
    colonne.className = "mois";

    const barres = document.createElement("div");
    barres.className = "barres";

    const rev = document.createElement("div");
    rev.className = "barre rev";
    rev.style.height = (m.rev / maxi * 100) + "%";
    rev.title = "Revenus : " + formater(m.rev);

    const dep = document.createElement("div");
    dep.className = "barre dep";
    dep.style.height = (m.dep / maxi * 100) + "%";
    dep.title = "Dépenses : " + formater(m.dep);

    barres.appendChild(rev);
    barres.appendChild(dep);

    const nom = document.createElement("small");
    nom.textContent = m.nom;

    colonne.appendChild(barres);
    colonne.appendChild(nom);
    graphe.appendChild(colonne);
  });
  zone.appendChild(graphe);
}

function afficherBudget() {
  const liste = document.getElementById("listeBudget");
  liste.innerHTML = "";
  let revenus = 0;
  let depenses = 0;

  operations.forEach((op, i) => {
    if (op.type === "revenu") revenus += op.montant;
    else depenses += op.montant;

    const div = document.createElement("div");
    div.className = "operation";

    const desc = document.createElement("span");
    desc.className = "desc";
    desc.textContent = op.desc;

    const montant = document.createElement("strong");
    montant.className = op.type === "revenu" ? "vert" : "rouge";
    montant.textContent = (op.type === "revenu" ? "+" : "-") + formater(op.montant);

    const supprimer = document.createElement("button");
    supprimer.textContent = "🗑️";
    supprimer.addEventListener("click", () => {
      operations.splice(i, 1);
      sauvegarderOperations();
      afficherBudget();
    });

    div.appendChild(desc);
    div.appendChild(montant);
    div.appendChild(supprimer);
    liste.appendChild(div);
  });

  const solde = revenus - depenses;
  document.getElementById("totalRevenus").textContent = formater(revenus);
  document.getElementById("totalDepenses").textContent = formater(depenses);
  const soldeEl = document.getElementById("solde");
  soldeEl.textContent = formater(solde);
  soldeEl.className = solde >= 0 ? "vert" : "rouge";

  afficherGraphe();
}

document.getElementById("btnBudget").addEventListener("click", () => {
  const desc = document.getElementById("budgetDesc").value.trim();
  const montant = parseFloat(document.getElementById("budgetMontant").value.replace(",", "."));
  const type = document.getElementById("budgetType").value;

  if (desc === "" || isNaN(montant) || montant <= 0) {
    alert("Écris une description et un montant valide.");
    return;
  }

  operations.push({ desc: desc, montant: montant, type: type, date: cleDate(new Date()) });
  document.getElementById("budgetDesc").value = "";
  document.getElementById("budgetMontant").value = "";
  sauvegarderOperations();
  afficherBudget();
});

afficherBudget();
