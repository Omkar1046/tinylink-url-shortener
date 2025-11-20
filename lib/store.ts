
// lib/store.ts
import { pool } from './db';
import { Link } from '@/types/link';

class LinkStore {
  private generateCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  private async generateUniqueCode(): Promise<string> {
    let code = this.generateCode();
    while (true) {
      const r = await pool.query('SELECT 1 FROM links WHERE code = $1', [code]);
      if (r.rowCount === 0) return code;
      code = this.generateCode();
    }
  }
// Replace your existing createLink with this function
async createLink(targetUrl: string, customCode?: string): Promise<Link> {
  const code = customCode || await this.generateUniqueCode();

  // If a custom code was provided, verify it's not already taken
  if (customCode) {
    let existing;
    try {
      existing = await pool.query('SELECT 1 FROM links WHERE code = $1', [code]);
    } catch (err) {
      console.error('DB error while checking custom code existence:', err);
      // Surface a clear error to caller without crashing on undefined.rowCount
      throw new Error('Database error while validating code');
    }

    // Defensive check: ensure result is valid before using rowCount
    if (existing && typeof existing.rowCount === 'number' && existing.rowCount > 0) {
      // Duplicate code — return a predictable error the caller/front-end can handle
      throw new Error('Code already exists');
    }
  }

  const now = new Date().toISOString();

  // Insert the new link — protect against DB errors
  try {
    await pool.query(
      `INSERT INTO links (code, target_url, total_clicks, created_at, last_clicked_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [code, targetUrl, 0, now, null]
    );
  } catch (err) {
    console.error('DB error while inserting new link:', err);
    throw new Error('Failed to create link');
  }

  // Return the created record in the shape your frontend expects
  return {
    code,
    targetUrl,
    totalClicks: 0,
    createdAt: now,
    lastClickedAt: null,
  };
}


  async getLink(code: string): Promise<Link | undefined> {
    try {
      const result = await pool.query(
        `SELECT code, target_url, total_clicks, created_at, COALESCE(last_clicked_at, last_clicked) AS last_clicked_at
         FROM links
         WHERE code = $1`,
        [code]
      );
      if (result.rowCount === 0) return undefined;
      const r = result.rows[0];
      return {
        code: r.code,
        targetUrl: r.target_url,
        totalClicks: r.total_clicks,
        createdAt: r.created_at,
        lastClickedAt: r.last_clicked_at ?? null,
      };
    } catch (err) {
      console.error('DB error getLink', err);
      throw new Error('Database error');
    }
  }

  async getAllLinks(): Promise<Link[]> {
    try {
      const result = await pool.query(
        `SELECT code, target_url, total_clicks, created_at, COALESCE(last_clicked_at, last_clicked) AS last_clicked_at
         FROM links
         ORDER BY created_at DESC`
      );
      return result.rows.map((r: any) => ({
        code: r.code,
        targetUrl: r.target_url,
        totalClicks: r.total_clicks,
        createdAt: r.created_at,
        lastClickedAt: r.last_clicked_at ?? null,
      }));
    } catch (err) {
      console.error('DB error getAllLinks', err);
      throw new Error('Database error');
    }
  }

  async deleteLink(code: string): Promise<boolean> {
    try {
      const res = await pool.query('DELETE FROM links WHERE code = $1', [code]);
      return !!res && !!res.rowCount && res.rowCount > 0;
    } catch (err) {
      console.error('DB error deleteLink', err);
      throw new Error('Database error');
    }
  }

  async incrementClick(code: string): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query('SELECT target_url FROM links WHERE code = $1 FOR UPDATE', [code]);
      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }
      await client.query(
        `UPDATE links
         SET total_clicks = total_clicks + 1,
             last_clicked_at = CURRENT_TIMESTAMP
         WHERE code = $1`,
        [code]
      );
      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      console.error('DB error incrementClick', err);
      throw new Error('Database error');
    } finally {
      client.release();
    }
  }
}



export const linkStore = new LinkStore();
