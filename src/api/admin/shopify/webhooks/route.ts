// src/api/admin/shopify/webhooks/route.ts
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

export async function POST(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const shopifyStore = process.env.SHOPIFY_STORE_URL
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN
  const webhookUrl = `${process.env.BACKEND_URL}/webhooks/shopify`

  const topics = [
    "products/create",
    "products/update",
    "products/delete",
  ]

  const results: { topic: string; data: any }[] = []

  try {
    for (const topic of topics) {
      const response = await fetch(
        `https://${shopifyStore}/admin/api/2024-10/webhooks.json`,
        {
          method: "POST",
          headers: new Headers({
            "Content-Type": "application/json",
            "X-Shopify-Access-Token": accessToken ?? "",
          }),
          body: JSON.stringify({
            webhook: {
              topic,
              address: webhookUrl,
              format: "json",
            },
          }),
        }
      )

      const data = await response.json()
      
      // Extract the webhook secret from the response
      if (data.webhook) {
        console.log(`\n=== SAVE THIS WEBHOOK SECRET ===`)
        console.log(`Topic: ${topic}`)
        console.log(`Secret: ${data.webhook.api_version}`) // This contains version info
        console.log(`Webhook ID: ${data.webhook.id}`)
        console.log(`================================\n`)
      }
      
      results.push({ topic, data })
    }

    res.json({ 
      success: true, 
      webhooks: results,
      webhook_url: webhookUrl,
      message: "Check server logs for webhook secrets"
    })
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    })
  }
}