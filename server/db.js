import mysql from 'mysql2/promise'

const DB_NAME = process.env.DB_NAME || 'owner_resume'

if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  throw new Error('DB_NAME 只能包含字母、数字和下划线')
}

const baseConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  charset: 'utf8mb4',
}

let pool = null

/** 判断列是否存在，不存在则执行 DDL（兼容 MySQL 5.7，无 ADD COLUMN IF NOT EXISTS） */
async function ensureColumn(pool, column, ddl) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'blog_posts' AND COLUMN_NAME = ?`,
    [DB_NAME, column],
  )
  if (Number(rows[0].n) === 0) {
    await pool.query(ddl)
    console.log(`[db] 已为 blog_posts 添加字段 ${column}`)
  }
}

/** 判断索引是否存在，不存在则创建 */
async function ensureIndex(pool, index, ddl) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS n FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'blog_posts' AND INDEX_NAME = ?`,
    [DB_NAME, index],
  )
  if (Number(rows[0].n) === 0) {
    await pool.query(ddl)
    console.log(`[db] 已为 blog_posts 添加索引 ${index}`)
  }
}

/** 连接 MySQL，自动创建数据库与 blog_posts 表（幂等） */
export async function initDb() {
  const conn = await mysql.createConnection(baseConfig)
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  )
  await conn.end()

  pool = mysql.createPool({
    ...baseConfig,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
  })

  await pool.query(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      title VARCHAR(200) NOT NULL,
      summary VARCHAR(500) NOT NULL DEFAULT '',
      content LONGTEXT NOT NULL,
      tags VARCHAR(255) NOT NULL DEFAULT '',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1=已发布, 0=草稿',
      is_delete TINYINT NOT NULL DEFAULT 0 COMMENT '0=正常, 1=已删除（软删除）',
      views INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_status_created (status, created_at),
      KEY idx_delete_status_created (is_delete, status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `)

  // 兼容已存在的旧表：缺字段就补，旧数据由 DEFAULT 0 自动填充
  await ensureColumn(
    pool,
    'is_delete',
    `ALTER TABLE blog_posts
     ADD COLUMN is_delete TINYINT NOT NULL DEFAULT 0 COMMENT '0=正常, 1=已删除（软删除）' AFTER status`,
  )
  await ensureIndex(
    pool,
    'idx_delete_status_created',
    'ALTER TABLE blog_posts ADD KEY idx_delete_status_created (is_delete, status, created_at)',
  )

  return pool
}

export function getPool() {
  if (!pool) throw new Error('数据库尚未初始化')
  return pool
}
