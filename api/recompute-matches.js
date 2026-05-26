const { db, admin } = require('./_firebaseAdmin');
const { buildPairings } = require('./_matching');

function isAuthorized(req) {
  const authHeader = req.headers.authorization || '';
  const adminSecret = process.env.ADMIN_SECRET;

  if (adminSecret && authHeader === `Bearer ${adminSecret}`) {
    return true;
  }

  if (process.env.ALLOW_PUBLIC_RECOMPUTE === 'true') {
    return true;
  }

  return false;
}

async function loadUsers() {
  const snapshot = await db.collection('users').get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data()
  }));
}

async function saveMatches(matchDocs) {
  const batch = db.batch();
  const now = admin.firestore.FieldValue.serverTimestamp();

  for (const matchDoc of matchDocs) {
    const ref = db.collection('matches_current').doc(matchDoc.email);

    batch.set(
      ref,
      {
        ...matchDoc,
        released: false,
        emailSentAt: null,
        updatedAt: now
      },
      { merge: true }
    );
  }

  await batch.commit();
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== 'POST' && req.method !== 'GET') {
      return res.status(405).json({
        ok: false,
        error: 'Method not allowed'
      });
    }

    if (!isAuthorized(req)) {
      return res.status(401).json({
        ok: false,
        error:
          'Unauthorized. Send Authorization: Bearer ADMIN_SECRET, or set ALLOW_PUBLIC_RECOMPUTE=true.'
      });
    }

    const users = await loadUsers();
    const matchDocs = buildPairings(users);

    await saveMatches(matchDocs);

    return res.status(200).json({
      ok: true,
      users: users.length,
      matchDocuments: matchDocs.length
    });
  } catch (error) {
    console.error('Error recomputing matches:', error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};