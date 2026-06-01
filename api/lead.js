export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  try {
    const lead = normalizeLead(req.body || {});

    if (!lead.name || !lead.email || !lead.phone) {
      return res.status(400).send("Missing required fields: name, email, or phone");
    }

    await sendOwnerEmail(lead);
    await sendLeadConfirmationEmail(lead);

    return res.redirect(303, "/thank-you.html");
  } catch (error) {
    console.error("Lead submission error:", error);
    return res.status(500).send("Something went wrong. Please go back and try again.");
  }
}

function normalizeLead(body) {
  return {
    name: clean(body.name),
    email: clean(body.email),
    phone: clean(body.phone),
    book_stage: clean(body.book_stage),
    service_needed: clean(body.service_needed),
    message: clean(body.message),
    page: clean(body.page || body.source_page),
    submitted_at: new Date().toISOString()
  };
}

function clean(value) {
  return String(value || "").trim();
}

async function sendOwnerEmail(lead) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.NOTIFY_EMAIL;
  const fromEmail = process.env.FROM_EMAIL || "Global Publishers House <onboarding@resend.dev>";

  if (!resendApiKey || !notifyEmail) {
    console.log("Email skipped: RESEND_API_KEY or NOTIFY_EMAIL missing.");
    return;
  }

  const html = `
    <h2>New Global Publishers House Lead</h2>
    <p><strong>Name:</strong> ${escapeHtml(lead.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(lead.phone)}</p>
    <p><strong>Book Stage:</strong> ${escapeHtml(lead.book_stage || "Not provided")}</p>
    <p><strong>Service Needed:</strong> ${escapeHtml(lead.service_needed || "Not provided")}</p>
    <p><strong>Page:</strong> ${escapeHtml(lead.page || "Not provided")}</p>
    <p><strong>Submitted At:</strong> ${escapeHtml(lead.submitted_at)}</p>
    <p><strong>Message:</strong><br>${escapeHtml(lead.message || "No message")}</p>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [notifyEmail],
      reply_to: lead.email,
      subject: `New Publishing Lead: ${lead.name}`,
      html
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Owner email failed: ${text}`);
  }
}

async function sendLeadConfirmationEmail(lead) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.FROM_EMAIL || "Global Publishers House <onboarding@resend.dev>";

  if (!resendApiKey || !lead.email) {
    return;
  }

  const html = `
    <p>Hi ${escapeHtml(lead.name)},</p>
    <p>Thank you for reaching out to Global Publishers House.</p>
    <p>We have received your publishing inquiry. Our team will review your details and contact you shortly with the next step.</p>
    <p>Regards,<br>Global Publishers House</p>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [lead.email],
      subject: "We Received Your Publishing Inquiry",
      html
    })
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("Lead confirmation email failed:", text);
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
