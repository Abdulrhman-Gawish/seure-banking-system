const FROM = process.env.FROM_EMAIL || process.env.EMAIL_FROM || "Wallet App <notifications@yourdomain.com>";
const API_URL = "https://api.resend.com/emails";

export const sendEmail = async ({ to, subject, html }) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Resend error [${response.status}]: ${data.message || JSON.stringify(data)}`);
  }

  return data;
};