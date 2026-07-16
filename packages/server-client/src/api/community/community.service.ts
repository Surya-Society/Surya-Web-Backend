// packages/server-client/src/api/community/community.service.ts
import { prisma } from '../../../lib/prisma.js';
import { CommunityStatus, CommunityRole } from '../../../../../generated/prisma/index.js';
import argon2 from 'argon2';
import emailValidationService from './email-validation.service.js';

export interface CreateCommunityMemberInput {
  name: string;
  email: string;
  password: string;
}

export interface GetCommunityMembersOptions {
  status?: CommunityStatus | 'all';
  limit?: number;
  offset?: number;
}

export interface CommunityMemberResponse {
  id: string;
  name: string;
  email: string;
  role: CommunityRole;
  status: CommunityStatus;
  avatar: string | null;
  joinedAt: Date;
  lastLogin: Date | null;
  isOnline: boolean;
  commentsCount: number;
  eventsAttended: number;
}

export class CommunityService {
  /**
   * Récupère les membres de la communauté
   */
  async getMembers(options: GetCommunityMembersOptions = {}) {
    const { status, limit = 20, offset = 0 } = options;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    const [members, total] = await Promise.all([
      prisma.communityMember.findMany({
        where,
        include: {
          comments: {
            select: { id: true },
          },
          events: {
            select: { id: true },
          },
        },
        orderBy: { joinedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.communityMember.count({ where }),
    ]);

    const formattedMembers: CommunityMemberResponse[] = members.map((member) => ({
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      status: member.status,
      avatar: member.avatar,
      joinedAt: member.joinedAt,
      lastLogin: member.lastLogin,
      isOnline: member.isOnline,
      commentsCount: member.comments.length,
      eventsAttended: member.events.length,
    }));

    return {
      data: formattedMembers,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un membre par son email
   */
  async getMemberByEmail(email: string) {
    return prisma.communityMember.findUnique({
      where: { email },
    });
  }

  /**
   * Récupère un membre par son ID
   */
  async getMemberById(id: string) {
    return prisma.communityMember.findUnique({
      where: { id },
    });
  }

  /**
   * Crée un nouveau membre de la communauté
   * ✅ Avec validation d'email SIMPLIFIÉE (format seulement)
   */
  async createMember(data: CreateCommunityMemberInput) {
    // ✅ 1. Valider l'email SIMPLEMENT (format uniquement)
    // Utiliser quickValidate pour éviter la vérification SMTP
    const isValidEmail = emailValidationService.quickValidate(data.email);
    
    if (!isValidEmail) {
      throw new Error('Email invalide');
    }

    // ✅ 2. Vérifier si l'email est déjà utilisé
    const existing = await this.getMemberByEmail(data.email);
    if (existing) {
      throw new Error('Cet email est déjà utilisé');
    }

    // ✅ 3. Hash du mot de passe
    const hashedPassword = await argon2.hash(data.password);

    // ✅ 4. Créer le membre
    return prisma.communityMember.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        status: CommunityStatus.ACTIVE,
        role: CommunityRole.MEMBER,
      },
    });
  }

  /**
   * Met à jour le statut en ligne d'un membre
   */
  async updateOnlineStatus(id: string, isOnline: boolean) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        isOnline,
        lastLogin: isOnline ? new Date() : undefined,
      },
    });
  }

  /**
   * Marque un membre comme en ligne (connexion)
   */
  async markOnline(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        isOnline: true,
        lastLogin: new Date(),
      },
    });
  }

  /**
   * Marque un membre comme hors ligne (déconnexion)
   */
  async markOffline(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        isOnline: false,
      },
    });
  }
}

export default new CommunityService();


// // packages/server-client/src/api/community/community.service.ts
// import { prisma } from '../../../lib/prisma.js';
// import { CommunityStatus, CommunityRole } from '../../../../../generated/prisma/index.js';
// import argon2 from 'argon2';
// import crypto from 'crypto';
// import emailValidationService from './email-validation.service.js';
// import { sendVerificationEmail } from '../../../lib/email.service';

// export interface CreateCommunityMemberInput {
//   name: string;
//   email: string;
//   password: string;
//   language?: 'fr' | 'en';
// }

// export interface GetCommunityMembersOptions {
//   status?: CommunityStatus | 'all';
//   limit?: number;
//   offset?: number;
// }

// export interface CommunityMemberResponse {
//   id: string;
//   name: string;
//   email: string;
//   role: CommunityRole;
//   status: CommunityStatus;
//   avatar: string | null;
//   joinedAt: Date;
//   lastLogin: Date | null;
//   isOnline: boolean;
//   commentsCount: number;
//   eventsAttended: number;
// }

// export class CommunityService {
//   async getMembers(options: GetCommunityMembersOptions = {}) {
//     const { status, limit = 20, offset = 0 } = options;

//     const where: any = {};

//     if (status && status !== 'all') {
//       where.status = status;
//     }

//     const [members, total] = await Promise.all([
//       prisma.communityMember.findMany({
//         where,
//         include: {
//           comments: { select: { id: true } },
//           events: { select: { id: true } },
//         },
//         orderBy: { joinedAt: 'desc' },
//         take: limit,
//         skip: offset,
//       }),
//       prisma.communityMember.count({ where }),
//     ]);

//     const formattedMembers: CommunityMemberResponse[] = members.map((member) => ({
//       id: member.id,
//       name: member.name,
//       email: member.email,
//       role: member.role,
//       status: member.status,
//       avatar: member.avatar,
//       joinedAt: member.joinedAt,
//       lastLogin: member.lastLogin,
//       isOnline: member.isOnline,
//       commentsCount: member.comments.length,
//       eventsAttended: member.events.length,
//     }));

//     return {
//       data: formattedMembers,
//       meta: {
//         total,
//         limit,
//         offset,
//         hasMore: offset + limit < total,
//       },
//     };
//   }

//   async getMemberByEmail(email: string) {
//     return prisma.communityMember.findUnique({
//       where: { email },
//     });
//   }

//   async getMemberById(id: string) {
//     return prisma.communityMember.findUnique({
//       where: { id },
//     });
//   }

//   /**
//    * ✅ Crée un membre avec double opt-in par email :
//    * le compte reste PENDING tant que le lien de confirmation
//    * n'a pas été cliqué. Aucune connexion automatique ici.
//    */
//   async createMember(data: CreateCommunityMemberInput) {
//     const isValidEmail = emailValidationService.quickValidate(data.email);
//     if (!isValidEmail) {
//       throw new Error('Email invalide');
//     }

//     const existing = await this.getMemberByEmail(data.email);
//     if (existing) {
//       throw new Error('Cet email est déjà utilisé');
//     }

//     const hashedPassword = await argon2.hash(data.password);

//     // ✅ Génération du token de vérification (valide 24h)
//     const verificationToken = crypto.randomBytes(32).toString('hex');
//     const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

//     const member = await prisma.communityMember.create({
//       data: {
//         name: data.name,
//         email: data.email,
//         password: hashedPassword,
//         status: CommunityStatus.PENDING, // ✅ inactif tant que non confirmé
//         role: CommunityRole.MEMBER,
//         emailVerificationToken: verificationToken,
//         emailVerificationExpiry: verificationExpiry,
//       },
//     });

//     // ✅ Envoi de l'email de confirmation
//     try {
//       await sendVerificationEmail({
//         to: member.email,
//         name: member.name,
//         token: verificationToken,
//         language: data.language || 'fr',
//       });
//     } catch (error) {
//       // Si l'email échoue, on supprime le compte créé pour éviter
//       // un utilisateur bloqué sans moyen de confirmer son adresse
//       await prisma.communityMember.delete({ where: { id: member.id } });
//       throw new Error('Impossible d\'envoyer l\'email de confirmation. Réessayez.');
//     }

//     return member;
//   }

//   /**
//    * ✅ Confirme l'email via le token reçu par lien
//    */
//   async verifyEmail(token: string) {
//     const member = await prisma.communityMember.findFirst({
//       where: {
//         emailVerificationToken: token,
//         emailVerificationExpiry: { gt: new Date() },
//       },
//     });

//     if (!member) {
//       throw new Error('Lien de confirmation invalide ou expiré');
//     }

//     return prisma.communityMember.update({
//       where: { id: member.id },
//       data: {
//         status: CommunityStatus.ACTIVE,
//         emailVerificationToken: null,
//         emailVerificationExpiry: null,
//       },
//     });
//   }

//   /**
//    * ✅ Renvoie un nouvel email de confirmation si besoin
//    */
//   async resendVerificationEmail(email: string, language: 'fr' | 'en' = 'fr') {
//     const member = await this.getMemberByEmail(email);

//     if (!member) {
//       throw new Error('Aucun compte trouvé avec cet email');
//     }

//     if (member.status !== CommunityStatus.PENDING) {
//       throw new Error('Ce compte est déjà vérifié');
//     }

//     const verificationToken = crypto.randomBytes(32).toString('hex');
//     const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

//     await prisma.communityMember.update({
//       where: { id: member.id },
//       data: {
//         emailVerificationToken: verificationToken,
//         emailVerificationExpiry: verificationExpiry,
//       },
//     });

//     await sendVerificationEmail({
//       to: member.email,
//       name: member.name,
//       token: verificationToken,
//       language,
//     });
//   }

//   async updateOnlineStatus(id: string, isOnline: boolean) {
//     return prisma.communityMember.update({
//       where: { id },
//       data: {
//         isOnline,
//         lastLogin: isOnline ? new Date() : undefined,
//       },
//     });
//   }

//   async markOnline(id: string) {
//     return prisma.communityMember.update({
//       where: { id },
//       data: {
//         isOnline: true,
//         lastLogin: new Date(),
//       },
//     });
//   }

//   async markOffline(id: string) {
//     return prisma.communityMember.update({
//       where: { id },
//       data: {
//         isOnline: false,
//       },
//     });
//   }
// }

// export default new CommunityService();