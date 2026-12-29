import fs from 'node:fs/promises'
import path from 'node:path'

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import sharp from 'sharp'

/**
 * Migration: 20261229_add_banners_collection
 * Tạo bảng banners và chuyển các slide trang chủ đang viết sẵn trong code vào DB.
 * Ghi bằng SQL thay vì Local API để migration không phụ thuộc cấu hình collection sau này.
 * Idempotent: chạy lại an toàn; chỉ thêm slide khi bảng còn trống.
 */

const MEDIA_DIR = path.resolve(process.cwd(), 'public/media')

const SLIDES = [
  {
    theme: 'default',
    image: { from: 'public/images/Banner2.png', filename: 'banner-doi-tac-toan-quoc.png', alt: 'Banner mở rộng mạng lưới đối tác' },
    eyebrow: 'Tự hào thương hiệu Việt Nam',
    title: 'Oli Xanh chính thức mở rộng mạng lưới đối tác toàn Việt Nam',
    description: null,
    button: ['Xem sản phẩm', '/cua-hang'],
    secondButton: ['Nhận tư vấn', '/lien-he'],
  },
  {
    theme: 'tet',
    image: null,
    eyebrow: 'Chúc mừng năm mới',
    title: 'Đinh Mùi 2027',
    description: 'Oli Xanh kính chúc Quý khách hàng và đối tác một năm an khang, thịnh vượng.',
    button: ['Xem sản phẩm', '/cua-hang'],
    secondButton: ['Nhận tư vấn', '/lien-he'],
  },
  {
    theme: 'tet',
    image: { from: 'public/theme/tet/factory-control.webp', filename: 'banner-tet-nha-xuong.webp', alt: 'Kiểm soát côn trùng cho nhà xưởng' },
    eyebrow: 'Kiểm soát côn trùng',
    title: 'Cho nhà xưởng',
    description: 'Khám phá các chế phẩm kiểm soát côn trùng cho nhà máy và kho hàng.',
    button: ['Xem danh mục', '/cua-hang'],
    secondButton: [null, null],
  },
  {
    theme: 'tet',
    image: { from: 'public/images/site/team-warehouse.webp', filename: 'banner-tet-doi-ngu-kho-hang.webp', alt: 'Đội ngũ Oli Xanh tại kho hàng' },
    eyebrow: 'Đồng hành cùng',
    title: 'Doanh nghiệp Việt',
    description: 'Đội ngũ Oli Xanh hỗ trợ lựa chọn sản phẩm, cung cấp hồ sơ và giao hàng trên toàn quốc.',
    button: ['Về Oli Xanh', '/gioi-thieu'],
    secondButton: [null, null],
  },
  {
    theme: 'tet',
    image: { from: 'public/theme/tet/technical-advice.webp', filename: 'banner-tet-tu-van-ky-thuat.webp', alt: 'Kỹ sư Oli Xanh tư vấn kỹ thuật' },
    eyebrow: 'Tư vấn kỹ thuật',
    title: 'Cùng Oli Xanh',
    description: 'Trao đổi với kỹ sư về nhu cầu của công trình và nhận báo giá phù hợp.',
    button: ['Liên hệ ngay', '/lien-he'],
    secondButton: [null, null],
  },
]

type SeedImage = { from: string; filename: string; alt: string }

/** Chép ảnh có sẵn của site vào kho media (kèm ảnh thu nhỏ cho admin), trả về id trong bảng media. */
async function addToMedia(db: MigrateUpArgs['db'], { from, filename, alt }: SeedImage) {
  const source = await fs.readFile(path.resolve(process.cwd(), from))
  const { width, height, format } = await sharp(source).metadata()
  const { data: thumb, info } = await sharp(source)
    .resize(400, 300, { fit: 'cover', position: 'centre' })
    .toBuffer({ resolveWithObject: true })
  const { name, ext } = path.parse(filename)
  const thumbName = `${name}-400x300${ext}`
  const mime = `image/${format}`

  await fs.mkdir(MEDIA_DIR, { recursive: true })
  await fs.writeFile(path.join(MEDIA_DIR, filename), source)
  await fs.writeFile(path.join(MEDIA_DIR, thumbName), thumb)

  await db.execute(sql`
    INSERT INTO "media" (
      "alt", "url", "filename", "mime_type", "filesize", "width", "height", "focal_x", "focal_y",
      "sizes_thumbnail_url", "sizes_thumbnail_width", "sizes_thumbnail_height",
      "sizes_thumbnail_mime_type", "sizes_thumbnail_filesize", "sizes_thumbnail_filename"
    ) VALUES (
      ${alt}, ${`/api/media/file/${filename}`}, ${filename}, ${mime}, ${source.length}, ${width}, ${height}, 50, 50,
      ${`/api/media/file/${thumbName}`}, ${info.width}, ${info.height},
      ${mime}, ${info.size}, ${thumbName}
    )
    ON CONFLICT ("filename") DO NOTHING;
  `)
  const { rows } = await db.execute(sql`SELECT "id" FROM "media" WHERE "filename" = ${filename}`)
  return rows[0].id as number
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_banners_theme" AS ENUM('all', 'default', 'tet');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum_banners_background" AS ENUM('image', 'goat');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS "banners" (
      "id" serial PRIMARY KEY NOT NULL,
      "_order" varchar,
      "is_active" boolean DEFAULT true,
      "theme" "enum_banners_theme" DEFAULT 'all' NOT NULL,
      "start_date" timestamp(3) with time zone,
      "end_date" timestamp(3) with time zone,
      "background" "enum_banners_background" DEFAULT 'image',
      "image_id" integer,
      "mobile_image_id" integer,
      "eyebrow" varchar,
      "title" varchar NOT NULL,
      "description" varchar,
      "button_label" varchar,
      "button_link" varchar,
      "second_button_label" varchar,
      "second_button_link" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "banners_id" integer;

    DO $$ BEGIN
      ALTER TABLE "banners" ADD CONSTRAINT "banners_image_id_media_id_fk"
        FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;
    DO $$ BEGIN
      ALTER TABLE "banners" ADD CONSTRAINT "banners_mobile_image_id_media_id_fk"
        FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_banners_fk"
        FOREIGN KEY ("banners_id") REFERENCES "public"."banners"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "banners__order_idx" ON "banners" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "banners_image_idx" ON "banners" USING btree ("image_id");
    CREATE INDEX IF NOT EXISTS "banners_mobile_image_idx" ON "banners" USING btree ("mobile_image_id");
    CREATE INDEX IF NOT EXISTS "banners_updated_at_idx" ON "banners" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "banners_created_at_idx" ON "banners" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_banners_id_idx"
      ON "payload_locked_documents_rels" USING btree ("banners_id");
  `)

  const { rows } = await db.execute(sql`SELECT 1 FROM "banners" LIMIT 1`)
  if (rows.length > 0) return

  for (const [i, slide] of SLIDES.entries()) {
    const imageId = slide.image ? await addToMedia(db, slide.image) : null
    await db.execute(sql`
      INSERT INTO "banners" (
        "_order", "theme", "background", "image_id", "eyebrow", "title", "description",
        "button_label", "button_link", "second_button_label", "second_button_link"
      ) VALUES (
        ${`a${i}`}, ${slide.theme}, ${slide.image ? 'image' : 'goat'}, ${imageId},
        ${slide.eyebrow}, ${slide.title}, ${slide.description},
        ${slide.button[0]}, ${slide.button[1]}, ${slide.secondButton[0]}, ${slide.secondButton[1]}
      );
    `)
  }
}

/** Ảnh đã chép vào kho media được giữ lại. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "banners_id";
    DROP TABLE IF EXISTS "banners";
    DROP TYPE IF EXISTS "public"."enum_banners_background";
    DROP TYPE IF EXISTS "public"."enum_banners_theme";
  `)
}
