/** Coloque em: takeshi-bot/src/utils/hubDb.js — funções compartilhadas pelos comandos do Hub. */
import fs from "node:fs";
import path from "node:path";

export const HUB = process.env.HUB_DIR || path.join(process.env.HOME || ".", "takeshi-hub");
const JP = path.join(HUB, "api", "members.json");
export const slug = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const canEdit = (m, uid) => !m.owner || m.owner === uid || (process.env.HUB_ADMINS || "").split(",").includes(uid);

export function loadHub() {
  const data = fs.existsSync(JP) ? JSON.parse(fs.readFileSync(JP, "utf8")) : { members: [] };
  const list = Array.isArray(data) ? data : data.members || (data.members = []);
  return { data, list };
}
export function saveHub(data) {
  fs.mkdirSync(path.dirname(JP), { recursive: true });
  if (!Array.isArray(data)) data.updated = new Date().toISOString();
  const j = JSON.stringify(data, null, 2);
  fs.writeFileSync(JP, j);
  return ["api/members.json", Buffer.from(j)];
}
export function savePhoto(id, buf) {
  fs.mkdirSync(path.join(HUB, "uploads"), { recursive: true });
  fs.writeFileSync(path.join(HUB, "uploads", `${id}.jpg`), buf);
  return [`uploads/${id}.jpg`, buf];
}
export async function publish(files, msg) {
  const { GH_TOKEN: t, GH_REPO: repo, GH_BRANCH: br = "main" } = process.env;
  if (!t || !repo) return false;
  const h = { Authorization: `Bearer ${t}`, "User-Agent": "takeshi-hub", Accept: "application/vnd.github+json" };
  for (const [file, buf] of files) {
    const api = `https://api.github.com/repos/${repo}/contents/${file}`;
    const cur = await fetch(`${api}?ref=${br}`, { headers: h });
    const sha = cur.ok ? (await cur.json()).sha : undefined;
    const r = await fetch(api, { method: "PUT", headers: h, body: JSON.stringify({ message: msg, branch: br, sha, content: buf.toString("base64") }) });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
  }
  return true;
}
export const hubLink = (id) => (process.env.HUB_URL ? `\n🔗 ${process.env.HUB_URL.replace(/\/$/, "")}/#/m/${id}` : "");
