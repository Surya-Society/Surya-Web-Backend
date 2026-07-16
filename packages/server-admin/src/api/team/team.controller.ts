// src/api/team/team.controller.ts
import { Request, Response, NextFunction } from 'express';
import teamService from './team.service.js';
import {
  CreateTeamMemberSchema,
  UpdateTeamMemberSchema,
  GetTeamMembersQuerySchema,
  ReorderTeamMembersSchema,
  BulkActionSchema,
} from './team.validator.js';
import { ZodError, ZodIssue } from 'zod';

// ─── HELPERS ────────────────────────────────────────────────────────────

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getAllMembers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetTeamMembersQuerySchema.parse(req.query);
    const result = await teamService.getAllMembers({
      status: query.status,
      search: query.search,
      limit: query.limit,
      offset: query.offset,
    });

    res.json({
      success: true,
      data: result.data,
      meta: result.meta,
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

export const getActiveMembers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const members = await teamService.getActiveMembers();
    res.json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

export const getMemberById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const member = await teamService.getMemberById(memberId);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Membre non trouvé',
      });
    }

    res.json({
      success: true,
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

export const createMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateTeamMemberSchema.parse(req.body);
    
    // Nettoyer les données pour éviter null dans social
    const cleanedData = {
      name: validatedData.name,
      role: validatedData.role,
      bio: validatedData.bio,
      image: validatedData.image,
      status: validatedData.status,
      order: validatedData.order,
      social: validatedData.social ? {
        linkedin: validatedData.social.linkedin || undefined,
        github: validatedData.social.github || undefined,
        twitter: validatedData.social.twitter || undefined,
      } : undefined,
    };
    
    const member = await teamService.createMember(cleanedData);

    res.status(201).json({
      success: true,
      message: 'Membre créé avec succès',
      data: member,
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

export const updateMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const validatedData = UpdateTeamMemberSchema.parse(req.body);
    
    // Nettoyer les données pour éviter null dans social
    const cleanedData: any = {};
    if (validatedData.name !== undefined) cleanedData.name = validatedData.name;
    if (validatedData.role !== undefined) cleanedData.role = validatedData.role;
    if (validatedData.bio !== undefined) cleanedData.bio = validatedData.bio;
    if (validatedData.image !== undefined) cleanedData.image = validatedData.image;
    if (validatedData.status !== undefined) cleanedData.status = validatedData.status;
    if (validatedData.order !== undefined) cleanedData.order = validatedData.order;
    if (validatedData.social !== undefined) {
      cleanedData.social = {
        linkedin: validatedData.social.linkedin || undefined,
        github: validatedData.social.github || undefined,
        twitter: validatedData.social.twitter || undefined,
      };
    }
    
    const member = await teamService.updateMember(memberId, cleanedData);

    res.json({
      success: true,
      message: 'Membre mis à jour',
      data: member,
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

export const deleteMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    await teamService.deleteMember(memberId);

    res.json({
      success: true,
      message: 'Membre supprimé',
    });
  } catch (error) {
    next(error);
  }
};

export const activateMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const member = await teamService.activateMember(memberId);

    res.json({
      success: true,
      message: 'Membre activé',
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

export const deactivateMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const member = await teamService.deactivateMember(memberId);

    res.json({
      success: true,
      message: 'Membre désactivé',
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

export const reorderMembers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = ReorderTeamMembersSchema.parse(req.body);
    await teamService.reorderMembers(validatedData.ids);

    res.json({
      success: true,
      message: 'Ordre mis à jour',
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

export const bulkAction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = BulkActionSchema.parse(req.body);
    const { ids, action } = validatedData;

    if (action === 'delete') {
      await teamService.deleteManyMembers(ids);
      res.json({
        success: true,
        message: `${ids.length} membre(s) supprimé(s)`,
      });
    } else if (action === 'activate') {
      for (const id of ids) {
        await teamService.activateMember(id);
      }
      res.json({
        success: true,
        message: `${ids.length} membre(s) activé(s)`,
      });
    } else if (action === 'deactivate') {
      for (const id of ids) {
        await teamService.deactivateMember(id);
      }
      res.json({
        success: true,
        message: `${ids.length} membre(s) désactivé(s)`,
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Action invalide',
      });
    }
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

export const getTeamStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await teamService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};