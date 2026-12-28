import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Migration: 20261229_make_product_content_optional
 * Cho phép thêm sản phẩm khi chưa đủ nội dung (mô tả, thành phần, cách dùng, cảnh báo để trống).
 * Idempotent: DROP NOT NULL trên cột đã nullable không gây lỗi.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "products"
      ALTER COLUMN "short_description" DROP NOT NULL,
      ALTER COLUMN "long_description" DROP NOT NULL,
      ALTER COLUMN "composition" DROP NOT NULL,
      ALTER COLUMN "usage" DROP NOT NULL,
      ALTER COLUMN "warning" DROP NOT NULL;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "products" SET
      "short_description" = COALESCE("short_description", ''),
      "long_description" = COALESCE("long_description", ''),
      "composition" = COALESCE("composition", ''),
      "usage" = COALESCE("usage", ''),
      "warning" = COALESCE("warning", '');
    ALTER TABLE "products"
      ALTER COLUMN "short_description" SET NOT NULL,
      ALTER COLUMN "long_description" SET NOT NULL,
      ALTER COLUMN "composition" SET NOT NULL,
      ALTER COLUMN "usage" SET NOT NULL,
      ALTER COLUMN "warning" SET NOT NULL;
  `);
}
