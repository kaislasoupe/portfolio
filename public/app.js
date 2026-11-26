// SPA sans dépendance : routeur (History API) + fetch vers /api
const app = document.getElementById("app");
app.setAttribute("tabindex", "-1");
const cache = {};

async function api(chemin) {
  if (cache[chemin]) return cache[chemin];
  const r = await fetch(chemin);
  const d = await r.json();
  if (!r.ok) throw new Error(d.erreur ?? `Erreur ${r.status}`);
  return (cache[chemin] = d);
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
  ? `<a class="btn btn-ghost" href="${esc(p.github)}" target="_blank" rel="noopener">Voir mon GitHub</a>` : "";

const cvBouton = (p, cls = "btn") =>
  `<a class="${cls}" href="${esc(p.cv)}" target="_blank" rel="noopener">Voir mon CV (PDF)</a>`;

function seo(titre, description) {
  const nom = document.documentElement.dataset.nom ?? "Portfolio";
  document.title = titre ? `${titre} — ${nom}` : nom;
  let m = document.querySelector('meta[name="description"]');
  if (m && description) m.content = description;
}

const pages = {
  async accueil() {
    const [p, parcours, projets] = await Promise.all([api("/api/profil"), api("/api/parcours"), api("/api/projets")]);
    seo("", p.accroche);
    app.innerHTML = `
      <p class="kicker">${esc(p.titre)}</p>
      <h1>Bonjour, je suis ${esc(p.nom)}.</h1>
      <p class="lead">${esc(p.accroche)}</p>
      <div class="btns">${cvBouton(p)}
        <a class="btn btn-ghost" href="/projets" data-link>Voir mes projets</a>
        <a class="btn btn-ghost" href="${esc(p.cv)}" download>Télécharger le CV</a>
        ${githubBouton(p)}</div>
      <h2>Projets récents</h2>
      <div class="grid">${projets.slice(0, 3).map(carteProjet).join("")}</div>
      <h2>Parcours</h2>${timeline(parcours)}`;
  },

  async projets() {
    const projets = await api("/api/projets");
    seo("Projets", "Mes projets en contrôle d'accès, vidéosurveillance et bâtiment intelligent.");
    const tags = [...new Set(projets.flatMap((p) => p.tags))].sort();
    let tagActif = "Tous", mot = "";
    app.innerHTML = `<h1>Projets</h1>
      <input type="search" id="q" placeholder="Rechercher (titre, techno, tag…)" aria-label="Rechercher un projet">
      <div class="filtres" id="filtres"></div>
      <p class="compteur" id="compteur"></p><div class="grid" id="liste"></div>`;
    const texteDe = (p) => [p.titre, p.resume, ...p.tags, ...p.technos].join(" ").toLowerCase();
    const maj = () => {
      document.getElementById("filtres").innerHTML = ["Tous", ...tags].map((t) =>
        `<button aria-pressed="${t === tagActif}" data-tag="${esc(t)}">${esc(t)}</button>`).join("");
      const vis = projets.filter((p) => tagActif === "Tous" || p.tags.includes(tagActif))
        .filter((p) => texteDe(p).includes(mot));
      document.getElementById("compteur").textContent = `${vis.length} projet(s)`;
      document.getElementById("liste").innerHTML = vis.length ? vis.map(carteProjet).join("")
        : `<p class="vide">Aucun projet ne correspond.</p>`;
    };
    document.getElementById("q").addEventListener("input", (e) => { mot = e.target.value.trim().toLowerCase(); maj(); });
    document.getElementById("filtres").addEventListener("click", (e) => {
      if (e.target.dataset.tag) { tagActif = e.target.dataset.tag; maj(); }
    });
    maj();
  },

  async projet(slug) {
    const p = await api(`/api/projets/${slug}`);
    seo(p.titre, p.resume);
    app.innerHTML = `<article class="detail">
      <a href="/projets" data-link>← Retour aux projets</a>
      <h1>${esc(p.titre)}</h1><p class="annee">${p.annee}</p>${pastilles(p.tags)}
      ${image(p, "detail-image")}
      <h2>Contexte</h2><p>${esc(p.contexte)}</p>
      <h2>Ce que j'ai réalisé</h2><ul>${p.realisations.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <h2>Résultat</h2><p class="resultat">${esc(p.resultat)}</p>
      <h2>Technologies</h2>${pastilles(p.technos)}</article>`;
  },

  async competences() {
    const groupes = await api("/api/competences");
    seo("Compétences", "Compétences techniques : contrôle d'accès, domotique, outils et langages.");
    const L = ["", "Notions", "Autonome", "Avancé"];
    app.innerHTML = `<h1>Compétences</h1>` + groupes.map((g) => `<section class="groupe"><h2>${esc(g.groupe)}</h2>
      ${g.items.map((i) => `<div class="comp"><span>${esc(i.nom)}</span>
        <span class="barres" title="${L[i.niveau]}" role="img" aria-label="Niveau : ${L[i.niveau]}">
        ${[1, 2, 3].map((n) => `<i class="${n <= i.niveau ? "on" : ""}"></i>`).join("")}</span></div>`).join("")}
    </section>`).join("");
  },

  async apropos() {
    const [p, parcours] = await Promise.all([api("/api/profil"), api("/api/parcours")]);
    seo("À propos", p.apropos[0]);
    const initiales = p.nom.split(" ").map((m) => m[0]).join("");
    app.innerHTML = `<div class="avatar" aria-hidden="true">${esc(initiales)}</div>
      <h1>À propos</h1>${p.apropos.map((t) => `<p>${esc(t)}</p>`).join("")}
      <div class="btns">${cvBouton(p)}${githubBouton(p)}</div>
      <h2>Langues</h2><ul>${p.langues.map((l) => `<li>${esc(l.langue)} : ${esc(l.niveau)}</li>`).join("")}</ul>
      <h2>Centres d'intérêt</h2>${pastilles(p.interets)}
      <h2>Parcours</h2>${timeline(parcours)}`;
  },
};

const image = (p, cls) => p.image
  ? `<img class="${cls}" src="${esc(p.image)}" alt="${esc(p.imageAlt ?? "")}" width="800" height="450" loading="lazy">` : "";

const carteProjet = (p) => `<a class="card" href="/projets/${esc(p.slug)}" data-link>
  ${image(p, "projet-image")}<div class="card-top"><h3>${esc(p.titre)}</h3><span class="annee">${p.annee}</span></div>
  <p>${esc(p.resume)}</p>${pastilles(p.tags)}</a>`;

async function route() {
  const chemin = location.pathname.replace(/\/$/, "") || "/";
  document.querySelectorAll(".nav nav a").forEach((a) =>
    a.classList.toggle("actif", a.getAttribute("href") === chemin ||
      (a.getAttribute("href") === "/projets" && chemin.startsWith("/projets/"))));
  app.innerHTML = `<p class="vide">Chargement…</p>`;
  try {
    let m;
    if (chemin === "/") await pages.accueil();
    else if (chemin === "/projets") await pages.projets();
    else if ((m = chemin.match(/^\/projets\/([\w-]+)$/))) await pages.projet(m[1]);
    else if (chemin === "/competences") await pages.competences();
    else if (chemin === "/a-propos") await pages.apropos();
    else app.innerHTML = `<h1>404</h1><p>Page introuvable. <a href="/" data-link>Retour à l'accueil</a></p>`;
  } catch (e) {
    app.innerHTML = `<p class="erreur">⚠️ ${esc(e.message)}</p><a href="/projets" data-link>← Retour aux projets</a>`;
  }
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-link]");
  if (a) { e.preventDefault(); history.pushState(null, "", a.getAttribute("href")); route(); }
});
addEventListener("popstate", route);

// Thème
const bouton = document.getElementById("theme");
const appliquer = () => {
  const t = document.documentElement.dataset.theme;
  bouton.textContent = t === "sombre" ? "☀" : "☾";
};
bouton.addEventListener("click", () => {
  const t = document.documentElement.dataset.theme === "sombre" ? "clair" : "sombre";
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch {}
  appliquer();
});
appliquer();

// Nom + pied de page
api("/api/profil").then((p) => {
  document.getElementById("logo").textContent = p.nom;
  document.documentElement.dataset.nom = p.nom;
  if (!document.title.includes(" — ")) document.title = p.nom;
  document.getElementById("footer").innerHTML = `© ${new Date().getFullYear()} ${esc(p.nom)} ·
    <a href="mailto:${esc(p.email)}">E-mail</a><a href="${esc(p.linkedin)}">LinkedIn</a>
    ${p.github ? `<a href="${esc(p.github)}">GitHub</a>` : ""}<a href="${esc(p.cv)}" target="_blank" rel="noopener">CV</a>`;
});
route();
