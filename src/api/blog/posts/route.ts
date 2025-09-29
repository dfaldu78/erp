import type { 
  MedusaRequest, 
  MedusaResponse,
} from "@medusajs/framework/http"
import { 
  createPostWorkflow,
} from "../../../workflows/create-post"


export async function POST(
  req: MedusaRequest, 
  res: MedusaResponse
) {
  // Extract the dynamic title from the request body
  const { title } : any = req.body;

  // Ensure that a title was provided
  if (!title) {
    return res.status(400).json({ error: "Title is required." });
  }

  // Run the createPostWorkflow with the dynamic title
  const { result: post } = await createPostWorkflow(req.scope)
    .run({
      input: {
        title, // Dynamically set title
      },
    });

  // Return the created post
  res.json({
    post,
  });
}