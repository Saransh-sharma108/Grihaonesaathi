import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

function messageError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  error.isOperational = true;
  return error;
}

export class MessageService {
  static getConversations(userId) {
    const rows = db.prepare(`
      SELECT c.*, 
             p.title as property_title, p.category,
             pl.city, pl.locality,
             u_renter.full_name as renter_name,
             u_landlord.full_name as landlord_name
      FROM conversations c
      JOIN properties p ON c.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_renter ON c.renter_id = u_renter.id
      JOIN users u_landlord ON c.landlord_id = u_landlord.id
      WHERE c.renter_id = ? OR c.landlord_id = ?
      ORDER BY c.updated_at DESC
    `).all(userId, userId);

    return rows.map((r) => {
      // Get last message
      const lastMsg = db.prepare(`
        SELECT content, created_at, sender_id, is_read
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at DESC
        LIMIT 1
      `).get(r.id);

      // Count unread
      const unreadCount = db.prepare(`
        SELECT COUNT(*) as count
        FROM messages
        WHERE conversation_id = ? AND sender_id != ? AND is_read = 0
      `).get(r.id, userId).count;

      return {
        id: r.id,
        propertyId: r.property_id,
        propertyTitle: r.property_title,
        propertyLocation: `${r.locality}, ${r.city}`,
        renterId: r.renter_id,
        renterName: r.renter_name,
        landlordId: r.landlord_id,
        landlordName: r.landlord_name,
        lastMessage: lastMsg ? lastMsg.content : null,
        lastMessageTime: lastMsg ? lastMsg.created_at : r.created_at,
        unreadCount,
      };
    });
  }

  static getMessages(conversationId, userId) {
    const conv = db.prepare('SELECT renter_id, landlord_id FROM conversations WHERE id = ?').get(conversationId);
    if (!conv) {
      const error = new Error('Conversation not found.');
      error.statusCode = 404;
      throw error;
    }

    if (conv.renter_id !== userId && conv.landlord_id !== userId) {
      const error = new Error('Unauthorized to view this conversation.');
      error.statusCode = 403;
      throw error;
    }

    // Mark unread messages as read
    db.prepare('UPDATE messages SET is_read = 1, read_at = ? WHERE conversation_id = ? AND sender_id != ? AND is_read = 0').run(
      new Date().toISOString(),
      conversationId,
      userId
    );

    const msgs = db.prepare(`
      SELECT m.*, u.full_name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = ?
      ORDER BY m.created_at ASC
    `).all(conversationId);

    return msgs.map(m => ({
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      senderName: m.sender_name,
      content: m.content,
      isRead: !!m.is_read,
      readAt: m.read_at,
      createdAt: m.created_at,
    }));
  }

  static sendMessage(conversationId, senderId, content) {
    if (typeof content !== 'string' || !content.trim()) {
      throw messageError('Message content cannot be empty.', 400, 'EMPTY_MESSAGE');
    }
    if (content.trim().length > 2000) {
      throw messageError('Messages cannot exceed 2,000 characters.', 400, 'MESSAGE_TOO_LONG');
    }

    const conv = db.prepare('SELECT renter_id, landlord_id FROM conversations WHERE id = ?').get(conversationId);
    if (!conv) {
      throw messageError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
    }

    if (conv.renter_id !== senderId && conv.landlord_id !== senderId) {
      throw messageError('You are not authorized to send messages in this conversation.', 403, 'FORBIDDEN');
    }

    const msgId = uuidv4();
    const now = new Date().toISOString();
    const cleanContent = content.trim();
    const recipientId = conv.renter_id === senderId ? conv.landlord_id : conv.renter_id;
    const sender = db.prepare('SELECT full_name FROM users WHERE id = ?').get(senderId);

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO messages (id, conversation_id, sender_id, content, is_read, created_at)
        VALUES (?, ?, ?, ?, 0, ?)
      `).run(msgId, conversationId, senderId, cleanContent, now);

      db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(now, conversationId);
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'New message', ?, 'MESSAGE', '/messages', 0, ?)
      `).run(
        uuidv4(),
        recipientId,
        `${sender?.full_name || 'A user'} sent you a message.`,
        now
      );
    });

    tx();

    return {
      id: msgId,
      conversationId,
      senderId,
      senderName: sender ? sender.full_name : '',
      content: cleanContent,
      isRead: false,
      createdAt: now,
    };
  }
}

export default MessageService;

