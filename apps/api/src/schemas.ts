import { z } from "zod";
import { projectCategories } from "@portfolio/content";

const categorySchema = z.enum(projectCategories);
export const slugSchema = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const catalogueQuery = z.strictObject({
  category: categorySchema.optional(),
});
export const emptyQuery = z.strictObject({});

export const projectSchema = z.strictObject({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  category: categorySchema,
  technologies: z.array(z.string().min(1)).min(1),
});
