import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: 20261229_add_site_settings_global
 * Tạo bảng cho global site-settings (giao diện đang dùng: default | tet).
 * Idempotent: chạy lại an toàn khi bảng/enum đã có.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_site_settings_active_theme" AS ENUM('default', 'tet');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS "site_settings" (
      "id" serial PRIMARY KEY NOT NULL,
      "active_theme" "enum_site_settings_active_theme" DEFAULT 'default' NOT NULL,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "site_settings";
    DROP TYPE IF EXISTS "public"."enum_site_settings_active_theme";
  `);
}
