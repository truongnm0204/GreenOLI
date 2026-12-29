import type { CanvasEffect } from "./tet-effect-engine";

const SPRITE = 32;
const COLORS = [
  ["#ffe3ea", "#f58fab"],
  ["#ffd3de", "#ea6f92"],
  ["#fff0f3", "#f7a9bd"],
];

interface Petal {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  phase: number;
  spin: number;
  sprite: HTMLCanvasElement;
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Vẽ sẵn cánh đào ra ảnh nhỏ để mỗi khung hình chỉ còn drawImage. */
function petalSprite([light, dark]: string[]): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = SPRITE;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const fill = ctx.createLinearGradient(6, 2, 20, 30);
  fill.addColorStop(0, light);
  fill.addColorStop(1, dark);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(16, 30);
  ctx.bezierCurveTo(2, 22, 3, 7, 12, 2);
  ctx.quadraticCurveTo(15, 3, 16, 7);
  ctx.quadraticCurveTo(17, 3, 20, 2);
  ctx.bezierCurveTo(29, 7, 30, 22, 16, 30);
  ctx.fill();
  return sprite;
}

/** Cánh hoa đào rơi lác đác toàn trang: 10 cánh trên điện thoại, tối đa 24 cánh trên máy tính; bản nhẹ còn 2/3, cánh to hơn và rơi chậm. */
export function createPeachPetals(light: boolean): CanvasEffect {
  const pace = light ? 0.6 : 1;
  const sprites = COLORS.map(petalSprite);
  let width = 0;
  let height = 0;
  let petals: Petal[] = [];

  const spawn = (): Petal => ({
    x: between(-0.05, 1) * width,
    // Rơi chậm nên thả gần mép trên hơn để khách sớm thấy cánh hoa.
    y: between(light ? -0.35 : -0.7, 0) * height,
    size: light ? between(13, 20) : between(9, 17),
    speed: between(32, 62),
    sway: between(14, 34),
    phase: between(0, Math.PI * 2),
    spin: between(-0.9, 0.9),
    sprite: sprites[Math.floor(Math.random() * sprites.length)],
  });

  return {
    resize(w, h) {
      width = w;
      height = h;
      const full = Math.min(24, Math.max(10, w / 60));
      const count = Math.round(light ? (full * 2) / 3 : full);
      petals = Array.from({ length: count }, (_, i) => petals[i] ?? spawn());
    },
    draw(ctx, elapsed) {
      const seconds = elapsed * pace;
      petals.forEach((petal, i) => {
        petal.phase += seconds;
        petal.y += petal.speed * seconds;
        petal.x += (Math.cos(petal.phase) * petal.sway + 7) * seconds;
        if (petal.y > height + petal.size) {
          petals[i] = { ...spawn(), y: -petal.size };
          return;
        }
        ctx.save();
        ctx.globalAlpha = 0.82;
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.phase * petal.spin);
        // Bóp ngang theo nhịp để cánh hoa như đang lật trong gió.
        ctx.scale(0.45 + 0.55 * Math.abs(Math.cos(petal.phase * 0.8)), 1);
        ctx.drawImage(petal.sprite, -petal.size / 2, -petal.size / 2, petal.size, petal.size);
        ctx.restore();
      });
    },
  };
}
