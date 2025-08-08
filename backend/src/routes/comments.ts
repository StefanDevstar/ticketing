// backend/src/routes/comments.ts

import express, { Response } from 'express';
import { Comment } from '../models/Comment';
import { authenticate } from '../middleware/auth';
import { Ticket } from '../models/Ticket';

interface AuthRequest extends express.Request {
  userId?: string;
}

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /comments/{ticketId}:
 *   post:
 *     summary: Add a new comment to a ticket
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ticketId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the ticket to comment on
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateComment'
 *     responses:
 *       201:
 *         description: Comment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       404:
 *         description: Ticket not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/:ticketId', async (req: AuthRequest, res: Response) => {
  const { ticketId } = req.params;
  const { text } = req.body;
  console.log('User ID from token in comments POST:', req.userId);

  if (!text || text.trim() === '') {
    return res.status(400).json({ message: 'Comment text cannot be empty' });
  }


  try {
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const comment = await Comment.create({
      text,
      ticket: ticketId,
      createdBy: req.userId,
    });
    // Populate the createdBy field before sending the response
    const populatedComment = await comment.populate('createdBy', 'username');
    res.status(201).json(populatedComment);
  } catch (error) {
    console.error('Error adding comment:', error); // Add this line
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /comments/{ticketId}:
 *   get:
 *     summary: Get all comments for a specific ticket
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ticketId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the ticket to comment on
 *     responses:
 *       200:
 *         description: List of comments for the ticket, sorted chronologically
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/:ticketId', async (req: AuthRequest, res: Response) => {
  const { ticketId } = req.params;

  try {
    const comments = await Comment.find({ ticket: ticketId })
      .populate('createdBy', 'username')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /comments/{id}:
 *   delete:
 *     summary: Delete a comment (only by its creator)
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Comment deleted
 *       404:
 *         description: Comment not found
 *       403:
 *         description: Forbidden - user is not the creator of the comment
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const comment = await Comment.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.userId,
    });
    if (!comment) {
      return res
        .status(404)
        .json({ message: 'Comment not found or you are not the creator' });
    }
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
