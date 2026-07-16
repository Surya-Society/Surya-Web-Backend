import { Request, Response, NextFunction } from 'express';
import teamService from './team.service.js';

/**
 * Récupère tous les membres actifs de l'équipe
 */
export const getTeamMembers = async (req: Request, res: Response, next: NextFunction) => {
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

/**
 * Récupère un membre par son ID
 */
export const getTeamMemberById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    // S'assurer que l'ID est une chaîne
    const memberId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : '';
    
    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: 'ID de membre invalide',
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

/**
 * Récupère les fondateurs de l'équipe
 */
export const getFounders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const members = await teamService.getFounders();

    res.json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les membres par rôle
 */
export const getMembersByRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role } = req.params;
    
    // S'assurer que le rôle est une chaîne
    const roleStr = typeof role === 'string' ? role : Array.isArray(role) ? role[0] : '';
    
    if (!roleStr) {
      return res.status(400).json({
        success: false,
        message: 'Le rôle est requis',
      });
    }

    const members = await teamService.getMembersByRole(roleStr);

    res.json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};