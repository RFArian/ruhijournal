// Emails a review through Resend. Set RESEND_API_KEY and REVIEW_TO in Vercel, never in this file.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const body = req.body || {};
  const name = String(body.name || "").replace(/[\r\n]+/g, " ").trim().slice(0, 60);
  const feedback = String(body.feedback || "").trim().slice(0, 1200);
  const rating = Number(body.rating);
  if (!name || !feedback || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ ok: false });
  }

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "THE R. JOURNAL <onboarding@resend.dev>",
      to: [process.env.REVIEW_TO],
      subject: `New review from ${name}: ${rating}/5`,
      text: `${name} rated the edition ${rating}/5\n\n${feedback}`,
    }),
  });

  if (!r.ok) {
    console.error("Resend error", r.status, await r.text());
    return res.status(502).json({ ok: false });
  }
  return res.status(200).json({ ok: true });
};
