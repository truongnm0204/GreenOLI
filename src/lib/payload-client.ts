import config from "@payload-config";
import { getPayload, type BasePayload } from "payload";

/**
 * Docker image được build khi chưa có Postgres. Dockerfile đặt BUILD_WITHOUT_DB=1 chỉ cho lệnh
 * build để trang prerender ra nội dung rỗng, rồi xóa các trang đó (docker/remove-dbless-prerender.mjs).
 */
const emptyPayload = {
  find: async () => ({ docs: [], totalDocs: 0, totalPages: 0, page: 1 }),
  findByID: async () => null,
  findGlobal: async () => ({}),
} as unknown as BasePayload;

/**
 * Singleton Payload Local API client.
 * Dùng ở server components / route handlers để query DB trực tiếp
 * (không qua HTTP), hợp môi trường serverless Vercel.
 */
export const getPayloadClient = async (): Promise<BasePayload> =>
  process.env.BUILD_WITHOUT_DB === "1" ? emptyPayload : getPayload({ config });
