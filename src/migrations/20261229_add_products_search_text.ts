import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { productSearchText } from '@/lib/search-text'

type ProductRow = {
  id: number
  name: string | null
  short_description: string | null
  tags: Array<{ value: string }> | null
}

/**
 * Migration: 20261229_add_products_search_text
 * Cột tìm kiếm không dấu cho sản phẩm + index trigram để `ILIKE '%từ khóa%'` không phải quét cả bảng.
 * Dữ liệu cũ được điền ở đây bằng đúng hàm mà hook của collection products dùng. Idempotent.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE EXTENSION IF NOT EXISTS pg_trgm;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "search_text" varchar;
    CREATE INDEX IF NOT EXISTS "products_search_text_trgm_idx" ON "products" USING gin ("search_text" gin_trgm_ops);
  `);

  const { rows } = await db.execute(sql`
    SELECT p."id", p."name", p."short_description",
      (SELECT json_agg(json_build_object('value', t."value") ORDER BY t."_order")
       FROM "products_tags" t WHERE t."_parent_id" = p."id") AS "tags"
    FROM "products" p
  `);
  for (const row of rows as ProductRow[]) {
    const searchText = productSearchText({ ...row, shortDescription: row.short_description });
    await db.execute(sql`UPDATE "products" SET "search_text" = ${searchText} WHERE "id" = ${row.id}`);
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Giữ lại extension: có thể đang được dùng ở nơi khác.
  await db.execute(sql`
    DROP INDEX IF EXISTS "products_search_text_trgm_idx";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "search_text";
  `);
}
