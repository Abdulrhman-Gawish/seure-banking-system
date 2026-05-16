const formatAmount = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

const row = (label, value) => `
  <tr>
    <td style="padding:10px 0;font-size:14px;color:#6b7280;border-bottom:1px solid #f3f4f6;">${label}</td>
    <td style="padding:10px 0;font-size:14px;font-weight:500;color:#111827;text-align:right;border-bottom:1px solid #f3f4f6;">${value}</td>
  </tr>`;

export const transferSenderHtml = ({ transactionId, amount, receiverAccountId, createdAt }) => `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><title>Transfer Sent</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.08);">
        <tr>
          <td style="background:#047857;padding:28px 36px;">
            <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.75);">Wallet App</p>
            <h1 style="margin:6px 0 0;font-size:22px;font-weight:600;color:#fff;">Transfer Sent</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 36px 24px;">
            <p style="margin:0 0 24px;font-size:15px;color:#374151;">You have successfully sent a transfer.</p>
            <div style="background:#ecfdf5;border-radius:8px;padding:20px 24px;margin-bottom:24px;text-align:center;">
              <p style="margin:0;font-size:13px;color:#065f46;font-weight:500;text-transform:uppercase;letter-spacing:.06em;">Amount Sent</p>
              <p style="margin:6px 0 0;font-size:36px;font-weight:700;color:#047857;">${formatAmount(amount)}</p>
            </div>
            <table width="100%" cellpadding="0" cellspacing="0">
              ${row("To Account", `••••${receiverAccountId.slice(-6)}`)}
              ${row("Status", '<span style="background:#dcfce7;color:#16a34a;padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600;">Completed</span>')}
              ${row("Transaction ID", `<code style="font-size:12px;background:#f3f4f6;padding:2px 6px;border-radius:4px;">${transactionId.slice(0, 8)}…</code>`)}
              ${row("Date", formatDate(createdAt))}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 36px 32px;border-top:1px solid #f0f0f0;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">This is an automated notification. Do not reply.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

export const transferReceiverHtml = ({ transactionId, amount, senderAccountId, createdAt }) => `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><title>Transfer Received</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.08);">
        <tr>
          <td style="background:#047857;padding:28px 36px;">
            <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.75);">Wallet App</p>
            <h1 style="margin:6px 0 0;font-size:22px;font-weight:600;color:#fff;">Transfer Received</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 36px 24px;">
            <p style="margin:0 0 24px;font-size:15px;color:#374151;">You have received a transfer.</p>
            <div style="background:#ecfdf5;border-radius:8px;padding:20px 24px;margin-bottom:24px;text-align:center;">
              <p style="margin:0;font-size:13px;color:#065f46;font-weight:500;text-transform:uppercase;letter-spacing:.06em;">Amount Received</p>
              <p style="margin:6px 0 0;font-size:36px;font-weight:700;color:#047857;">${formatAmount(amount)}</p>
            </div>
            <table width="100%" cellpadding="0" cellspacing="0">
              ${row("From Account", `••••${senderAccountId.slice(-6)}`)}
              ${row("Status", '<span style="background:#dcfce7;color:#16a34a;padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600;">Completed</span>')}
              ${row("Transaction ID", `<code style="font-size:12px;background:#f3f4f6;padding:2px 6px;border-radius:4px;">${transactionId.slice(0, 8)}…</code>`)}
              ${row("Date", formatDate(createdAt))}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 36px 32px;border-top:1px solid #f0f0f0;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">This is an automated notification. Do not reply.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
