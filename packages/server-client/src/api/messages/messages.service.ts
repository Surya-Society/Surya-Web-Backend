// packages/server-client/src/api/messages/messages.service.ts
import { prisma } from '../../../lib/prisma.js';
import { MessageStatus } from '../../../../../generated/prisma/index.js';

export interface CreateMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
  institution?: string;
}

export interface UpdateMessageInput {
  reply?: string;
  status?: 'PENDING' | 'READ' | 'REPLIED' | 'ARCHIVED';
}

export class MessagesService {
  /**
   * Récupère les messages par email (pour l'historique utilisateur)
   */
  async getMessagesByEmail(email?: string) {
    const where: any = {};
    if (email) {
      where.email = email;
    }
    
    return prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Récupère un message par son ID
   */
  async getMessageById(id: string) {
    return prisma.contactMessage.findUnique({
      where: { id },
    });
  }

  /**
   * Crée un nouveau message
   */
  async createMessage(data: CreateMessageInput) {
    return prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        phone: data.phone,
        institution: data.institution,
        status: MessageStatus.PENDING,
      },
    });
  }

  /**
   * Met à jour un message
   */
  async updateMessage(id: string, data: UpdateMessageInput) {
    const updateData: any = {};
    
    if (data.reply !== undefined) {
      updateData.reply = data.reply;
      updateData.repliedAt = new Date();
    }
    
    if (data.status !== undefined) {
      updateData.status = data.status;
    }
    
    return prisma.contactMessage.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Marque un message comme lu
   */
  async markAsRead(id: string) {
    return prisma.contactMessage.update({
      where: { id },
      data: { status: MessageStatus.READ },
    });
  }

  /**
   * Archive un message
   */
  async archiveMessage(id: string) {
    return prisma.contactMessage.update({
      where: { id },
      data: { status: MessageStatus.ARCHIVED },
    });
  }

  /**
   * Supprime un message
   */
  async deleteMessage(id: string) {
    return prisma.contactMessage.delete({
      where: { id },
    });
  }

  /**
   * Récupère les statistiques des messages
   */
  async getMessageStats() {
    const [total, pending, read, replied, archived] = await Promise.all([
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: MessageStatus.PENDING } }),
      prisma.contactMessage.count({ where: { status: MessageStatus.READ } }),
      prisma.contactMessage.count({ where: { status: MessageStatus.REPLIED } }),
      prisma.contactMessage.count({ where: { status: MessageStatus.ARCHIVED } }),
    ]);

    return {
      total,
      pending,
      read,
      replied,
      archived,
    };
  }
}

export default new MessagesService();