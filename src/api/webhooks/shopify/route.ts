// src/api/webhooks/shopify/route.ts
import { logger } from "@medusajs/framework";
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { IEventBusModuleService } from "@medusajs/types"
import { Modules } from "@medusajs/utils"

export async function POST(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const eventBus: IEventBusModuleService = req.scope.resolve(
    Modules.EVENT_BUS
  )

  const topic = req.headers["x-shopify-topic"] as string
  const payload = req.body

  console.log(`Received webhook: ${topic}`)

  // TODO: Enable verification after getting the secret
  const hmac = req.headers["x-shopify-hmac-sha256"] as string
  if (!verifyShopifyWebhook(req.rawBody, hmac, process.env.SHOPIFY_WEBHOOK_SECRET)) {
    res.status(401).json({ message: "Unauthorized" })
    return
  }

  // await eventBus.emit({
  //   type: "shopify.product.sync",
  //   data: {
  //     topic,
  //     payload,
  //     shopifyId: payload.id
  //   }
  // })

  res.status(200).json({ received: true })
}

function verifyShopifyWebhook(rawBody: any, hmac: string, SHOPIFY_WEBHOOK_SECRET: string | undefined): boolean {
  // TODO: Implement actual verification logic
  logger.info(`Verifying Shopify webhook: ${hmac}`);
  logger.info(`Raw body: ${rawBody}`);
  logger.info(`SHOPIFY_WEBHOOK_SECRET: ${SHOPIFY_WEBHOOK_SECRET}`);

  // For now, return false to indicate failed verification
  return false;
}
