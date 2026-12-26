import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, workspaces, type WebsitePrototypeData } from "@/db/schema";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const THEME_PALETTE: Record<string, { primary: string; primaryDark: string; soft: string; text: string }> = {
  emerald: { primary: "#059669", primaryDark: "#047857", soft: "#ecfdf5", text: "#065f46" },
  blue: { primary: "#2563eb", primaryDark: "#1d4ed8", soft: "#eff6ff", text: "#1e40af" },
  amber: { primary: "#d97706", primaryDark: "#b45309", soft: "#fffbeb", text: "#92400e" },
  rose: { primary: "#e11d48", primaryDark: "#be123c", soft: "#fff1f2", text: "#9f1239" },
  indigo: { primary: "#4f46e5", primaryDark: "#4338ca", soft: "#eef2ff", text: "#3730a3" },
  slate: { primary: "#0f172a", primaryDark: "#020617", soft: "#f1f5f9", text: "#1e293b" },
  teal: { primary: "#0d9488", primaryDark: "#0f766e", soft: "#f0fdfa", text: "#115e59" },
  orange: { primary: "#ea580c", primaryDark: "#c2410c", soft: "#fff7ed", text: "#9a3412" },
};

function esc(str: string | null | undefined): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildStandaloneHtml(params: {
  businessName: string;
  category: string;
  address: string;
  phoneWa: string | null;
  rating: number | null;
  reviewCount: number;
  data: WebsitePrototypeData;
}): string {
  const { businessName, category, address, phoneWa, rating, reviewCount, data } = params;
  const theme = THEME_PALETTE[data.themeColor] || THEME_PALETTE.emerald;
  const cleanWa = (phoneWa || "").replace(/[^\d]/g, "");
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(`Halo ${businessName}, saya ingin bertanya tentang layanan Anda.`)}`
    : "#kontak";
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${businessName} ${address}`)}`;

  const servicesHtml = (data.services || [])
    .map((s) => `<div class="card">${s.image ? `<img src="${esc(s.image)}" alt="${esc(s.name)}" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;margin-bottom:14px;" />` : ""}<h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>${s.priceHint ? `<div class="price">${esc(s.priceHint)}</div>` : ""}</div>`)
    .join("");
  const highlightsHtml = (data.highlights || [])
    .map((h) => `<li><span class="dot">&#10003;</span><span>${esc(h)}</span></li>`)
    .join("");
  const testimonialsHtml =
    data.testimonials && data.testimonials.length > 0
      ? `<section class="section section-alt"><div class="container"><div class="sec-head"><span class="eyebrow">Testimoni</span><h2>Kata Pelanggan Kami</h2></div><div class="grid grid-2">${data.testimonials
          .map((t) => `<div class="card"><p class="quote">&ldquo;${esc(t.quote)}&rdquo;</p><div class="author">${esc(t.author)}</div></div>`)
          .join("")}</div></div></section>`
      : "";
  const faqsHtml =
    data.faqs && data.faqs.length > 0
      ? `<section class="section"><div class="container narrow"><div class="sec-head"><span class="eyebrow">FAQ</span><h2>Pertanyaan yang Sering Diajukan</h2></div><div class="faq-list">${data.faqs
          .map((f) => `<details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
          .join("")}</div></div></section>`
      : "";
  const heroMedia = data.heroImage
    ? `<div class="hero-media"><img src="${esc(data.heroImage)}" alt="${esc(businessName)}" /></div>`
    : "";
  const ratingBadge =
    rating && rating > 0
      ? `<span class="badge">&#9733; ${rating.toFixed(1)} (${reviewCount} ulasan Google)</span>`
      : "";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(businessName)} — ${esc(data.tagline || category)}</title>
  <meta name="description" content="${esc(data.heroSubtitle)}" />
  <meta property="og:title" content="${esc(businessName)}" />
  <meta property="og:description" content="${esc(data.heroSubtitle)}" />
  ${data.heroImage ? `<meta property="og:image" content="${esc(data.heroImage)}" />` : ""}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root{--primary:${theme.primary};--primary-dark:${theme.primaryDark};--soft:${theme.soft};--soft-text:${theme.text};--ink:#0f172a;--muted:#475569;--line:#e2e8f0;--bg:#fff;--alt:#f8fafc}
    *{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
    body{font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;color:var(--ink);background:var(--bg);line-height:1.65}
    .container{max-width:1120px;margin:0 auto;padding:0 20px}.narrow{max-width:780px}
    header{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
    .nav{height:68px;display:flex;align-items:center;justify-content:space-between;gap:16px}.brand{font-weight:800;font-size:1.05rem;letter-spacing:-.02em}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 20px;border-radius:12px;font-weight:700;font-size:.9rem;text-decoration:none;transition:.15s ease;border:1px solid transparent;cursor:pointer}
    .btn-primary{background:var(--primary);color:#fff}.btn-primary:hover{background:var(--primary-dark)}
    .btn-outline{border-color:var(--line);color:var(--ink);background:#fff}.btn-outline:hover{background:var(--alt)}
    .hero{padding:56px 0 64px}.hero-grid{display:grid;grid-template-columns:${data.heroImage ? "1.1fr .9fr" : "1fr"};gap:40px;align-items:center}
    .badge{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:.78rem;font-weight:700;background:var(--soft);color:var(--soft-text);margin-bottom:14px}
    h1{font-size:clamp(2rem,4vw,3.1rem);line-height:1.15;letter-spacing:-.03em;font-weight:800;margin-bottom:16px}
    .lead{font-size:1.05rem;color:var(--muted);max-width:580px;margin-bottom:24px}.hero-actions{display:flex;flex-wrap:wrap;gap:12px}
    .hero-media img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:20px;box-shadow:0 20px 45px rgba(15,23,42,.12)}
    .section{padding:64px 0}.section-alt{background:var(--alt);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
    .sec-head{text-align:center;max-width:640px;margin:0 auto 36px}.eyebrow{display:inline-block;font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:var(--primary);margin-bottom:8px}
    h2{font-size:clamp(1.5rem,3vw,2.1rem);letter-spacing:-.02em;font-weight:800}
    .grid{display:grid;gap:20px}.grid-2{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.grid-3{grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
    .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:24px}.card h3{font-size:1.05rem;font-weight:700;margin-bottom:8px}.card p{font-size:.92rem;color:var(--muted)}
    .price{margin-top:12px;font-weight:800;font-size:.92rem;color:var(--primary)}
    .about-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:36px;align-items:start}
    .checks{list-style:none;display:grid;gap:12px}.checks li{display:flex;align-items:flex-start;gap:10px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:.92rem;font-weight:600}
    .dot{flex-shrink:0;width:22px;height:22px;border-radius:999px;background:var(--soft);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;font-size:.78rem;font-weight:800}
    .quote{font-style:italic;color:var(--ink);margin-bottom:12px}.author{font-weight:700;font-size:.85rem;color:var(--muted)}
    .faq-list{display:grid;gap:12px}.faq-item{border:1px solid var(--line);border-radius:12px;padding:14px 18px;background:#fff}.faq-item summary{font-weight:700;cursor:pointer;font-size:.95rem}.faq-item p{margin-top:8px;color:var(--muted);font-size:.9rem}
    .cta{background:var(--ink);color:#fff;border-radius:24px;padding:48px 28px;text-align:center}.cta h2{color:#fff;margin-bottom:10px}.cta p{color:#cbd5e1;max-width:560px;margin:0 auto 24px}
    footer{border-top:1px solid var(--line);padding:32px 0;font-size:.85rem;color:var(--muted);text-align:center}
    @media(max-width:820px){.hero-grid,.about-grid{grid-template-columns:1fr}.hero{padding:36px 0 44px}}
  </style>
</head>
<body>
  <header><div class="container nav"><div class="brand">${esc(businessName)}</div><a class="btn btn-primary" href="${waHref}" target="_blank" rel="noopener noreferrer">${esc(data.ctaText || "Hubungi via WhatsApp")}</a></div></header>
  <main>
    <section class="hero"><div class="container hero-grid"><div>${ratingBadge}<h1>${esc(data.heroTitle || businessName)}</h1><p class="lead">${esc(data.heroSubtitle)}</p><div class="hero-actions"><a class="btn btn-primary" href="${waHref}" target="_blank" rel="noopener noreferrer">${esc(data.ctaText || "Konsultasi Gratis")}</a><a class="btn btn-outline" href="#layanan">Lihat Layanan</a></div></div>${heroMedia}</div></section>
    <section id="layanan" class="section section-alt"><div class="container"><div class="sec-head"><span class="eyebrow">${esc(category || "Layanan")}</span><h2>${esc(data.servicesHeading || "Layanan Unggulan Kami")}</h2></div><div class="grid grid-3">${servicesHtml}</div></div></section>
    <section class="section"><div class="container about-grid"><div><span class="eyebrow">Tentang Kami</span><h2 style="margin-bottom:14px;">${esc(data.aboutTitle || businessName)}</h2><p style="color:var(--muted);margin-bottom:16px;">${esc(data.aboutText)}</p>${data.openingHours ? `<p style="font-size:.9rem;"><strong>Jam Operasional:</strong> ${esc(data.openingHours)}</p>` : ""}${address ? `<p style="font-size:.9rem;margin-top:6px;"><strong>Alamat:</strong> ${esc(address)} &mdash; <a href="${mapsHref}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:700;">Buka Google Maps</a></p>` : ""}</div><ul class="checks">${highlightsHtml}</ul></div></section>
    ${testimonialsHtml}
    ${faqsHtml}
    <section id="kontak" class="section"><div class="container"><div class="cta"><h2>${esc(data.ctaHeading || "Siap Berdiskusi dengan Kami?")}</h2><p>${esc(data.tagline || "Hubungi kami sekarang lewat WhatsApp untuk informasi lengkap.")}</p><a class="btn btn-primary" href="${waHref}" target="_blank" rel="noopener noreferrer">${esc(data.ctaText || "Chat WhatsApp Sekarang")}</a></div></div></section>
  </main>
  <footer><div class="container"><p>&copy; ${new Date().getFullYear()} ${esc(businessName)}. ${esc(data.footerNote || "Hak cipta dilindungi.")}</p></div></footer>
</body>
</html>`;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const [ws] = await db
      .select({ plan: workspaces.plan })
      .from(workspaces)
      .where(eq(workspaces.id, session.workspaceId));

    const plan = (ws?.plan || "free").toLowerCase();
    if (plan === "free") {
      return NextResponse.json(
        { error: "Fitur Export Website HTML siap deploy hanya tersedia untuk paket Starter, Pro, dan Agency." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const leadId = Number(id);
    if (Number.isNaN(leadId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    const [lead] = await db
      .select()
      .from(leads)
      .where(and(eq(leads.id, leadId), eq(leads.workspaceId, session.workspaceId)));

    if (!lead) {
      return NextResponse.json({ error: "Prospek tidak ditemukan." }, { status: 404 });
    }
    if (!lead.prototypeJson) {
      return NextResponse.json({ error: "Prototype website belum dibuat." }, { status: 400 });
    }

    const html = buildStandaloneHtml({
      businessName: lead.businessName,
      category: lead.category || "Bisnis Lokal",
      address: lead.address || "",
      phoneWa: lead.phoneWa,
      rating: lead.rating,
      reviewCount: lead.reviewCount,
      data: lead.prototypeJson,
    });

    const safeFile =
      (lead.prototypeSlug || `website-${lead.id}`).toLowerCase().replace(/[^a-z0-9-_]+/g, "-").slice(0, 60) + ".html";

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeFile}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mengekspor file HTML.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}