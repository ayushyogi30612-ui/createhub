const Razorpay = require("razorpay");
const { db, getUid, json } = require("./_lib");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  try {
    const uid = await getUid(event);
    const snap = await db.doc(`users/${uid}`).get();
    const subId = snap.data()?.subscription?.id;
    if (!subId) return json(404, { error: "No subscription" });

    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // 1 = current billing cycle ke end par cancel, 0 = turant cancel
    await rzp.subscriptions.cancel(subId, 1);

    await db.doc(`users/${uid}`).set(
      { subscription: { status: "cancel_scheduled" } },
      { merge: true }
    );
    return json(200, { ok: true });
  } catch (e) {
    console.error(e);
    return json(500, { error: e.message });
  }
};
