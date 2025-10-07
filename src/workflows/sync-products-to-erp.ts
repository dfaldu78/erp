import { 
  createStep, 
  createWorkflow, 
  StepResponse, 
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { Modules } from "@medusajs/framework/utils"

// Define the input type for creating a product
type CreateProductWorkflowInput = {
  title: string
  options?: Array<{ title: string; values: string[] }>
  variants?: Array<any>
}

// Step to create a product
const createProductStep = createStep(
  "create-product",
  async (input: CreateProductWorkflowInput, { container }) => {
    const productService = container.resolve(Modules.PRODUCT)
    const product = await productService.createProducts({
      title: input.title,
      options: input.options,
      variants: input.variants,
    })
    return new StepResponse(product, product.id)
  },
  async (productId, { container }) => {
    if (!productId) return
    const productService = container.resolve(Modules.PRODUCT)
    await productService.deleteProducts([productId])
  }
)

// Workflow to create a product
export const createProductWorkflow = createWorkflow(
  "create-product",
  (input: CreateProductWorkflowInput) => {
    const product = createProductStep(input)
    return new WorkflowResponse({ product })
  }
)