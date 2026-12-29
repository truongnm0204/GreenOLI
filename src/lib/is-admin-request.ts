import type { NextRequest } from "next/server";

import { getPayloadClient } from "@/lib/payload-client";

/** Request có phiên đăng nhập admin hợp lệ không. */
export async function isAdminRequest(req: NextRequest): Promise<boolean> {
  const payload = await getPayloadClient();
  const { user } = await payload.auth({ headers: req.headers });
  return user?.collection === "users";
}
