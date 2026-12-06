import { useEffect, useRef } from "react";
import type { Theme } from "../theme";

const ramp = " .:-=+*#%@";
// Half-width katakana for the rare glitch frames; drawn from the system fallback font.
const kana = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ";
const glyphs = [...ramp, ...kana];

// CSS pixels per character cell.
const cellWidth = 7;
const cellHeight = 13;

const vertex = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// An fbm field sampled once per character cell and mapped onto an ASCII ramp,
// like a terminal render of a noise texture. A few lit cells per tick flicker
// to katakana, and faint scanlines sit on top.
const fragment = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uCell;
uniform float uRamp;
uniform float uGlyphs;
uniform float uDpr;
uniform sampler2D uAtlas;
uniform vec3 uInk;
uniform vec3 uAccent;

// sin-free hash: the classic fract(sin(...)) one collapses to near-constant at low float precision.
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 local = fract(gl_FragCoord.xy / uCell);
  vec2 p = cell * uCell / uRes.y * 1.6;

  float t = uTime * 0.04;
  float n = fbm(p + vec2(t, t * 0.6) + fbm(p * 1.4 - t));
  float fade = smoothstep(0.35, 1.0, gl_FragCoord.y / uRes.y);
  float level = smoothstep(0.45, 0.8, n) * fade;

  float index = min(floor(level * uRamp), uRamp - 1.0);
  float tick = floor(uTime * 5.0);
  if (index > 1.0 && hash(cell + tick * 17.0) > 0.992) {
    index = uRamp + floor(hash(cell - tick) * (uGlyphs - uRamp));
  }

  vec2 uv = vec2((index + local.x) / uGlyphs, 1.0 - local.y);
  float glyph = texture2D(uAtlas, uv).a;

  float scan = 0.8 + 0.2 * step(0.5, fract(gl_FragCoord.y / (2.0 * uDpr)));
  vec3 color = mix(uInk, uAccent, smoothstep(0.62, 0.8, n));
  float a = glyph * scan * 0.2;
  gl_FragColor = vec4(color * a, a);
}
`;

const palette: Record<Theme, { ink: number[]; accent: number[] }> = {
  dark: { ink: [0.93, 0.92, 0.9], accent: [1, 0.47, 0.28] },
  light: { ink: [0.1, 0.1, 0.1], accent: [0.91, 0.35, 0.16] },
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
  return shader;
}

// One row of white glyphs, one cell each, sized in device pixels so sampling maps 1:1.
function drawAtlas(width: number, height: number) {
  const atlas = document.createElement("canvas");
  atlas.width = width * glyphs.length;
  atlas.height = height;
  const ctx = atlas.getContext("2d")!;
  ctx.font = `${Math.round(height * 0.8)}px "Geist Mono Variable", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  glyphs.forEach((glyph, i) => ctx.fillText(glyph, (i + 0.5) * width, height / 2, width));
  return atlas;
}

export function AsciiField({ theme }: { theme: Theme }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const colors = useRef(palette[theme]);
  const redraw = useRef<() => void>(undefined);
  colors.current = palette[theme];

  useEffect(() => redraw.current?.(), [theme]);

  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl", { antialias: false });
    if (!gl) return;

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const dpr = Math.min(devicePixelRatio, 2);
    const cell = [Math.round(cellWidth * dpr), Math.round(cellHeight * dpr)];

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform2fv(uniform("uCell"), cell);
    gl.uniform1f(uniform("uRamp"), ramp.length);
    gl.uniform1f(uniform("uGlyphs"), glyphs.length);
    gl.uniform1f(uniform("uDpr"), dpr);
    const uRes = uniform("uRes");
    const uTime = uniform("uTime");
    const uInk = uniform("uInk");
    const uAccent = uniform("uAccent");

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    let ready = false;

    const draw = (now: number) => {
      const w = Math.round(el.clientWidth * dpr);
      const h = Math.round(el.clientHeight * dpr);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, still ? 12 : now / 1000);
      gl.uniform3fv(uInk, colors.current.ink);
      gl.uniform3fv(uAccent, colors.current.accent);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = still || !visible ? 0 : requestAnimationFrame(draw);
    };

    const kick = () => {
      if (ready && visible && !frame) frame = requestAnimationFrame(draw);
    };
    redraw.current = kick;

    // The atlas has to wait for the mono font, or the glyphs get baked in the fallback face.
    let cancelled = false;
    document.fonts.load(`${cell[1]}px "Geist Mono Variable"`).then(() => {
      if (cancelled) return;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas(cell[0], cell[1]));
      ready = true;
      kick();
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    observer.observe(el);
    addEventListener("resize", kick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("resize", kick);
    };
  }, []);

  return <canvas ref={canvas} className="ascii" aria-hidden="true" />;
}
