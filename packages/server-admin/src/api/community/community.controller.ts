// src/api/community/community.controller.ts
import { Request, Response, NextFunction } from 'express';
import communityService from './community.service.js';
import {
  GetCommunityMembersSchema,
  UpdateCommunityMemberSchema,
  CreateCommunityMemberSchema,
} from './community.validator.js';
import { ZodError, ZodIssue } from 'zod';

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Récupère tous les membres de la communauté
 */
export const getMembers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetCommunityMembersSchema.parse(req.query);
    const result = await communityService.getMembers({
      status: query.status,
      role: query.role,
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

/**
 * Récupère un membre par son ID
 */
export const getMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const member = await communityService.getMemberById(memberId);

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

/**
 * Crée un nouveau membre (admin)
 */
export const createMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateCommunityMemberSchema.parse(req.body);
    const member = await communityService.createMember(validatedData);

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

/**
 * Bloque un membre
 */
export const blockMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const member = await communityService.blockMember(memberId);

    res.json({
      success: true,
      message: 'Membre bloqué avec succès',
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Active un membre
 */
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

    const member = await communityService.activateMember(memberId);

    res.json({
      success: true,
      message: 'Membre activé avec succès',
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Met un membre en attente
 */
export const pendingMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const memberId = extractId(id);

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID invalide',
      });
    }

    const member = await communityService.pendingMember(memberId);

    res.json({
      success: true,
      message: 'Membre mis en attente',
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprime un membre
 */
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

    await communityService.deleteMember(memberId);

    res.json({
      success: true,
      message: 'Membre supprimé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les statistiques
 */
export const getStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await communityService.getStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};