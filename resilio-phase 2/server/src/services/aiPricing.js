export async function getAIPricing(payload) {
  const response = await fetch(`${process.env.AI_SERVICE_URL}/premium/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("AI service unavailable");
  }

  return response.json();
}
