const { sendMatchEmail } = require('./_email');

function isAdminAuthorized(req) {
  const authHeader = req.headers.authorization || '';

  return process.env.ADMIN_SECRET && authHeader === `Bearer ${process.env.ADMIN_SECRET}`;
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).json({
        ok: false,
        error: 'Method not allowed'
      });
    }

    if (!isAdminAuthorized(req)) {
      return res.status(401).json({
        ok: false,
        error: 'Unauthorized'
      });
    }

    const to = String(req.body?.to || '').trim().toLowerCase();

    if (!to) {
      return res.status(400).json({
        ok: false,
        error: 'Missing "to" email'
      });
    }

    const testMatchDoc = {
      email: to,
      name: 'Test User',
      groupType: 'triple',
      groupSize: 3,
      matches: [
        {
          name: 'Ada Lovelace',
          email: 'ada@example.com',
          year: 'Senior',
          idealDate: 'Coffee chat and walk around campus',
          preferredHangout: 'Coupa Café',
          weekendActivity: 'Working on side projects',
          score: 99
        },
        {
          name: 'Grace Hopper',
          email: 'grace@example.com',
          year: 'Coterm',
          idealDate: 'Study session at a café',
          preferredHangout: 'Tresidder',
          weekendActivity: 'Arts & culture',
          score: 96
        }
      ]
    };

    const result = await sendMatchEmail(testMatchDoc);

    return res.status(200).json({
      ok: true,
      result
    });
  } catch (error) {
    console.error('Error sending test email:', error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};