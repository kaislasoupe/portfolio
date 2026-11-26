import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const racine = fileURLToPath(new URL(".", import.meta.url));
const lire = (f) => JSON.parse(readFileSync(join(racine, "data", f), "utf8"));
const PORT = process.env.PORT ?? 3000;

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

const origines = process.env.FRONTEND_URL?.split(",").map((o) => o.trim());

const json = (res, code, obj, req) => {
  const entetes = { "Content-Type": "application/json; charset=utf-8" };
  // CORS : utile seulement si le site est servi depuis une autre adresse
  const origine = req?.headers.origin;
  if (!origines) entetes["Access-Control-Allow-Origin"] = "*";
  else if (origine && origines.includes(origine)) entetes["Access-Control-Allow-Origin"] = origine;
  res.writeHead(code, entetes);
  res.end(JSON.stringify(obj));
};

function api(url, res, req) {
  const chemin = url.pathname.replace(/\/$/, "");
  if (chemin === "/api/profil") return json(res, 200, lire("profil.json"), req);
  if (chemin === "/api/competences") return json(res, 200, lire("competences.json"), req);
  if (chemin === "/api/parcours") return json(res, 200, lire("parcours.json"), req);
  if (chemin === "/api/projets") {
    const tag = url.searchParams.get("tag");
    const projets = lire("projets.json");
    return json(res, 200, tag ? projets.filter((p) => p.tags.includes(tag)) : projets, req);
  }
  const m = chemin.match(/^\/api\/projets\/([\w-]+)$/);
  if (m) {
    const p = lire("projets.json").find((x) => x.slug === m[1]);
    return p ? json(res, 200, p, req) : json(res, 404, { erreur: "Projet introuvable" }, req);
  }
  json(res, 404, { erreur: "Route inconnue" }, req);
}

function gerer(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/api")) return api(url, res, req);
  let fichier = normalize(join(racine, "public", url.pathname));
  if (!fichier.startsWith(join(racine, "public"))) { res.writeHead(403); return res.end(); }
  if (!existsSync(fichier) || statSync(fichier).isDirectory()) fichier = join(racine, "public", "index.html");
  res.writeHead(200, { "Content-Type": TYPES[extname(fichier)] ?? "application/octet-stream" });
  res.end(readFileSync(fichier));
}

// En local : on écoute un port. Sur Vercel : le handler exporté devient une fonction serverless.
if (!process.env.VERCEL) {
  createServer(gerer).listen(PORT, () => console.log(`Portfolio sur http://localhost:${PORT}`));
}
export default gerer;
