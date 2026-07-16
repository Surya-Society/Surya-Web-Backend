// src/api/stats/stats.controller.ts
import { Request, Response, NextFunction } from 'express';
import statsService from './stats.service.js';
import { GetStatsQuerySchema } from './stats.validator.js';
import { ZodError } from 'zod';

// ─── HELPERS ────────────────────────────────────────────────────────────

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statsService.getDashboardStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getRecentActivity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetStatsQuerySchema.parse(req.query);
    const activities = await statsService.getRecentActivity(query.limit);
    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const getEventsStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statsService.getEventsStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getTeamStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statsService.getTeamStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserRoleStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statsService.getUserRoleStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuickStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statsService.getQuickStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};