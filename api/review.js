// Vercel function: receives the review form and emails it to you through Resend.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { name, rating, feedback } = req.body || {};
  if (!feedback) return res.status(400).json({ error: "Feedback is empty" });

  const clean = (v, max) => String(v ?? "").slice(0, max);

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "The R. Journal <onboarding@resend.dev>",
      to: process.env.REVIEW_TO,
      subject: "New review of The R. Journal",
      text: `Name: ${clean(name, 100)}\nRating: ${clean(rating, 20)}\n\n${clean(feedback, 1200)}`,
    }),
  });

  if (!r.ok) {
    console.error(r.status, await r.text());
    return res.status(502).json({ error: "Email failed" });
  }
  return res.status(200).json({ ok: true });
};
