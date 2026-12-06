import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import db from '../db/database.js';
import MessageService from '../services/messageService.js';
import logger from '../utils/logger.js';

export function setupSocketIO(io) {
  // 1. Handshake Authentication Middleware
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers?.cookie || '';
      const accessCookie = cookieHeader.split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith('access_token='));
      const cookieToken = accessCookie ? decodeURIComponent(accessCookie.slice('access_token='.length)) : null;
      const token = socket.handshake.auth?.token
        || socket.handshake.headers?.authorization?.replace('Bearer ', '')
        || cookieToken;
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, config.jwt.secret);
      if (!decoded.sid) {
        return next(new Error('Session is invalid'));
      }
      const session = db.prepare(`
        SELECT id FROM auth_sessions
        WHERE id = ? AND user_id = ? AND revoked_at IS NULL AND expires_at > ?
      `).get(decoded.sid, decoded.id, new Date().toISOString());
      const user = db.prepare(`
        SELECT id, email, full_name, active_role, is_active, is_suspended
        FROM users WHERE id = ?
      `).get(decoded.id);

      if (!session || !user || !user.is_active || user.is_suspended) {
        return next(new Error('User not found'));
      }

      delete user.is_active;
      delete user.is_suspended;
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid socket authentication token'));
    }
  });

  // 2. Connection Handler
  io.on('connection', (socket) => {
    const userId = socket.user.id;
    logger.info(`User connected to Socket.IO: ${userId}`);

    // Join personal user notification room
    socket.join(`user:${userId}`);

    // Join specific conversation room with strict authorization check
    socket.on('join_conversation', ({ conversationId }) => {
      const conv = db.prepare('SELECT renter_id, landlord_id FROM conversations WHERE id = ?').get(conversationId);
      if (conv && (conv.renter_id === userId || conv.landlord_id === userId)) {
        socket.join(`conversation:${conversationId}`);
        logger.info(`User ${userId} joined room conversation:${conversationId}`);
      } else {
        socket.emit('error', { message: 'Unauthorized room access' });
      }
    });

    // Send Message Event
    socket.on('send_message', async ({ conversationId, content }) => {
      try {
        if (!content || !content.trim()) return;

        // Persist message to database first
        const savedMessage = MessageService.sendMessage(conversationId, userId, content);

        // Broadcast to everyone in conversation room
        io.to(`conversation:${conversationId}`).emit('new_message', savedMessage);

        // Find recipient to trigger push notification
        const conv = db.prepare('SELECT renter_id, landlord_id FROM conversations WHERE id = ?').get(conversationId);
        const recipientId = conv.renter_id === userId ? conv.landlord_id : conv.renter_id;
        io.to(`user:${recipientId}`).emit('notification', {
          title: 'New Message',
          message: `${socket.user.full_name}: ${content.slice(0, 50)}...`,
          conversationId,
        });
      } catch (err) {
        socket.emit('error', { message: err.message || 'Failed to send message' });
      }
    });

    // Typing Indicators
    socket.on('typing_start', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        userId,
        userName: socket.user.full_name,
        isTyping: true,
      });
    });

    socket.on('typing_stop', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        userId,
        isTyping: false,
      });
    });

    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${userId}`);
    });
  });
}

export default setupSocketIO;

