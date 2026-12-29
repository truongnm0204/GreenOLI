import type { CanvasEffect } from "./tet-effect-engine";

const COLORS = ["#ffd77a", "#ffb3a1", "#ff7f8f", "#ffeec2", "#9fe3b4"];
/** Điểm nổ theo tỉ lệ khung banner: né chữ bên trái và thân dê. */
const SPOTS = [
  [0.47, 0.17],
  [0.05, 0.16],
  [0.96, 0.58],
  [0.45, 0.34],
  [0.3, 0.13],
];
const RISE_SECONDS = 0.9;
const BURST_SECONDS = 1.9;

interface Burst {
  x: number;
  y: number;
  age: number;
  color: string;
  sparks: { vx: number; vy: number }[];
}

/** Pháo hoa nhỏ, thưa ở các góc banner: tối đa 2 chùm cùng lúc; bản nhẹ bắn từng chùm một, cách 3-5 giây. */
export function createFireworks(light: boolean): CanvasEffect {
  const maxBursts = light ? 1 : 2;
  let width = 0;
  let height = 0;
  let bursts: Burst[] = [];
  let wait = 0.3;
  let turn = 0;

  const launch = () => {
    const [x, y] = SPOTS[turn % SPOTS.length];
    const count = width < 760 ? 18 : 30;
    const reach = Math.min(width * 0.09, height * 0.26);
    bursts.push({
      x: (x + (Math.random() - 0.5) * 0.04) * width,
      y: y * height,
      age: 0,
      color: COLORS[turn % COLORS.length],
      sparks: Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const power = reach * (i % 2 ? 1 : 0.62) * (0.88 + Math.random() * 0.24);
        return { vx: Math.cos(angle) * power, vy: Math.sin(angle) * power };
      }),
    });
    turn += 1;
  };

  const drawRise = (ctx: CanvasRenderingContext2D, burst: Burst) => {
    const progress = burst.age / RISE_SECONDS;
    const travel = height * 0.3;
    const y = burst.y + travel * (1 - progress) ** 2;
    ctx.globalAlpha = 0.7 * progress;
    ctx.beginPath();
    ctx.moveTo(burst.x, y + 14 * (1 - progress) + 3);
    ctx.lineTo(burst.x, y);
    ctx.stroke();
  };

  const drawSparks = (ctx: CanvasRenderingContext2D, burst: Burst) => {
    const t = (burst.age - RISE_SECONDS) / BURST_SECONDS;
    // Bung nhanh rồi chậm dần, sau đó rơi nhẹ.
    const spread = (at: number) => 1 - (1 - at) ** 3;
    const fall = (at: number) => at * at * height * 0.09;
    const tail = Math.max(0, t - 0.07);
    ctx.globalAlpha = (1 - t) ** 1.1;
    ctx.beginPath();
    for (const { vx, vy } of burst.sparks) {
      ctx.moveTo(burst.x + vx * spread(tail), burst.y + vy * spread(tail) + fall(tail));
      ctx.lineTo(burst.x + vx * spread(t), burst.y + vy * spread(t) + fall(t));
    }
    ctx.stroke();
  };

  return {
    resize(w, h) {
      width = w;
      height = h;
    },
    draw(ctx, seconds) {
      wait -= seconds;
      if (wait <= 0 && bursts.length < maxBursts) {
        launch();
        wait = light ? 3 + Math.random() * 2 : 1.7 + Math.random() * 1.6;
      }
      ctx.lineCap = "round";
      ctx.lineWidth = width < 760 ? 1.6 : 2.6;
      for (const burst of bursts) {
        burst.age += seconds;
        ctx.strokeStyle = burst.color;
        if (burst.age < RISE_SECONDS) drawRise(ctx, burst);
        else if (burst.age < RISE_SECONDS + BURST_SECONDS) drawSparks(ctx, burst);
      }
      ctx.globalAlpha = 1;
      bursts = bursts.filter((b) => b.age < RISE_SECONDS + BURST_SECONDS);
    },
  };
}
