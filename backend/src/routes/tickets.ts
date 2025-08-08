import express, { Response, NextFunction } from 'express';
import { Ticket } from '../models/Ticket';
import { authenticate } from '../middleware/auth';
import mongoose from 'mongoose';

interface AuthRequest extends express.Request {
  userId?: string;
}

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /tickets:
 *   post:
 *     summary: Create a new ticket
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTicket'
 *     responses:
 *       201:
 *         description: Ticket created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Ticket'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', async (req: AuthRequest, res) => {
  const { title, description, status } = req.body;
  const ticket = await Ticket.create({
    title,
    description,
    status,
    createdBy: req.userId,
  });
  res.status(201).json(ticket);
});

/**
 * @swagger
 * /tickets:
 *   get:
 *     summary: Get all tickets for the authenticated user
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for ticket title or ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: ['OPEN', 'IN_PROGRESS', 'CLOSED']
 *         description: Filter tickets by status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: ['createdAt_asc', 'createdAt_desc']
 *         description: Sort order for tickets based on creation date
 *     responses:
 *       200:
 *         description: List of tickets
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Ticket'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', async (req: AuthRequest, res) => {
  const { search, status, sortBy } = req.query;
  const query: any = { createdBy: req.userId };
  const sortOptions: any = {};

  if (search) {
    const searchConditions: any[] = [{ title: { $regex: search, $options: 'i' } }];
    // Only add _id search if it's a valid ObjectId to avoid casting errors
    if (mongoose.Types.ObjectId.isValid(search as string)) {
      searchConditions.push({ _id: search });
    }
    // Combine search conditions with the createdBy query
    query.$and = [
      { createdBy: req.userId }, // Ensure tickets are for the authenticated user
      { $or: searchConditions }
    ];
    // Remove direct createdBy from the top-level query if using $and
    delete query.createdBy;
  }

  if (status && ['OPEN', 'IN_PROGRESS', 'CLOSED'].includes(status as string)) {
    query.status = status;
  }

  if (sortBy === 'createdAt_asc') {
    sortOptions.createdAt = 1;
  } else if (sortBy === 'createdAt_desc') {
    sortOptions.createdAt = -1;
  }

  const tickets = await Ticket.find(query).sort(sortOptions);
  res.json(tickets);
});

/**
 * @swagger
 * /tickets/{id}:
 *   get:
 *     summary: Get a single ticket by ID for the authenticated user
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Ticket ID
 *     responses:
 *       200:
 *         description: Ticket details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Ticket'
 *       404:
 *         description: Ticket not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', async (req: AuthRequest, res) => {
  const ticket = await Ticket.findOne({ _id: req.params.id, createdBy: req.userId });
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  res.json(ticket);
});


/**
 * @swagger
 * /tickets/{id}:
 *   put:
 *     summary: Update a ticket
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Ticket ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTicket'
 *     responses:
 *       200:
 *         description: Ticket updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Ticket'
 *       404:
 *         description: Ticket not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/:id', async (req: AuthRequest, res) => {
  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.userId },
    req.body,
    { new: true }
  );
  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found' });
  }
  res.json(ticket);
});

/**
 * @swagger
 * /tickets/{id}:
 *   delete:
 *     summary: Delete a ticket
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Ticket ID
 *     responses:
 *       200:
 *         description: Ticket deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Ticket deleted
 *       404:
 *         description: Ticket not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', async (req: AuthRequest, res) => {
  const ticket = await Ticket.findOneAndDelete({
    _id: req.params.id,
    createdBy: req.userId,
  });
  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found' });
  }
  res.json({ message: 'Ticket deleted' });
});

export default router;
