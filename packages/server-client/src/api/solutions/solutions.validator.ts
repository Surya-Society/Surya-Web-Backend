// packages/server-client/src/api/solutions/solutions.validator.ts
import { z } from 'zod';

export const GetSolutionsQuerySchema = z.object({
  type: z.enum(['desktop', 'mobile', 'web', 'api']).optional(),
  status: z.enum(['available', 'coming_soon', 'beta']).optional(),
  featured: z.coerce.boolean().optional(),
});