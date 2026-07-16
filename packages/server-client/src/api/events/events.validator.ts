import { z } from 'zod';

export const GetEventsQuerySchema = z.object({
  status: z.enum(['upcoming', 'ongoing', 'past']).optional(),
  category: z.enum(['conference', 'webinar', 'workshop', 'community', 'launch']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});