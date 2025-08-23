// utils/otp.js
exports.generateOTP = () => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const html = `
  <!doctype html>
  <html>
  <body style='font-family:Arial,sans-serif;margin:0;padding:24px;background:#f6f7f9;color:#111'>
    <div style='max-width:520px;margin:auto;background:#fff;border:1px solid #eee;border-radius:10px;padding:20px;text-align:center'>
      <h2 style='margin:0 0 12px'>Verify your email</h2>
      <p style='margin:0 0 16px'>Your verification code is</p>
      <div style='font-size:28px;letter-spacing:4px;font-weight:700;margin:8px 0 16px'>${otp}</div>
      <p style='font-size:12px;color:#555;margin:0'>This code expires in 10 minutes.</p>
    </div>
    <p style='text-align:center;font-size:12px;color:#777;margin-top:12px'>
      If you didn’t request this, you can ignore this email.
    </p>
  </body>
  </html>`;

  return { otp, html };
};
