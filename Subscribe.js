// index.html me ye script pehle add karo:
// <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
//
// Aur ye file module ki tarah load karo (apna firebase auth import adjust karo):
// import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

async function authHeaders() {
  const user = getAuth().currentUser;
  if (!user) throw new Error("Pehle login karein");
  const token = await user.getIdToken();
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export async function startSubscription() {
  const headers = await authHeaders();

  const res = await fetch("/.netlify/functions/create-subscription", {
    method: "POST",
    headers,
  });
  const data = await res.json();
  if (!res.ok) return alert(data.error || "Kuch galat hua");

  const firstDebit = new Date(data.firstDebitAt * 1000).toLocaleDateString("en-IN");

  // Consent: mandate se pehle clear terms dikhao
  const agreed = confirm(
    `3 din ka free trial.\nPehli debit: ${firstDebit}\nUske baad ₹499 har 15 din.\n` +
      `Aap kabhi bhi cancel kar sakte hain.\n\nKya aap AutoPay ke liye sahmat hain?`
  );
  if (!agreed) return;

  const rzp = new Razorpay({
    key: data.keyId,
    subscription_id: data.subscriptionId,
    name: "CreateHub",
    description: "CreateHub Premium",
    handler: async (response) => {
      const v = await fetch("/.netlify/functions/verify-payment", {
        method: "POST",
        headers: await authHeaders(),
        body: JSON.stringify(response),
      });
      if (v.ok) {
        alert("Subscription shuru ho gaya! Access thodi der me active hoga.");
        location.reload();
      } else {
        alert("Verification fail hui, support se sampark karein.");
      }
    },
  });
  rzp.open();
}

export async function cancelSubscription() {
  if (!confirm("Kya aap subscription cancel karna chahte hain?")) return;
  const res = await fetch("/.netlify/functions/cancel-subscription", {
    method: "POST",
    headers: await authHeaders(),
  });
  alert(res.ok ? "Cancel ho gaya (current cycle ke end par)." : "Cancel fail hua.");
}

// Button se jodo:
// document.getElementById("continueBtn").onclick = startSubscription;
