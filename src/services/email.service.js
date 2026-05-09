const resend = require("../config/resend");

async function sendEmail(to, subject, html) {
  await resend.emails.send({
    from: "Task Platform <no-reply@yourapp.com>",
    to,
    subject,
    html,
  });
}

module.exports = { sendEmail };
