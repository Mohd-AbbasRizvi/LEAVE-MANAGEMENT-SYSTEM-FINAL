import { NextRequest } from 'next/server';
import { db, User } from './mock-db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Simple JWT implementation for demo (in production, use jose or jsonwebtoken properly)
export function createToken(userId: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      id: userId,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    })
  );
  // Simple signature (not cryptographically secure - use jose in production)
  const signature = btoa(`${header}.${payload}.${JWT_SECRET}`);
  return `${header}.${payload}.${signature}`;
}

export function verifyToken(token: string): { id: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp < Date.now()) return null;
    
    return { id: payload.id };
  } catch {
    return null;
  }
}

export function getUserFromRequest(request: NextRequest): Omit<User, 'password'> | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  if (!decoded) return null;
  
  const user = db.findUserById(decoded.id);
  if (!user) return null;
  
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

// Simple password comparison for demo
// The mock passwords are all "password123"
export function comparePassword(inputPassword: string, storedHash: string): boolean {
  // For demo purposes, we accept "password123" for all mock users
  // In production, use bcrypt.compare
  return inputPassword === 'password123';
}

export function hashPassword(password: string): string {
  // For demo purposes, return a mock hash
  // In production, use bcrypt.hash
  return '$2a$10$rIC9JQR8mK3l.Z6x7jN5..QHD8zH3gN9D5UgQ8Qz7K5xC9vN3ZvKC';
}
