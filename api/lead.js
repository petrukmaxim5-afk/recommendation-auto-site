
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const { name, phone, country, car, comment } = req.body || {};

    if (!name || !phone) {
      return res.status(400).json({
        ok: false,
        error: "Укажите имя и телефон"
      });
    }

    const token = process.env.LEADS_BOT_TOKEN;
    const chatId = process.env.LEADS_CHAT_ID;

    if (!token || !chatId) {
      return res.status(500).json({
        ok: false,
        error: "Server configuration error"
      });
    }

    const message = [
      "🚗 НОВАЯ ЗАЯВКА С САЙТА",
      "",
      `👤 Имя: ${name}`,
      `📞 Телефон: ${phone}`,
      `🌏 Страна: ${country || "Не указана"}`,
      `🚘 Автомобиль: ${car || "Не указан"}`,
      `💬 Комментарий: ${comment || "Нет"}`
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      return res.status(502).json({
        ok: false,
        error: "Telegram delivery failed"
      });
    }

    return res.status(200).json({ ok: true });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: "Internal server error"
    });
  }
}
