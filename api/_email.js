const { Resend } = require('resend');

function requiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function buildMatchEmailHtml(matchDoc) {
  const firstName = String(matchDoc.name || 'there').split(' ')[0];

  const oddMessage =
    matchDoc.groupType === 'triple'
      ? `
        <p style="padding:12px 16px;border-radius:12px;background:#fff7ed;color:#9a3412;">
          We had an odd number of people fill out this form, so we are excited to give you 2 plates!!
        </p>
      `
      : '';

  const matchesHtml = (matchDoc.matches || [])
    .map((match, index) => {
      return `
        <div style="padding:16px;border:1px solid #eee;border-radius:14px;margin:14px 0;">
          <h2 style="margin:0 0 8px 0;color:#8c1515;">
            Plate ${index + 1}: ${escapeHtml(match.name)}
          </h2>

          <p style="margin:4px 0;">
            <strong>Email:</strong> ${escapeHtml(match.email)}
          </p>

          <p style="margin:4px 0;">
            <strong>Year:</strong> ${escapeHtml(match.year)}
          </p>

          <p style="margin:4px 0;">
            <strong>Ideal platonic date:</strong> ${escapeHtml(match.idealDate)}
          </p>

          <p style="margin:4px 0;">
            <strong>Hangout spot:</strong> ${escapeHtml(match.preferredHangout)}
          </p>

          <p style="margin:4px 0;">
            <strong>Weekend activity:</strong> ${escapeHtml(match.weekendActivity)}
          </p>
        </div>
      `;
    })
    .join('');

  const noMatchHtml = `
    <p>
      You were the only person in the pool when matches were generated, so we could not make a match yet.
      Contact the organizer and they can rerun matching after more people submit.
    </p>
  `;

  return `
    <div style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#111827;max-width:640px;margin:0 auto;padding:24px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#8c1515;margin-bottom:4px;">
          Your Plate Drop match is here 🎉
        </h1>
        <p style="color:#6b7280;margin-top:0;">CS198 Edition</p>
      </div>

      <p>Hi ${escapeHtml(firstName)},</p>

      <p>
        Thanks for filling out Plate Drop. Your platonic match${matchDoc.groupType === 'triple' ? 'es are' : ' is'} below!
      </p>

      ${oddMessage}

      ${(matchDoc.matches || []).length > 0 ? matchesHtml : noMatchHtml}

      <p style="margin-top:24px;">
        Reach out, grab coffee, go for a walk, study together, or make your own CS198 lore.
      </p>

      <p style="color:#6b7280;font-size:13px;margin-top:32px;">
        Made with love for CS198 Section Leaders ❤️
      </p>
    </div>
  `;
}

function buildMatchEmailText(matchDoc) {
  const lines = [];
  const firstName = String(matchDoc.name || 'there').split(' ')[0];

  lines.push(`Hi ${firstName},`);
  lines.push('');
  lines.push('Your Plate Drop match is here!');
  lines.push('');

  if (matchDoc.groupType === 'triple') {
    lines.push('We had an odd number of people fill out this form, so we are excited to give you 2 plates!!');
    lines.push('');
  }

  if (!matchDoc.matches || matchDoc.matches.length === 0) {
    lines.push('You were the only person in the pool when matches were generated, so we could not make a match yet.');
  } else {
    matchDoc.matches.forEach((match, index) => {
      lines.push(`Plate ${index + 1}: ${match.name}`);
      lines.push(`Email: ${match.email}`);
      lines.push(`Year: ${match.year}`);
      lines.push(`Ideal platonic date: ${match.idealDate}`);
      lines.push(`Hangout spot: ${match.preferredHangout}`);
      lines.push(`Weekend activity: ${match.weekendActivity}`);
      lines.push('');
    });
  }

  lines.push('Reach out, grab coffee, go for a walk, study together, or make your own CS198 lore.');
  lines.push('');
  lines.push('Made with love for CS198 Section Leaders.');

  return lines.join('\n');
}

async function sendMatchEmail(matchDoc) {
  const resend = new Resend(requiredEnv('RESEND_API_KEY'));

  return resend.emails.send({
    from: process.env.EMAIL_FROM || 'Plate Drop <onboarding@resend.dev>',
    to: matchDoc.email,
    subject: 'Your Plate Drop match is here 🎉',
    html: buildMatchEmailHtml(matchDoc),
    text: buildMatchEmailText(matchDoc)
  });
}

module.exports = {
  sendMatchEmail,
  buildMatchEmailHtml,
  buildMatchEmailText
};