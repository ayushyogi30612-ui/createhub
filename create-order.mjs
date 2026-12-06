
import Razorpay from "razorpay";
import admin from "firebase-admin";

function getFirebaseAdmin() {
  if (admin.apps.length) return admin.app();

  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT
  );

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    const token = event.headers.authorization?.replace(/^Bearer\s+/i, "");

    if (!token) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: "Login required" }),
      };
    }

    const app = getFirebaseAdmin();
    await app.auth().verifyIdToken(token);

    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      throw new Error("Payment configuration missing");
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: 100,
      currency: "INR",
      receipt: `createhub_${Date.now()}`,
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID,
      }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Unable to create payment order" }),
    };
  }
};
