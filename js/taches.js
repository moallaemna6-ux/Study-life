// ===== MODULE TÂCHES =====
let taches = lireListe("taches");

function sauvegarderTaches() {
  localStorage.setItem("taches", JSON.stringify(taches));
}

function formatRappel(r) {
  const d = new Date(r);
  return "⏰ " + d.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function afficherTaches() {
  const liste = document.getElementById("listeTaches");
  liste.innerHTML = "";
  const maintenant = new Date();

  taches.forEach((t, i) => {
    const div = document.createElement("div");
    div.className = "tache" + (t.faite ? " faite" : "");

    const caseCocher = document.createElement("input");
    caseCocher.type = "checkbox";
    caseCocher.checked = t.faite;
    caseCocher.addEventListener("change", () => {
      taches[i].faite = !taches[i].faite;
      sauvegarderTaches();
      afficherTaches();
    });

    const corps = document.createElement("div");
    corps.className = "corps";

    const texte = document.createElement("span");
    texte.className = "texte";
    texte.textContent = t.texte;
    corps.appendChild(texte);

    if (t.rappel) {
      const rappel = document.createElement("span");
      const enRetard = !t.faite && new Date(t.rappel) < maintenant;
      rappel.className = "rappel" + (enRetard ? " retard" : "");
      rappel.textContent = formatRappel(t.rappel) + (enRetard ? " (en retard)" : "");
      corps.appendChild(rappel);
    }

    const supprimer = document.createElement("button");
    supprimer.textContent = "🗑️";
    supprimer.addEventListener("click", () => {
      taches.splice(i, 1);
      sauvegarderTaches();
      afficherTaches();
    });

    div.appendChild(caseCocher);
    div.appendChild(corps);
    div.appendChild(supprimer);
    liste.appendChild(div);
  });
}

document.getElementById("rappelRapide").addEventListener("change", e => {
  document.getElementById("rappelTache").hidden = e.target.value !== "perso";
});

document.getElementById("btnAjouter").addEventListener("click", () => {
  const champ = document.getElementById("nouvelleTache");
  const champRappel = document.getElementById("rappelTache");
  const texte = champ.value.trim();
  if (texte === "") return;

  const choix = document.getElementById("rappelRapide").value;
  let rappel = "";
  if (choix === "perso") {
    rappel = champRappel.value;
  } else if (choix === "demain") {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
    rappel = versLocal(d);
  } else if (choix !== "") {
    rappel = versLocal(new Date(Date.now() + parseInt(choix, 10) * 60000));
  }

  taches.push({ texte: texte, faite: false, rappel: rappel, notifie: false });
  champ.value = "";
  champRappel.value = "";
  champRappel.hidden = true;
  document.getElementById("rappelRapide").value = "";
  sauvegarderTaches();
  afficherTaches();
});

afficherTaches();

// ===== RAPPELS =====
const bandeau = document.getElementById("bandeau");
const bandeauTexte = document.getElementById("bandeauTexte");
const btnCloche = document.getElementById("btnCloche");

document.getElementById("bandeauFermer").addEventListener("click", () => {
  bandeau.classList.remove("visible");
});

function majCloche() {
  if (!("Notification" in window)) {
    btnCloche.hidden = true;
    return;
  }
  if (Notification.permission === "granted") {
    btnCloche.textContent = "🔔 Notifications activées";
  } else if (Notification.permission === "denied") {
    btnCloche.textContent = "🔕 Notifications bloquées (réglages du navigateur)";
  } else {
    btnCloche.textContent = "🔔 Activer les notifications";
  }
}

btnCloche.addEventListener("click", () => {
  if (!("Notification" in window)) return;
  Promise.resolve(Notification.requestPermission()).then(majCloche);
});

function envoyerNotification(texte) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    navigator.serviceWorker.ready
      .then(reg => reg.showNotification("STUDY LIFE ⏰", { body: texte }))
      .catch(() => new Notification("STUDY LIFE ⏰", { body: texte }));
  } catch (e) {
    try { new Notification("STUDY LIFE ⏰", { body: texte }); } catch (e2) {}
  }
}

function verifierRappels() {
  const maintenant = new Date();
  const echues = [];

  taches.forEach(t => {
    if (!t.faite && t.rappel && !t.notifie && new Date(t.rappel) <= maintenant) {
      t.notifie = true;
      echues.push(t.texte);
    }
  });

  if (echues.length > 0) {
    sauvegarderTaches();
    afficherTaches();
    echues.forEach(envoyerNotification);
    bandeauTexte.textContent = "⏰ Rappel : " + echues.join(" • ");
    bandeau.classList.add("visible");
  }
}

majCloche();
verifierRappels();
setInterval(verifierRappels, 30000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    afficherTaches();
    verifierRappels();
  }
});
