import { User, UserRole } from '../models/authTypes.js';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword } from '../utils/passwordUtils.js';

// In-memory user storage (replace with MongoDB in production)
const users: Map<string, User> = new Map();

// Initialize with demo users
const initializeDemoUsers = () => {
  const demoUsers: User[] = [
    {
      id: uuidv4(),
      email: 'admin@auraguard.com',
      password: hashPassword('admin123'),
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      email: 'doctor@auraguard.com',
      password: hashPassword('doctor123'),
      firstName: 'Dr. Sarah',
      lastName: 'Chen',
      role: UserRole.DOCTOR,
      specialization: 'Neurology',
      department: 'Neurology',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      email: 'nurse@auraguard.com',
      password: hashPassword('nurse123'),
      firstName: 'Jennifer',
      lastName: 'Smith',
      role: UserRole.NURSE,
      department: 'ICU',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  demoUsers.forEach(user => {
    users.set(user.email, user);
  });
};

// Initialize demo users on module load
initializeDemoUsers();

export const findUserByEmail = (email: string): User | undefined => {
  return users.get(email);
};

export const findUserById = (id: string): User | undefined => {
  for (const user of users.values()) {
    if (user.id === id) return user;
  }
  return undefined;
};

export const createUser = (user: User): User => {
  users.set(user.email, user);
  return user;
};

export const updateUser = (id: string, updates: Partial<User>): User | null => {
  for (const [email, user] of users.entries()) {
    if (user.id === id) {
      const updated = { ...user, ...updates, updatedAt: new Date() };
      users.set(email, updated);
      return updated;
    }
  }
  return null;
};

export const getAllUsers = (): User[] => {
  return Array.from(users.values());
};
