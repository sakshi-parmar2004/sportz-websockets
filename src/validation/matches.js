import { z } from 'zod';

export const MATCH_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  FINISHED: 'finished',
};

const positiveIntegerSchema = z.coerce.number().int().positive();
const nonNegativeIntegerSchema = z.coerce.number().int().nonnegative();
const isoDateStringSchema = z.string().trim().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return false;
  }

  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}, {
  message: 'Must be a valid ISO date string',
});

export const listMatchesQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const matchIdParamSchema = z.object({
  id: positiveIntegerSchema,
});

export const createMatchSchema = z.object({
  sport: z.string().trim().min(1, 'Sport is required'),
  homeTeam: z.string().trim().min(1, 'Home team is required'),
  awayTeam: z.string().trim().min(1, 'Away team is required'),
  startTime: isoDateStringSchema,
  endTime: isoDateStringSchema,
  homeScore: nonNegativeIntegerSchema.optional(),
  awayScore: nonNegativeIntegerSchema.optional(),
}).superRefine((data, ctx) => {
  const startTime = new Date(data.startTime);
  const endTime = new Date(data.endTime);

  if (endTime.getTime() <= startTime.getTime()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'endTime must be after startTime',
      path: ['endTime'],
    });
  }
});

export const updateScoreSchema = z.object({
  homeScore: nonNegativeIntegerSchema,
  awayScore: nonNegativeIntegerSchema,
});
