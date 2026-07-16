// src/api/stats/stats.validator.ts
import { z } from 'zod';

export const GetStatsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10).optional(),
  days: z.coerce.number().int().min(1).max(365).default(30).optional(),
});

export const GetChartQuerySchema = z.object({
  type: z.enum(['events', 'comments', 'users', 'revenue']),
  period: z.enum(['day', 'week', 'month', 'year']).default('month'),
  days: z.coerce.number().int().min(1).max(365).default(30).optional(),
});