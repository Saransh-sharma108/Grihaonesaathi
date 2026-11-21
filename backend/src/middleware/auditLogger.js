import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

export function recordAuditLog(actor, action, resourceType, resourceId, details = {}, req = null) {
  try {
    const ip = req ? req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress : null;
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

