
const Razorpay = require("razorpay");
const { db, getUid, json } = require("./_lib");

const PLAN_ID = "plan_U8g9OLvARphXX8";
const TRIAL_DAYS = 3;

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  try {
    const uid = await getUid(event);

    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // 3 din baad pehli debit
    const startAt = Math.floor(Date.now() / 1000) + TRIAL_DAYS * 24 * 60 * 60 + 300;

    const sub = await rzp.subscriptions.create({
      plan_id: PLAN_ID,
      total_count: 24, // 24 x 15 din = ~12 mahine
      customer_notify: 1,
      start_at: startAt,
      notes: { uid },
    });

    await db.doc(`users/${uid}`).set(
      {
        subscription: {
          id: sub.id,
          status: "created",
          firstDebitAt: startAt,
        },
      },
      { merge: true }
    );

    return json(200, {
      subscriptionId: sub.id,
      keyId: process.env.RAZORPAY_KEY_ID,
      firstDebitAt: startAt,
    });
  } catch (e) {
    console.error(e);
    return json(500, { error: e.message || "Failed" });
  }
};
