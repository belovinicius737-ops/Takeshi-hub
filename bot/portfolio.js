/**
 * /portfolio — cria/atualiza seu portfólio no Takeshi Hub (responda uma foto).
 * Coloque em: takeshi-bot/src/commands/member/hub/portfolio.js
 * Exemplo: /portfolio Ana | cargo=Designer | bio=Oi | about=Minha história | hobbies=🎮 Games,📚 Livros | tags=ui,web | theme=neon | layout=poster | fx=eyes | link:Instagram=instagram.com/ana | Cidade=SP
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { baileysIs, download, getRandomName, removeFileIfExists } from "../../../utils/index.js";
import fs from "node:fs";
import { loadHub, saveHub, savePhoto, publish, slug, canEdit, hubLink } from "../../../utils/hubDb.js";

const ALIAS = { cargo: "role", role: "role", bio: "bio", status: "status", theme: "theme", tema: "theme", layout: "layout", accent: "accent", cor: "accent", fx: "fx", efeito: "fx" };
const THEMES = ["red", "vinho", "glass", "noir", "neon", "paper", "ouro"], LAYOUTS = ["banner", "bento", "poster", "terminal", "story"], FX = ["eyes", "stars", "rain", "none"];
const csv = (v) => v.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 14);

function parse(raw) {
  const [name, ...rest] = raw.split("|").map((s) => s.trim());
  const p = { name, fields: {}, links: [] };
  for (const part of rest) {
    const i = part.indexOf("=");
    if (i < 1) continue;
    const key = part.slice(0, i).trim(), k = key.toLowerCase(), v = part.slice(i + 1).trim();
    if (!v) continue;
    if (ALIAS[k]) p[ALIAS[k]] = v;
    else if (k === "about" || k === "biografia") p.about = v.replace(/\\n/g, "\n");
    else if (k === "tags") p.tags = csv(v);
    else if (k === "hobbies" || k === "hobbie") p.hobbies = csv(v);
    else if (k.startsWith("link:")) p.links.push({ label: key.slice(5).trim(), url: v });
    else if (k === "ig" || k === "instagram") p.links.push({ label: "Instagram", url: `instagram.com/${v.replace("@", "")}` });
    else if (k === "tg" || k === "telegram") p.links.push({ label: "Telegram", url: v.startsWith("http") || v.includes(".") ? v : `t.me/${v.replace("@", "")}` });
    else p.fields[key] = v;
  }
  if (p.theme && !THEMES.includes(p.theme)) throw new InvalidParameterError(`Tema inválido. Use: ${THEMES.join(", ")}`);
  if (p.layout && !LAYOUTS.includes(p.layout)) throw new InvalidParameterError(`Layout inválido. Use: ${LAYOUTS.join(", ")}`);
  if (p.fx && !FX.includes(p.fx)) throw new InvalidParameterError(`Efeito inválido. Use: ${FX.join(", ")}`);
  return p;
}

export default {
  name: "portfolio",
  description: "Cria ou atualiza seu portfólio no Takeshi Hub (responda uma foto)",
  commands: ["portfolio", "portfólio"],
  usage: `${PREFIX}portfolio Seu Nome | cargo=... | bio=... | about=... | hobbies=a,b | tags=a,b | theme=neon | layout=poster | fx=eyes`,
  handle: async ({ webMessage, fullArgs, userLid, sendReply, sendReact, sendWaitReply }) => {
    const raw = (fullArgs || "").trim();
    if (!raw) throw new InvalidParameterError(`Responda uma foto com:\n${PREFIX}portfolio Seu Nome | cargo=... | bio=...\nTemas: ${THEMES.join(", ")}\nLayouts: ${LAYOUTS.join(", ")}\nEfeitos: ${FX.join(", ")}\nCampo livre: qualquer Chave=valor\nSeções: ${PREFIX}portfolio-secao`);
    const p = parse(raw), id = slug(p.name);
    if (!id) throw new InvalidParameterError("Informe um nome válido.");

    const { data, list } = loadHub();
    let m = list.find((x) => x.id === id);
    if (m && !canEdit(m, userLid)) throw new WarningError("Esse portfólio pertence a outra pessoa.");
    if (!m) { m = { id, name: p.name, owner: userLid, status: "online", tags: [], links: [], fields: {}, sections: [] }; list.unshift(m); }

    const hasImg = baileysIs(webMessage, "image");
    if (!hasImg && !m.photo) throw new InvalidParameterError("Responda uma FOTO com o comando para criar seu portfólio.");
    await sendReact("👁️");
    await sendWaitReply("Atualizando seu portfólio...");

    const files = [];
    if (hasImg) {
      let tmp = null;
      try {
        tmp = await download(webMessage, getRandomName(), "image", "jpg");
        if (!tmp) throw new WarningError("Não consegui baixar a foto.");
        files.push(savePhoto(id, fs.readFileSync(tmp)));
        m.photo = `uploads/${id}.jpg?v=${Date.now()}`;
      } finally { removeFileIfExists(tmp); }
    }
    for (const k of ["role", "bio", "about", "status", "theme", "layout", "fx", "accent", "tags", "hobbies"]) if (p[k]) m[k] = p[k];
    for (const l of p.links) m.links = [...(m.links || []).filter((x) => x.label !== l.label), l];
    m.fields = { ...(m.fields || {}), ...p.fields };
    m.name = p.name; m.updatedAt = new Date().toISOString();
    files.push(saveHub(data));

    let pub = false;
    try { pub = await publish(files, `portfolio: ${m.name}`); }
    catch (e) { await sendReply(`⚠️ Salvei no celular, mas falhou publicar: ${String(e.message).slice(0, 80)}`); }
    await sendReply(`✅ Portfólio de *${m.name}* ${pub ? "publicado" : "salvo"}!${hubLink(id)}\nAdicione seções com ${PREFIX}portfolio-secao`);
  },
};
