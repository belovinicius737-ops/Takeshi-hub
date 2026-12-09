/**
 * /portfolio-secao — adiciona, troca ou remove uma seção do seu portfólio.
 * Coloque em: takeshi-bot/src/commands/member/hub/portfolio-secao.js
 * /portfolio-secao Ana | skills | Skills | Figma:90 ; HTML:80
 * /portfolio-secao Ana | timeline | Trajetória | 2022::Comecei::Primeiros projetos ; 2024::Freela
 * /portfolio-secao Ana | remover | Skills
 */
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { loadHub, saveHub, publish, slug, canEdit, hubLink } from "../../../utils/hubDb.js";

const TYPES = ["text", "list", "skills", "projects", "timeline", "facts", "favorites", "faq", "hobbies", "gallery", "quote"];

export default {
  name: "portfolio-secao",
  description: "Adiciona, troca ou remove uma seção do seu portfólio no Hub",
  commands: ["portfolio-secao", "secao"],
  usage: `${PREFIX}portfolio-secao Nome | tipo | Título | item 1 ; item 2`,
  handle: async ({ fullArgs, userLid, sendReply, sendReact }) => {
    const [name, typeRaw, title = "", ...rest] = (fullArgs || "").split("|").map((s) => s.trim());
    const type = (typeRaw || "").toLowerCase();
    const ajuda = `Use: ${PREFIX}portfolio-secao Nome | tipo | Título | item 1 ; item 2\nTipos: ${TYPES.join(", ")}\nPartes de um item: separe com ::\nRemover: ${PREFIX}portfolio-secao Nome | remover | Título`;
    if (!name || (type !== "remover" && !TYPES.includes(type)) || (type !== "remover" && !rest.length)) throw new InvalidParameterError(ajuda);

    const { data, list } = loadHub();
    const m = list.find((x) => x.id === slug(name));
    if (!m) throw new WarningError(`Crie primeiro com ${PREFIX}portfolio.`);
    if (!canEdit(m, userLid)) throw new WarningError("Esse portfólio pertence a outra pessoa.");

    m.sections = (m.sections || []).filter((s) => (s.title || "") !== title);
    if (type !== "remover") {
      const items = rest.join("|").split(";").map((s) => s.trim()).filter(Boolean);
      m.sections.push({ type, title, ...(["text", "quote"].includes(type) ? { text: items.join("\n\n") } : { items }) });
    }
    m.updatedAt = new Date().toISOString();
    await sendReact("✅");
    let pub = false;
    try { pub = await publish([saveHub(data)], `secao: ${m.name}`); } catch (e) { await sendReply(`⚠️ Salvei no celular, falhou publicar: ${String(e.message).slice(0, 80)}`); }
    await sendReply(`✅ Seção *${title || type}* ${type === "remover" ? "removida" : "salva"} em *${m.name}*${pub ? " e publicada" : ""}.${hubLink(m.id)}`);
  },
};
