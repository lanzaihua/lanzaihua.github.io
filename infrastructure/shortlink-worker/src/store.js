/*
 * D1 存储适配器。所有 SQL 都使用参数绑定，不拼接用户输入。
 */
export class D1Store {
  constructor(db) { this.db = db; }

  async health() {
    await this.db.prepare('SELECT 1 AS ok').first();
    return true;
  }

  async insert(record) {
    try {
      await this.db.prepare(
        'INSERT INTO share_links (code, payload, payload_version, payload_bytes, created_at, expires_at, revoked_at, status, owner_token_hash) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        record.code, record.payload, record.payload_version, record.payload_bytes,
        record.created_at, record.expires_at, record.revoked_at, record.status, record.owner_token_hash
      ).run();
    } catch (e) {
      const msg = String((e && e.message) || e || '');
      if (/UNIQUE|PRIMARY|constraint/i.test(msg)) {
        const err = new Error('duplicate code');
        err.code = 'DUPLICATE_CODE';
        throw err;
      }
      throw e;
    }
    return record;
  }

  async findByCode(code) {
    return await this.db.prepare(
      'SELECT code, payload, payload_version, payload_bytes, created_at, expires_at, revoked_at, status, owner_token_hash ' +
      'FROM share_links WHERE code = ?'
    ).bind(code).first() || null;
  }

  async revoke(code, now) {
    await this.db.prepare(
      "UPDATE share_links SET status = 'revoked', revoked_at = COALESCE(revoked_at, ?), payload = NULL WHERE code = ?"
    ).bind(now, code).run();
  }

  async hitRateLimit(key, windowStart, limit) {
    await this.db.prepare(
      'INSERT INTO share_rate_limits (bucket, window_start, count) VALUES (?, ?, 1) ' +
      'ON CONFLICT(bucket, window_start) DO UPDATE SET count = count + 1'
    ).bind(key, windowStart).run();
    const row = await this.db.prepare(
      'SELECT count FROM share_rate_limits WHERE bucket = ? AND window_start = ?'
    ).bind(key, windowStart).first();
    return row ? Number(row.count) : 0;
  }

  async cleanup(now, cutoff) {
    await this.db.prepare(
      "UPDATE share_links SET status = 'expired', payload = NULL WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= ?"
    ).bind(now).run();
    await this.db.prepare(
      "DELETE FROM share_links WHERE (status IN ('expired', 'revoked')) AND COALESCE(revoked_at, expires_at, created_at) <= ?"
    ).bind(cutoff).run();
    await this.db.prepare('DELETE FROM share_rate_limits WHERE window_start < ?').bind(now - 7 * 24 * 60 * 60).run();
  }
}
