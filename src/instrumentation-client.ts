import { ROUTE_START_EVENT } from "@/lib/route-start-event";

/** Next gọi hàm này mỗi khi bắt đầu chuyển trang; thanh tiến trình lắng nghe sự kiện. */
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent(ROUTE_START_EVENT, { detail: url }));
}
