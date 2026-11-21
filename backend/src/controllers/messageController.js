import MessageService from '../services/messageService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export class MessageController {
  static getConversations(req, res, next) {
    try {
      const conversations = MessageService.getConversations(req.user.id);
      return successResponse(res, conversations);
    } catch (err) {
      next(err);
    }
  }

  static getMessages(req, res, next) {
    try {
      const messages = MessageService.getMessages(req.params.conversationId, req.user.id);
      return successResponse(res, messages);
    } catch (err) {
      next(err);
    }
  }

  static sendMessage(req, res, next) {
    try {
      const { content } = req.body;
      if (!content || !content.trim()) {
        return errorResponse(res, 'Message content cannot be empty.', 'EMPTY_MESSAGE', 400);
      }
      const message = MessageService.sendMessage(req.params.conversationId, req.user.id, content);
      return successResponse(res, message, 201);
    } catch (err) {
      next(err);
    }
  }
}

export default MessageController;

