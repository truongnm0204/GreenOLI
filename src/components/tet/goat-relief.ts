/**
 * Dê vàng nổi khối bằng WebGL: lưới độ sâu 351x234 đẩy khối từ ảnh phẳng,
 * có thở, quay đầu, chớp mắt và bắt sáng theo con trỏ. Tải động sau khi trang rảnh.
 */
import { fragmentShader, vertexShader } from "./goat-relief-shaders";

const GRID_W = 351;
const GRID_H = 234;
const FRAME_MS = 32;

function buildMesh(depth: Uint8Array) {
  const at = (k: number) => (depth[k] ?? 0) / 3;
  const vertices = new Float32Array(GRID_W * GRID_H * 5);
  const indices: number[] = [];
  for (let j = 0; j < GRID_H; j++) {
    for (let i = 0; i < GRID_W; i++) {
      const k = j * GRID_W + i;
      vertices.set(
        [
          i * 2,
          j * 2,
          at(k),
          (at(k + 2) - at(k - 2)) / 8,
          (at(k + 2 * GRID_W) - at(k - 2 * GRID_W)) / 8,
        ],
        k * 5,
      );
      const inside = i < GRID_W - 1 && j < GRID_H - 1;
      if (inside && at(k) + at(k + 1) + at(k + GRID_W) + at(k + GRID_W + 1) > 0) {
        indices.push(k, k + GRID_W, k + 1, k + 1, k + GRID_W, k + GRID_W + 1);
      }
    }
  }
  return { vertices, indices: new Uint32Array(indices) };
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

async function loadTexture(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export async function mountGoatRelief(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 840;
  canvas.height = 560;
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  });
  if (!gl || !gl.getExtension("OES_element_index_uint")) return null;

  const [depth, texture] = await Promise.all([
    fetch("/theme/tet/golden-goat-depth.bin").then((r) => {
      if (!r.ok) throw new Error(`depth ${r.status}`);
      return r.arrayBuffer();
    }),
    loadTexture("/theme/tet/golden-goat.webp"),
  ]);
  const program = createProgram(gl);
  if (!program) return null;
  gl.useProgram(program);

  const { vertices, indices } = buildMesh(new Uint8Array(depth));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  for (const [name, size, offset] of [["pos", 3, 0], ["slope", 2, 12]] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 20, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture);
  gl.enable(gl.DEPTH_TEST);
  const motion = gl.getUniformLocation(program, "motion");
  const blink = gl.getUniformLocation(program, "blink");

  let active = true;
  let visible = true;
  let raf = 0;
  let last = 0;
  const target = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    if (now - last < FRAME_MS) return;
    last = now;
    const t = now / 1000;
    eased.x += (target.x - eased.x) * 0.106;
    eased.y += (target.y - eased.y) * 0.106;
    gl.uniform4f(motion, eased.x + 0.14 * Math.sin(t * 0.92), eased.y, Math.sin(t * 1.69), Math.sin(t * 0.68));
    gl.uniform1f(blink, Math.max(0, 1 - Math.abs((t % 5.3) - 3.6) * 10));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_INT, 0);
    if (!host.dataset.relief) host.dataset.relief = "on";
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (active && visible) raf = requestAnimationFrame(draw);
  };

  const onMove = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(host);

  const destroy = () => {
    active = false;
    cancelAnimationFrame(raf);
    observer.disconnect();
    window.removeEventListener("pointermove", onMove);
    delete host.dataset.relief;
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  canvas.addEventListener("webglcontextlost", destroy, { once: true });
  host.append(canvas);

  return {
    setActive(value: boolean) {
      active = value;
      sync();
    },
    destroy,
  };
}
