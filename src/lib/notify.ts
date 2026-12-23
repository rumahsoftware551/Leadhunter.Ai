interface DemoViewAlert {
  businessName: string;
  slug: string;
  demoUrl: string;
  views: number;
  category?: string | null;
  address?: string | null;
  phoneWa?: string | null;
  isFirstView: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Mengirim notifikasi real-time (non-blocking) saat prospek membuka link demo.
 * Aktifkan dengan mengisi salah satu env berikut di Vercel & .env:
 * - Telegram: TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID
 * - Webhook opsional (Discord / n8n / WA Gateway): DEMO_WEBHOOK_URL
 */
export async function notifyDemoViewed(alert: DemoViewAlert): Promise<void> {
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  const webhookUrl = process.env.DEMO_WEBHOOK_URL;

  const jobs: Promise<unknown>[] = [];

  if (tgToken && tgChatId) {
    const header = alert.isFirstView
      ? "🔥 <b>PROSPEK BARU MEMBUKA DEMO!</b>"
      : "👀 <b>Demo Dibuka Lagi</b>";

    const lines = [
      header,
      "",
      `<b>Bisnis:</b> ${escapeHtml(alert.businessName)}`,
      alert.category ? `<b>Kategori:</b> ${escapeHtml(alert.category)}` : null,
      `<b>Total Kunjungan:</b> ${alert.views}x`,
      alert.address ? `<b>Lokasi:</b> ${escapeHtml(alert.address)}` : null,
      `<b>Preview:</b> <a href="${alert.demoUrl}">${escapeHtml(alert.slug)}</a>`,
      alert.phoneWa
        ? `<b>Follow-up WA:</b> <a href="https://wa.me/${alert.phoneWa}">Chat Sekarang</a>`
        : null,
    ].filter(Boolean);

    jobs.push(
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(5000),
      })
        .then(async (res) => {
          if (!res.ok) {
            const detail = await res.text().catch(() => "");
            console.error("[notifyDemoViewed] Telegram gagal:", res.status, detail);
          }
        })
        .catch((err) => {
          console.error("[notifyDemoViewed] Telegram error:", err);
        })
    );
  }

  if (webhookUrl) {
    jobs.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "demo_viewed",
          timestamp: new Date().toISOString(),
          ...alert,
        }),
        signal: AbortSignal.timeout(4000),
      }).catch(() => {})
    );
  }

  if (jobs.length > 0) {
    await Promise.allSettled(jobs);
  }
}
