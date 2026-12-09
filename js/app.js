// ===== OUTILS COMMUNS =====
function lireListe(cle) {
  try {
    const valeur = JSON.parse(localStorage.getItem(cle));
    return Array.isArray(valeur) ? valeur : [];
  } catch (e) {
    return [];
  }
}

function cleDate(date) {
  const a = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const j = String(date.getDate()).padStart(2, "0");
  return a + "-" + m + "-" + j;
}

function dateIlYa(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function versLocal(d) {
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return cleDate(d) + "T" + h + ":" + m;
}

// ===== THÈME (clair / sombre / automatique) =====
const requeteSombre = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function appliquerTheme() {
  const choix = localStorage.getItem("theme") || "clair";
  let reel = choix;
  if (choix === "auto") {
    reel = requeteSombre && requeteSombre.matches ? "sombre" : "clair";
  }
  document.documentElement.setAttribute("data-theme", reel);
  const couleur = document.querySelector('meta[name="theme-color"]');
  if (couleur) couleur.setAttribute("content", reel === "sombre" ? "#1e1b4b" : "#4f46e5");
}

if (requeteSombre && requeteSombre.addEventListener) {
  requeteSombre.addEventListener("change", appliquerTheme);
}
appliquerTheme();

// ===== NAVIGATION =====
const boutons = document.querySelectorAll("nav button");
const sections = document.querySelectorAll("section");

boutons.forEach(bouton => {
  bouton.addEventListener("click", () => {
    boutons.forEach(b => b.classList.remove("active"));
    sections.forEach(s => s.classList.remove("active"));
    bouton.classList.add("active");
    document.getElementById(bouton.dataset.page).classList.add("active");
  });
});

// ===== MODE HORS CONNEXION =====
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
