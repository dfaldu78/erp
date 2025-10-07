// src/subscribers/test-shopify-events.ts
import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

export default async function testShopifyEventHandler({
  event,
}: SubscriberArgs<any>) {
  console.log("🔔 TEST: Shopify Event Received!", {
    eventName: event.name,
    dataKeys: Object.keys(event.data || {}),
    timestamp: new Date().toISOString()
  })
  console.log("Event data:", JSON.stringify(event.data, null, 2))
}

export const config: SubscriberConfig = {
  event: "shopify.product.sync",
}