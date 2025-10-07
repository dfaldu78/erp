import ErpModuleService from "./service"
import { Module } from "@medusajs/framework/utils"
import ShopifyProductSyncSubscriber from "../../subscribers/shopify-product-sync"

export const ERP_MODULE = "erp"
export default Module(ERP_MODULE, {
  service: ErpModuleService
})


