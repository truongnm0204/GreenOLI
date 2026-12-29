import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: 20261229_add_tet_effect_toggles
 * Thêm hai công tắc hiệu ứng của giao diện Tết vào site-settings.
 * Idempotent: chạy lại an toàn khi cột đã có.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "peach_petals" boolean DEFAULT true;
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "fireworks" boolean DEFAULT true;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "fireworks";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "peach_petals";
  `);
}
