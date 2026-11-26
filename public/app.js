// SPA sans dépendance : routeur (History API) + fetch vers /api, bilingue FR / EN
const app = document.getElementById("app");
app.setAttribute("tabindex", "-1");

// ---------- Langue ----------
const TEXTES = {
  fr: {
    accueil: "Accueil", projets: "Projets", competences: "Compétences", apropos: "À propos",
    skip: "Aller au contenu", bonjour: "Bonjour, je suis", voirCv: "Voir mon CV (PDF)",
    voirProjets: "Voir mes projets", dlCv: "Télécharger le CV", voirGithub: "Voir mon GitHub",
    recents: "Projets récents", parcours: "Parcours", recherche: "Rechercher (titre, techno, tag…)",
    rechercheAria: "Rechercher un projet", tous: "Tous", nbProjets: (n) => `${n} projet(s)`,
    aucun: "Aucun projet ne correspond.", retour: "← Retour aux projets", contexte: "Contexte",
    realise: "Ce que j'ai réalisé", resultat: "Résultat", technos: "Technologies",
    niveaux: ["", "Notions", "Autonome", "Avancé"], niveau: "Niveau",
    langues: "Langues", interets: "Centres d'intérêt", chargement: "Chargement…",
    intro404: "Page introuvable.", retourAccueil: "Retour à l'accueil", email: "E-mail",
    descProjets: "Mes projets en contrôle d'accès, vidéosurveillance et bâtiment intelligent.",
    descComp: "Compétences techniques : contrôle d'accès, domotique, outils et langages.",
    autre: "EN", autreNom: "English",
  },
  en: {
    accueil: "Home", projets: "Projects", competences: "Skills", apropos: "About",
    skip: "Skip to content", bonjour: "Hello, I'm", voirCv: "View my résumé (PDF)",
    voirProjets: "See my projects", dlCv: "Download résumé", voirGithub: "View my GitHub",
    recents: "Recent projects", parcours: "Background", recherche: "Search (title, tech, tag…)",
    rechercheAria: "Search projects", tous: "All", nbProjets: (n) => `${n} project(s)`,
    aucun: "No project matches.", retour: "← Back to projects", contexte: "Context",
    realise: "What I did", resultat: "Outcome", technos: "Technologies",
    niveaux: ["", "Basics", "Autonomous", "Advanced"], niveau: "Level",
    langues: "Languages", interets: "Interests", chargement: "Loading…",
    intro404: "Page not found.", retourAccueil: "Back to home", email: "E-mail",
    descProjets: "My projects in access control, CCTV and smart buildings.",
    descComp: "Technical skills: access control, building automation, tools and languages.",
    autre: "FR", autreNom: "Français",
  },
};
let lang = "fr";
try {
  lang = localStorage.getItem("lang") ||
    (navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en");
} catch {}
if (lang !== "fr" && lang !== "en") lang = "fr";
const T = () => TEXTES[lang];

// ---------- Données ----------
const cache = {};
async function api(chemin) {
  const sep = chemin.includes("?") ? "&" : "?";
  const url = `${chemin}${sep}lang=${lang}`;
  if (cache[url]) return cache[url];
  const r = await fetch(url);
  const d = await r.json();
  if (!r.ok) throw new Error(d.erreur ?? `Erreur ${r.status}`);
  return (cache[url] = d);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pastilles = (tags) => `<div class="tags">${tags.map((t) => `<span class="pastille">${esc(t)}</span>`).join("")}</div>`;

function timeline(etapes) {
  return `<ol class="timeline">${etapes.map((e) => `<li>
    <span class="periode">${esc(e.periode)}</span><strong>${esc(e.titre)}</strong>
    <span class="d">${esc(e.detail)}</span></li>`).join("")}</ol>`;
}

const githubBouton = (p) => p.github
  ? `<a class="btn btn-ghost" href="${esc(p.github)}" target="_blank" rel="noopener">${T().voirGithub}</a>` : "";
const cvBouton = (p) =>
  `<a class="btn" href="${esc(p.cv)}" target="_blank" rel="noopener">${T().voirCv}</a>`;

function seo(titre, description) {
  const nom = document.documentElement.dataset.nom ?? "Portfolio";
  document.title = titre ? `${titre} — ${nom}` : nom;
  const m = document.querySelector('meta[name="description"]');
  if (m && description) m.content = description;
}

const image = (p, cls) => p.image
  ? `<img class="${cls}" src="${esc(p.image)}" alt="${esc(p.imageAlt ?? "")}" width="800" height="450" loading="lazy">` : "";

const carteProjet = (p) => `<a class="card" href="/projets/${esc(p.slug)}" data-link>
  ${image(p, "projet-image")}<div class="card-top"><h3>${esc(p.titre)}</h3><span class="annee">${p.annee}</span></div>
  <p>${esc(p.resume)}</p>${pastilles(p.tags)}</a>`;

// ---------- Pages ----------
const pages = {
  async accueil() {
    const [p, parcours, projets] = await Promise.all([api("/api/profil"), api("/api/parcours"), api("/api/projets")]);
    seo("", p.accroche);
    app.innerHTML = `
      <p class="kicker">${esc(p.titre)}</p>
      <h1>${T().bonjour} ${esc(p.nom)}.</h1>
      <p class="lead">${esc(p.accroche)}</p>
      <div class="btns">${cvBouton(p)}
        <a class="btn btn-ghost" href="/projets" data-link>${T().voirProjets}</a>
        <a class="btn btn-ghost" href="${esc(p.cv)}" download>${T().dlCv}</a>
        ${githubBouton(p)}</div>
      <h2>${T().recents}</h2>
      <div class="grid">${projets.slice(0, 3).map(carteProjet).join("")}</div>
      <h2>${T().parcours}</h2>${timeline(parcours)}`;
  },

  async projets() {
    const projets = await api("/api/projets");
    seo(T().projets, T().descProjets);
    const tags = [...new Set(projets.flatMap((p) => p.tags))].sort();
    let tagActif = null, mot = "";
    app.innerHTML = `<h1>${T().projets}</h1>
      <input type="search" id="q" placeholder="${esc(T().recherche)}" aria-label="${esc(T().rechercheAria)}">
      <div class="filtres" id="filtres"></div>
      <p class="compteur" id="compteur"></p><div class="grid" id="liste"></div>`;
    const texteDe = (p) => [p.titre, p.resume, ...p.tags, ...p.technos].join(" ").toLowerCase();
    const maj = () => {
      document.getElementById("filtres").innerHTML = [null, ...tags].map((t) =>
        `<button aria-pressed="${t === tagActif}" data-tag="${t === null ? "" : esc(t)}">${t === null ? T().tous : esc(t)}</button>`).join("");
      const vis = projets.filter((p) => tagActif === null || p.tags.includes(tagActif))
        .filter((p) => texteDe(p).includes(mot));
      document.getElementById("compteur").textContent = T().nbProjets(vis.length);
      document.getElementById("liste").innerHTML = vis.length ? vis.map(carteProjet).join("")
        : `<p class="vide">${T().aucun}</p>`;
    };
    document.getElementById("q").addEventListener("input", (e) => { mot = e.target.value.trim().toLowerCase(); maj(); });
    document.getElementById("filtres").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) { tagActif = b.dataset.tag === "" ? null : b.dataset.tag; maj(); }
    });
    maj();
  },

  async projet(slug) {
    const p = await api(`/api/projets/${slug}`);
    seo(p.titre, p.resume);
    app.innerHTML = `<article class="detail">
      <a href="/projets" data-link>${T().retour}</a>
      <h1>${esc(p.titre)}</h1><p class="annee">${p.annee}</p>${pastilles(p.tags)}
      ${image(p, "detail-image")}
      <h2>${T().contexte}</h2><p>${esc(p.contexte)}</p>
      <h2>${T().realise}</h2><ul>${p.realisations.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <h2>${T().resultat}</h2><p class="resultat">${esc(p.resultat)}</p>
      <h2>${T().technos}</h2>${pastilles(p.technos)}</article>`;
  },

  async competences() {
    const groupes = await api("/api/competences");
    seo(T().competences, T().descComp);
    const L = T().niveaux;
    app.innerHTML = `<h1>${T().competences}</h1>` + groupes.map((g) => `<section class="groupe"><h2>${esc(g.groupe)}</h2>
      ${g.items.map((i) => `<div class="comp"><span>${esc(i.nom)}</span>
        <span class="barres" title="${L[i.niveau]}" role="img" aria-label="${T().niveau} : ${L[i.niveau]}">
        ${[1, 2, 3].map((n) => `<i class="${n <= i.niveau ? "on" : ""}"></i>`).join("")}</span></div>`).join("")}
    </section>`).join("");
  },

  async apropos() {
    const [p, parcours] = await Promise.all([api("/api/profil"), api("/api/parcours")]);
    seo(T().apropos, p.apropos[0]);
    const initiales = p.nom.split(" ").map((m) => m[0]).join("");
    const visuel = p.photo
      ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.nom)}" width="120" height="120">`
      : `<div class="avatar" aria-hidden="true">${esc(initiales)}</div>`;
    app.innerHTML = `${visuel}
      <h1>${T().apropos}</h1>${p.apropos.map((t) => `<p>${esc(t)}</p>`).join("")}
      <div class="btns">${cvBouton(p)}${githubBouton(p)}</div>
      <h2>${T().langues}</h2><ul>${p.langues.map((l) => `<li>${esc(l.langue)} : ${esc(l.niveau)}</li>`).join("")}</ul>
      <h2>${T().interets}</h2>${pastilles(p.interets)}
      <h2>${T().parcours}</h2>${timeline(parcours)}`;
  },
};

async function route() {
  const chemin = location.pathname.replace(/\/$/, "") || "/";
  document.querySelectorAll(".nav nav a").forEach((a) =>
    a.classList.toggle("actif", a.getAttribute("href") === chemin ||
      (a.getAttribute("href") === "/projets" && chemin.startsWith("/projets/"))));
  app.innerHTML = `<p class="vide">${T().chargement}</p>`;
  try {
    let m;
    if (chemin === "/") await pages.accueil();
    else if (chemin === "/projets") await pages.projets();
    else if ((m = chemin.match(/^\/projets\/([\w-]+)$/))) await pages.projet(m[1]);
    else if (chemin === "/competences") await pages.competences();
    else if (chemin === "/a-propos") await pages.apropos();
    else app.innerHTML = `<h1>404</h1><p>${T().intro404} <a href="/" data-link>${T().retourAccueil}</a></p>`;
  } catch (e) {
    app.innerHTML = `<p class="erreur">⚠️ ${esc(e.message)}</p><a href="/projets" data-link>${T().retour}</a>`;
  }
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-link]");
  if (a) { e.preventDefault(); history.pushState(null, "", a.getAttribute("href")); route(); }
});
addEventListener("popstate", route);

// ---------- Thème ----------
const boutonTheme = document.getElementById("theme");
const appliquerTheme = () => {
  boutonTheme.textContent = document.documentElement.dataset.theme === "sombre" ? "☀" : "☾";
};
boutonTheme.addEventListener("click", () => {
  const t = document.documentElement.dataset.theme === "sombre" ? "clair" : "sombre";
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch {}
  appliquerTheme();
});
appliquerTheme();

// ---------- Cadre du site (nav, pied de page), mis à jour à chaque changement de langue ----------
const boutonLang = document.getElementById("lang");
async function cadre() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach((el) => { el.textContent = T()[el.dataset.i]; });
  document.getElementById("skip").textContent = T().skip;
  boutonLang.textContent = T().autre;
  boutonLang.setAttribute("aria-label", `${T().autreNom}`);
  try {
    const p = await api("/api/profil");
    document.getElementById("logo").textContent = p.nom;
    document.documentElement.dataset.nom = p.nom;
    document.getElementById("footer").innerHTML = `© ${new Date().getFullYear()} ${esc(p.nom)} ·
      <a href="mailto:${esc(p.email)}">${T().email}</a><a href="${esc(p.linkedin)}">LinkedIn</a>
      ${p.github ? `<a href="${esc(p.github)}">GitHub</a>` : ""}<a href="${esc(p.cv)}" target="_blank" rel="noopener">CV</a>`;
  } catch {}
}
boutonLang.addEventListener("click", async () => {
  lang = lang === "fr" ? "en" : "fr";
  try { localStorage.setItem("lang", lang); } catch {}
  await cadre();
  route();
});

cadre().then(route);
