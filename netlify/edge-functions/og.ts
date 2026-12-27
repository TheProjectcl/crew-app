// Edge Function: reemplaza las etiquetas Open Graph según el link público, SOLO para robots de
// vista previa (WhatsApp, Instagram, Facebook, iMessage, Telegram, etc.). Los usuarios reales
// reciben la página normal sin cambios. Si algo falla, se entrega la página original.
import type { Context } from "https://edge.netlify.com";

const BOT = /whatsapp|facebookexternalhit|facebot|instagram|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|applebot|iMessage|pinterest|skypeuripreview|googlebot|bingbot|vkshare|embedly|quora|outbrain|snapchat|redditbot/i;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const q = url.searchParams;
  const tipo = ["emb", "cf", "cf_buy", "bday_inv", "bday_panel", "cumple", "amigos", "a", "evento"].find(k => q.has(k));
  const ua = request.headers.get("user-agent") || "";
  if (!tipo || !(BOT.test(ua) || q.get("og") === "1")) return context.next();

  const res = await context.next();
  try {
    const html = await res.text();
    const SB_URL = /const SB_URL\s*=\s*"([^"]+)"/.exec(html)?.[1];
    const SB_KEY = /const SB_KEY\s*=\s*"([^"]+)"/.exec(html)?.[1];
    if (!SB_URL || !SB_KEY) return new Response(html, res);
    const get = async (t: string, p: string) => {
      const r = await fetch(`${SB_URL}/rest/v1/${t}?${p}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
      return r.ok ? await r.json() : [];
    };
    const prodDe = async (id?: string) => id ? (await get("productoras", `id=eq.${id}&select=id,nombre,logo_url`))[0] : null;
    // Evento por id completo o por link corto (comienzo del id)
    const evDe = async (id?: string | null) => {
      if (!id) return null;
      const cols = "select=id,name,date,productora_id,flyer_url";
      let ev = (await get("eventos", `id=eq.${encodeURIComponent(id)}&${cols}`))[0];
      if (!ev && /^[A-Za-z0-9_-]{4,12}$/.test(id)) ev = (await get("eventos", `id=like.${encodeURIComponent(id)}*&status=neq.archived&order=date.desc&limit=1&${cols}`))[0];
      return ev || null;
    };
    // La imagen de la vista previa es el flyer del evento; si no tiene, el logo de la productora
    const imgDe = (ev: any, prod: any) => ev?.flyer_url || prod?.logo_url || "";

    let title = "Guestly", desc = "Everything connected. Every guest accounted for.", image = "https://guestly.cl/brand/og-image.png";
    if (tipo === "emb") {
      const prod = await prodDe(q.get("emb")!);
      title = `Inscripción de embajadoras — ${prod?.nombre ?? "Guestly"}`;
      desc = `Postula para ser embajadora de ${prod?.nombre ?? "la productora"}. Powered by Guestly.`;
      if (prod?.logo_url) image = prod.logo_url;
    } else if (tipo === "cf") {
      const ev = await evDe(q.get("cf"));
      const prod = await prodDe(ev?.productora_id);
      title = `Close Friends — ${ev?.name ?? prod?.nombre ?? "Guestly"}`;
      desc = `Postula a Close Friends de ${prod?.nombre ?? "la productora"}${ev?.name ? ` para ${ev.name}` : ""}. Powered by Guestly.`;
      image = imgDe(ev, prod) || image;
    } else if (tipo === "cf_buy") {
      const post = (await get("cf_postulantes", `buy_token=eq.${q.get("cf_buy")}&select=evento_id,productora_id`))[0];
      const ev = await evDe(post?.evento_id);
      const prod = await prodDe(post?.productora_id || ev?.productora_id);
      title = `Tu entrada Close Friends — ${ev?.name ?? prod?.nombre ?? "Guestly"}`;
      desc = "Completa tu compra con tu link personal. Powered by Guestly.";
      image = imgDe(ev, prod) || image;
    } else if (tipo === "cumple") {
      const ev = await evDe(q.get("cumple"));
      const prod = await prodDe(ev?.productora_id);
      title = `Celebra tu cumpleaños — ${ev?.name ?? prod?.nombre ?? "Guestly"}`;
      desc = `Postula para celebrar tu cumpleaños${ev?.name ? ` en ${ev.name}` : ""}. Powered by Guestly.`;
      image = imgDe(ev, prod) || image;
    } else if (tipo === "amigos" || tipo === "a") {
      const ev = await evDe(q.get(tipo));
      const prod = await prodDe(ev?.productora_id);
      title = `Lista de Amigos — ${ev?.name ?? prod?.nombre ?? "Guestly"}`;
      desc = `Inscríbete en la Lista de Amigos${ev?.name ? ` de ${ev.name}` : ""}. Powered by Guestly.`;
      image = imgDe(ev, prod) || image;
    } else if (tipo === "evento") {
      const ev = await evDe(q.get("evento"));
      const prod = await prodDe(ev?.productora_id);
      title = ev?.name ? `${ev.name} · Guestly` : "Guestly";
      desc = `${prod?.nombre ? prod.nombre + ". " : ""}Revisa el evento y sus beneficios en Guestly.`;
      image = imgDe(ev, prod) || image;
    } else if (tipo === "bday_inv" || tipo === "bday_panel") {
      const c = (await get("bday_cumpleaneros", `token_invitacion=eq.${q.get(tipo)}&select=nombre,apellido,evento_id,productora_id`))[0];
      const ev = c ? await evDe(c.evento_id) : null;
      const prod = await prodDe(c?.productora_id || ev?.productora_id);
      if (tipo === "bday_inv") {
        title = `Cumpleaños de ${c ? `${c.nombre} ${c.apellido ?? ""}`.trim() : ""} — ${ev?.name ?? ""}`.trim();
        desc = `Inscríbete en la lista de cumpleaños${ev?.name ? ` para ${ev.name}` : ""}. Powered by Guestly.`;
      } else {
        title = `Tu panel de cumpleaños — ${ev?.name ?? "Guestly"}`;
        desc = "Aprueba a tus invitados y comparte tu link. Powered by Guestly.";
      }
      image = imgDe(ev, prod) || image;
    }

    let out = html
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`)
      .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
      .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(image)}">`)
      .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(url.toString())}"><meta property="og:site_name" content="Guestly">`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
    if (image === "https://guestly.cl/brand/og-image.png") out = out.replace('<meta name="twitter:card" content="summary_large_image">', '<meta name="twitter:card" content="summary_large_image">');
    else out = out.replace('<meta name="twitter:card" content="summary_large_image">', '<meta name="twitter:card" content="summary">'); // logo cuadrado → tarjeta compacta
    const h = new Headers(res.headers); h.set("content-type", "text/html; charset=utf-8"); h.delete("content-length"); h.set("cache-control", "public, max-age=300");
    return new Response(out, { status: res.status, headers: h });
  } catch (_e) {
    return context.next();
  }
};
