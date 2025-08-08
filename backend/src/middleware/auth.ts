import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
  userId?: string;
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.sendStatus(401);

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    // console.log('Auth Middleware: Decoded Token Payload:', decoded); // TESTING
    // console.log('Auth Middleware: Extracted userId:', (decoded as any).userId); // TESTING
    console.log((decoded as any).userId)
    req.userId = (decoded as any).userId;

    next();
  } catch {
    res.sendStatus(403);
  }
};
