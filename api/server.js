const http = require("node:http");

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_BODY_BYTES = 12_000;
const requestsByIp = new Map();

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(body));
}

function clean(value, maxLength = 500) {
  return String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function createEmail(data, from, to) {
  const rows = [
    ["Name", data.name], ["Phone / WhatsApp", data.phone], ["Email", data.email],
    ["Package", data.package], ["Destination", data.destination], ["Travel date", data.date],
    ["Travellers", data.travellers], ["Message", data.message], ["Website form", data.source]
  ].filter(([, value]) => value);
  const htmlRows = rows.map(([label, value]) => `<tr>
    <td style="padding:12px 14px;border-bottom:1px solid #e8eee9;color:#728079;font-size:13px;width:155px;vertical-align:top">${escapeHtml(label)}</td>
    <td style="padding:12px 14px;border-bottom:1px solid #e8eee9;color:#1b302c;font-size:14px;line-height:1.6;white-space:pre-wrap">${escapeHtml(value).replace(/\n/g, "<br>")}</td>
  </tr>`).join("");
  const text = rows.map(([label, value]) => `${label}:\n${value}`).join("\n\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f1f4f1;font-family:Arial,Helvetica,sans-serif;color:#1b302c">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:28px 12px;background:#f1f4f1"><tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#fff;border:1px solid #e0e7e0;border-radius:8px;overflow:hidden">
        <tr><td style="padding:28px 32px;background:#173f4b;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#d7e1dc">Captain Holidays &middot; Srinagar</div>
          <h1 style="margin:12px 0 0;font-family:Georgia,serif;font-size:27px;font-weight:500;line-height:1.2">New Kashmir trip enquiry</h1></td></tr>
        <tr><td style="padding:20px 32px 8px;color:#63736b;font-size:14px;line-height:1.6">A traveller has sent a new planning request through the website.</td></tr>
        <tr><td style="padding:8px 18px 24px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${htmlRows}</table></td></tr>
        <tr><td style="padding:18px 32px;background:#f7f9f6;color:#738078;font-size:12px;line-height:1.6">Reply directly to this email to respond to ${escapeHtml(data.name)}${data.email ? ` at ${escapeHtml(data.email)}` : ""}.</td></tr>
      </table></td></tr></table></body></html>`;
  return {
    from,
    to: [to],
    ...(data.email ? { reply_to: data.email } : {}),
    subject: `New Kashmir trip enquiry from ${data.name}`,
    html,
    text
  };
}

async function readJson(request) {
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) throw new Error("too-large");
  }
  return JSON.parse(raw || "{}");
}

async function handleEnquiry(request, response) {
  const host = request.headers["x-forwarded-host"] || request.headers.host || "";
  const origin = request.headers.origin;
  if (origin) {
    let originHost = "";
    try { originHost = new URL(origin).host; } catch { return sendJson(response, 403, { error: "This website origin is not allowed." }); }
    if (originHost.toLowerCase() !== host.toLowerCase()) return sendJson(response, 403, { error: "This website origin is not allowed." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) return sendJson(response, 500, { error: "Email service is not configured yet." });

  let body;
  try { body = await readJson(request); }
  catch (error) {
    return sendJson(response, error.message === "too-large" ? 413 : 400, {
      error: error.message === "too-large" ? "The enquiry form is too large." : "The enquiry could not be read. Please try again."
    });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return sendJson(response, 400, { error: "Please complete the enquiry form and try again." });
  if (clean(body.website, 200)) return sendJson(response, 200, { ok: true, sent: false });

  const ip = String(request.headers["x-forwarded-for"] || request.socket.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const oldLimit = requestsByIp.get(ip);
  const limit = !oldLimit || now - oldLimit.start >= WINDOW_MS ? { start: now, count: 0 } : oldLimit;
  if (limit.count >= MAX_REQUESTS) return sendJson(response, 429, { error: "Please wait a few minutes before sending another enquiry." });
  limit.count += 1;
  requestsByIp.set(ip, limit);

  const data = {
    name: clean(body.name, 120),
    phone: clean(body.phone, 64),
    email: clean(body.email, 254),
    package: clean(body.package, 140),
    destination: clean(body.destination, 120),
    date: clean(body.date, 80),
    travellers: clean(body.travellers, 40),
    message: clean(body.message, 3000),
    source: clean(body.source, 80)
  };
  if (!data.name || !data.phone) return sendJson(response, 400, { error: "Please add your name and phone number." });
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return sendJson(response, 400, { error: "Please enter a valid email address." });

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(createEmail(data, from, to))
    });
    const result = await resendResponse.json().catch(() => ({}));
    if (!resendResponse.ok) {
      console.error("Resend rejected an enquiry email.", { status: resendResponse.status, name: result.name });
      return sendJson(response, 502, { error: "The email could not be sent. Please try WhatsApp instead." });
    }
    return sendJson(response, 200, { ok: true, sent: true });
  } catch (error) {
    console.error("Resend request failed.", error?.message || "Unknown error");
    return sendJson(response, 502, { error: "The email service could not be reached. Please try WhatsApp instead." });
  }
}

const server = http.createServer((request, response) => {
  const path = new URL(request.url, "http://localhost").pathname.replace(/^\/api(?=\/|$)/, "");
  if (path !== "/send-enquiry" && path !== "/send-enquiry/") return sendJson(response, 404, { error: "Endpoint not found." });
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { error: "Use POST to send an enquiry." });
  }
  handleEnquiry(request, response).catch((error) => {
    console.error("Enquiry handler error.", error?.message || "Unknown error");
    if (!response.headersSent) sendJson(response, 500, { error: "The enquiry could not be processed. Please try again." });
  });
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, "0.0.0.0", () => console.log(`Captain Holidays enquiry API listening on port ${port}`));
