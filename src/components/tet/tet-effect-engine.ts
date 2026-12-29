import { createFireworks } from "./tet-fireworks";
import { createPeachPetals } from "./tet-peach-petals";

export type TetEffectKind = "petals" | "fireworks";

/** Một hiệu ứng: tự giữ danh sách hạt, vẽ lại toàn bộ canvas mỗi khung hình. */
export interface CanvasEffect {
  resize(width: number, height: number): void;
  draw(ctx: CanvasRenderingContext2D, seconds: number): void;
}

const FRAME_MS = 1000 / 40;
const MAX_DPR = 1.5;

/**
 * Chạy hiệu ứng trên canvas: tối đa 40 khung/giây, dừng hẳn khi tab ẩn hoặc
 * canvas ra ngoài màn hình, đứng yên khi khách bấm "Tạm dừng chuyển động".
 * `light`: bản ít hạt, chậm và thưa hơn cho thiết bị bật "giảm chuyển động".
 */
export function startTetEffect(
  canvas: HTMLCanvasElement,
  kind: TetEffectKind,
  light: boolean,
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const effect = kind === "petals" ? createPeachPetals(light) : createFireworks(light);
  let frame = 0;
  let last = 0;
  let onScreen = true;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const elapsed = now - last;
    if (elapsed < FRAME_MS) return;
    last = now;
    if (document.documentElement.hasAttribute("data-motion-paused")) return;
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    effect.draw(ctx, Math.min(elapsed, 60) / 1000);
  };

  const update = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    const running = onScreen && !document.hidden;
    canvas.dataset.running = String(running);
    if (running) frame = requestAnimationFrame(tick);
  };

  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    effect.resize(width, height);
  });
  const viewObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  });

  resizeObserver.observe(canvas);
  viewObserver.observe(canvas);
  document.addEventListener("visibilitychange", update);

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    viewObserver.disconnect();
    document.removeEventListener("visibilitychange", update);
  };
}
