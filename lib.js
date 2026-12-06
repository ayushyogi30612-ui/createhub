const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(
      JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    ),
  });
}

const db = admin.firestore();

// Frontend se aaya Firebase ID token verify karke uid return karta hai
async function getUid(event) {
  const h = event.headers.authorization || event.headers.Authorization || "";
  const token = h.replace("Bearer ", "");
  if (!token) throw new Error("No token");
  const decoded = await admin.auth().verifyIdToken(token);
  return decoded.uid;
}

const json = (code, body) => ({
  statusCode: code,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

module.exports = { db, getUid, json };
