import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

export function recordAuditLog(actor, action, resourceType, resourceId, details = {}, req = null) {
  try {
    const rawIp = req?.ip || null;
    const normalizedIp = rawIp ? String(rawIp).replace(/^::ffff:/i, '') : '';
    const ip = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(normalizedIp)
      ? `${normalizedIp.split('.').slice(0, 3).join('.')}.0`
      : normalizedIp.includes(':')
        ? `${normalizedIp.split(':').slice(0, 4).join(':')}::`
        : null;
    const userAgent = req ? req.headers['user-agent'] : null;

    db.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, resource_type, resource_id, ip_address, user_agent, details, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuidv4(),
      actor?.id || null,
      actor?.email || null,
      actor?.activeRole || null,
      action,
      resourceType,
      resourceId,
      ip,
      userAgent,
      JSON.stringify(details),
      new Date().toISOString()
    );
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}

