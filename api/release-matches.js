const { db, admin } = require('./_firebaseAdmin');
const { buildPairings } = require('./_matching');
const { sendMatchEmail } = require('./_email');

function isCronAuthorized(req) {
  const authHeader = req.headers.authorization || '';

  return process.env.CRON_SECRET && authHeader === `Bearer ${process.env.CRON_SECRET}`;
}

function isAdminAuthorized(req) {
  const authHeader = req.headers.authorization || '';

  return process.env.ADMIN_SECRET && authHeader === `Bearer ${process.env.ADMIN_SECRET}`;
}

function isReleaseTime() {
  const releaseAt = new Date(
    process.env.MATCH_RELEASE_AT || '2026-05-27T12:00:00-07:00'
  );

  return new Date() >= releaseAt;
}

async function loadUsers() {
  const snapshot = await db.collection('users').get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }));
}

async function loadExistingMatch(email) {
  const doc = await db.collection('matches_current').doc(email).get();

  if (!doc.exists) {
    return null;
  }

  return doc.data();
}

async function saveCurrentMatch(matchDoc, extra = {}) {
  await db.collection('matches_current').doc(matchDoc.email).set(
    {
      ...matchDoc,
      ...extra,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );
}

module.exports = async function handler(req, res) {
  const isCron = req.method === 'GET' && isCronAuthorized(req);
  const isAdmin = req.method === 'POST' && isAdminAuthorized(req);

  if (!isCron && !isAdmin) {
    return res.status(401).json({
      ok: false,
      error: 'Unauthorized'
    });
  }

  const force = Boolean(req.body && req.body.force);
  const forceResend = Boolean(req.body && req.body.forceResend);

  if (!force && !isReleaseTime()) {
    return res.status(403).json({
      ok: false,
      error: `Not release time yet. MATCH_RELEASE_AT=${process.env.MATCH_RELEASE_AT}`
    });
  }

  try {
    const users = await loadUsers();
    const matchDocs = buildPairings(users);

    const results = [];

    for (const matchDoc of matchDocs) {
      const existing = await loadExistingMatch(matchDoc.email);

      if (existing && existing.emailSentAt && !forceResend) {
        results.push({
          email: matchDoc.email,
          skipped: true,
          reason: 'already_sent'
        });

        continue;
      }

      const emailResult = await sendMatchEmail(matchDoc);

      await saveCurrentMatch(matchDoc, {
        released: true,
        emailSentAt: admin.firestore.FieldValue.serverTimestamp(),
        emailProviderResult: emailResult
      });

      await db.collection('email_logs').add({
        email: matchDoc.email,
        type: 'match_release',
        providerResult: emailResult,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      results.push({
        email: matchDoc.email,
        sent: true
      });
    }

    await db.collection('release_runs').add({
      type: 'match_release',
      triggeredBy: isCron ? 'vercel_cron' : 'admin',
      force,
      forceResend,
      users: users.length,
      matchDocuments: matchDocs.length,
      results,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return res.status(200).json({
      ok: true,
      users: users.length,
      matchDocuments: matchDocs.length,
      results
    });
  } catch (error) {
    console.error('Error releasing matches:', error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};