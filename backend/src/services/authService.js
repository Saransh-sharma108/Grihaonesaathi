import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import config from '../config/env.js';

export class AuthService {
  static generateTokens(user) {
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, activeRole: user.active_role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn }
    );

    return { accessToken, refreshToken };
  }

  static async register({ email, password, fullName, phone, role, termsAccepted }) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (existing) {
      const error = new Error('An account with this email address already exists.');
      error.statusCode = 409;
      error.code = 'EMAIL_EXISTS';
      error.isOperational = true;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const now = new Date().toISOString();

    const insertUser = db.transaction(() => {
      db.prepare(`
        INSERT INTO users (id, email, password_hash, full_name, phone_number, active_role, terms_accepted_at, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(userId, email.toLowerCase(), passwordHash, fullName, phone || null, role, now, now, now);

      db.prepare(`
        INSERT INTO user_roles (id, user_id, role, assigned_at)
        VALUES (?, ?, ?, ?)
      `).run(uuidv4(), userId, role, now);

      // Create default profile based on chosen role
      if (role === 'LANDLORD') {
        db.prepare(`
          INSERT INTO landlord_profiles (id, user_id, created_at, updated_at)
          VALUES (?, ?, ?, ?)
        `).run(uuidv4(), userId, now, now);
      } else {
        db.prepare(`
          INSERT INTO renter_profiles (id, user_id, created_at, updated_at)
          VALUES (?, ?, ?, ?)
        `).run(uuidv4(), userId, now, now);
      }
    });

    insertUser();

    const user = db.prepare('SELECT id, email, full_name, active_role FROM users WHERE id = ?').get(userId);
    const tokens = this.generateTokens(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        activeRole: user.active_role,
        roles: [role],
      },
      ...tokens,
    };
  }

  static async login({ email, password }) {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user || !user.password_hash) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      error.isOperational = true;
      throw error;
    }

    if (user.is_suspended) {
      const error = new Error('Your account has been suspended by the platform administrator.');
      error.statusCode = 403;
      error.code = 'ACCOUNT_SUSPENDED';
      error.isOperational = true;
      throw error;
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      error.code = 'INVALID_CREDENTIALS';
      error.isOperational = true;
      throw error;
    }

    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map(r => r.role);
    const tokens = this.generateTokens(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        activeRole: user.active_role,
        roles,
      },
      ...tokens,
    };
  }

  static switchRole(userId, targetRole) {
    const user = db.prepare('SELECT id, email, full_name, active_role FROM users WHERE id = ?').get(userId);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      throw error;
    }

    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(userId).map(r => r.role);
    
    // If target role is not assigned yet, assign it (e.g., renter switching to landlord)
    if (!roles.includes(targetRole) && targetRole !== 'ADMIN') {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO user_roles (id, user_id, role, assigned_at)
        VALUES (?, ?, ?, ?)
      `).run(uuidv4(), userId, targetRole, now);

      if (targetRole === 'LANDLORD') {
        const existingLandlord = db.prepare('SELECT id FROM landlord_profiles WHERE user_id = ?').get(userId);
        if (!existingLandlord) {
          db.prepare('INSERT INTO landlord_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)').run(uuidv4(), userId, now, now);
        }
      } else if (targetRole === 'RENTER') {
        const existingRenter = db.prepare('SELECT id FROM renter_profiles WHERE user_id = ?').get(userId);
        if (!existingRenter) {
          db.prepare('INSERT INTO renter_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)').run(uuidv4(), userId, now, now);
        }
      }
      roles.push(targetRole);
    }

    db.prepare('UPDATE users SET active_role = ?, updated_at = ? WHERE id = ?').run(targetRole, new Date().toISOString(), userId);
    user.active_role = targetRole;

    const tokens = this.generateTokens(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        activeRole: targetRole,
        roles,
      },
      ...tokens,
    };
  }

  static getMe(userId) {
    const user = db.prepare(`
      SELECT id, email, full_name, phone_number, is_phone_verified, is_email_verified,
             avatar_url, active_role, created_at
      FROM users WHERE id = ?
    `).get(userId);

    if (!user) return null;

    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(userId).map(r => r.role);
    const renterProfile = db.prepare('SELECT * FROM renter_profiles WHERE user_id = ?').get(userId);
    const landlordProfile = db.prepare('SELECT * FROM landlord_profiles WHERE user_id = ?').get(userId);

    return {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phoneNumber: user.phone_number,
      avatarUrl: user.avatar_url,
      activeRole: user.active_role,
      roles,
      renterProfile: renterProfile ? {
        ...renterProfile,
        preferredLocations: JSON.parse(renterProfile.preferred_locations || '[]'),
      } : null,
      landlordProfile,
      createdAt: user.created_at,
    };
  }
}

export default AuthService;

