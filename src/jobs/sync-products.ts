// src/jobs/sync-products-job.ts
import { MedusaContainer } from "@medusajs/framework/types"

export default async function syncProductsJob(container: MedusaContainer) {
  const logger = container.resolve("logger")
  
  try {
    logger.info("Starting scheduled product sync job")
    
    // Your sync logic here
    // For example, fetch products from Shopify and sync to Medusa
    const shopifyStore = process.env.SHOPIFY_STORE_URL
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN
    
    const response = await fetch(
      `https://${shopifyStore}/admin/api/2024-10/products.json`,
      {
        headers: {
          "X-Shopify-Access-Token": accessToken ?? "",
        },
      }
    )
    logger.info(`Response: ${response.status} ${response.statusText}`)

    
    const { products } = await response.json()
    
    logger.info(`Fetched products from Shopify`)
    logger.info(`Fetched ${products} products from Shopify`)
    
    // Process each product
    for (const product of products) {
      // You can emit events here or directly use the workflow
      const eventBus = container.resolve("eventBusService") as {
        emit: (event: string, data: any) => Promise<void>
      }
       await eventBus.emit(
         "shopify.product.sync",
         {
           shopifyProduct: product,  // Pass the whole product object
           storeId: product.id  // Optional store identifier if you have multiple stores
         }
       )
    }
    
    logger.info("Product sync job completed successfully")
  } catch (error) {
    logger.error("Error in product sync job:", error)
    throw error
  }
}

export const config = {
  name: "sync-products-job",
  schedule: "0 * * * *", // Every hour
}