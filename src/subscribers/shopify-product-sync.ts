// src/subscribers/shopify-product-sync.ts
import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { IProductModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

export default async function shopifyProductSyncHandler({
  event,
  container,
}: SubscriberArgs<{
  shopifyProduct: any
  storeId?: string
}>) {
  console.log("📦 Shopify product sync event received:", {
    productId: event.data?.shopifyProduct?.id,
    title: event.data?.shopifyProduct?.title,
    timestamp: new Date().toISOString()
  })

  try {
    const productService: IProductModuleService = container.resolve(Modules.PRODUCT)
    
    const shopifyProduct = event.data.shopifyProduct
    
    if (!shopifyProduct) {
      console.error("No Shopify product data in event")
      return
    }

    // Check if product already exists
    const existingProducts = await productService.listProducts({
      q: shopifyProduct.id.toString() // Use 'q' for search if supported, or replace with correct property
    })

    if (existingProducts.length > 0) {
      // Update existing product
      console.log(`Updating existing product: ${existingProducts[0].id}`)
      
      await productService.updateProducts(existingProducts[0].id, {
        title: shopifyProduct.title,
        description: shopifyProduct.body_html,
        handle: shopifyProduct.handle,
        status: shopifyProduct.status === 'active' ? 'published' : 'draft',
        metadata: {
          shopify_id: shopifyProduct.id.toString(),
          shopify_updated_at: shopifyProduct.updated_at,
          vendor: shopifyProduct.vendor,
          product_type: shopifyProduct.product_type,
          tags: shopifyProduct.tags
        }
      })
    } else {
      // Create new product
      console.log(`Creating new product: ${shopifyProduct.title}`)
      
      const newProduct = await productService.createProducts({
        title: shopifyProduct.title,
        description: shopifyProduct.body_html,
        handle: shopifyProduct.handle,
        status: shopifyProduct.status === 'active' ? 'published' : 'draft',
        metadata: {
          shopify_id: shopifyProduct.id.toString(),
          shopify_created_at: shopifyProduct.created_at,
          shopify_updated_at: shopifyProduct.updated_at,
          vendor: shopifyProduct.vendor,
          product_type: shopifyProduct.product_type,
          tags: shopifyProduct.tags
        },
        options: shopifyProduct.options?.map((option: any) => ({
          title: option.name,
          values: option.values
        })) || [],
        variants: shopifyProduct.variants?.map((variant: any) => ({
          title: variant.title,
          sku: variant.sku,
          barcode: variant.barcode,
          hs_code: variant.hs_code,
          inventory_quantity: variant.inventory_quantity,
          allow_backorder: variant.inventory_policy === 'continue',
          manage_inventory: variant.inventory_management === 'shopify',
          weight: variant.weight,
          metadata: {
            shopify_variant_id: variant.id.toString(),
            shopify_product_id: shopifyProduct.id.toString()
          },
          prices: [{
            amount: parseFloat(variant.price) * 100, // Convert to cents
            currency_code: "USD" // Adjust based on your store currency
          }]
        })) || []
      })

      console.log(`✅ Product created: ${newProduct.id}`)
    }
    
  } catch (error) {
    console.error("Error syncing Shopify product:", error)
    throw error // Re-throw to trigger retry if configured
  }
}

export const config: SubscriberConfig = {
  event: "shopify.product.sync",
  context: {
    subscriberId: "shopify-product-sync-handler"
  }
}