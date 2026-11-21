import { Router } from 'express';
import MessageController from '../controllers/messageController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/conversations', MessageController.getConversations);
router.get('/conversations/:conversationId', MessageController.getMessages);
router.post('/conversations/:conversationId', MessageController.sendMessage);

export default router;

