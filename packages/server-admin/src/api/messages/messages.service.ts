// packages/server-admin/src/api/messages/messages.service.ts
import { prisma } from '../../lib/prisma.js';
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
  status?: MessageStatus;
  reply?: string;
}

export interface GetMessagesOptions {
  status?: MessageStatus | 'all';
  search?: string;
  limit?: number;
  offset?: number;
}

export class MessagesService {
  /**
   * Crée un nouveau message de contact (public)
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
   * Récupère tous les messages (admin)
   */
  async getAllMessages(options: GetMessagesOptions = {}) {
    const { status, search, limit = 50, offset = 0 } = options;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { subject: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.contactMessage.count({ where }),
    ]);

    return {
      data: messages,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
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
   * Met à jour un message (admin)
   */
  async updateMessage(id: string, data: UpdateMessageInput) {
    const updateData: any = { updatedAt: new Date() };

    if (data.status !== undefined) {
      updateData.status = data.status;
    }

    if (data.reply !== undefined) {
      updateData.reply = data.reply;
      if (data.reply) {
        updateData.status = MessageStatus.REPLIED;
        updateData.repliedAt = new Date();
      }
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
      data: {
        status: MessageStatus.READ,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Archive un message
   */
  async archiveMessage(id: string) {
    return prisma.contactMessage.update({
      where: { id },
      data: {
        status: MessageStatus.ARCHIVED,
        updatedAt: new Date(),
      },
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
  async getStats() {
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