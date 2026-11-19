// The fog across the header while the machine fogs: one cloud from the icon,
// quick to build, slow to clear. It draws on two canvases, one behind the tile
// card and one in front of it, and keeps light text readable under it.
import type { WindView } from "./wind";

export interface FogOptions { effect: boolean; opacity: number; text: "halo" | "color"; drift: boolean }
export const FOG_DEFAULTS: FogOptions = { effect: true, opacity: 1, text: "halo", drift: true };

interface Particle { x: number; y: number; vx: number; vy: number; age: number; life: number; r0: number; rmax: number; r: number; a: number }
interface Geometry { w: number; h: number; top: number; rh: number; ox: number; oy: number; or: number }

export interface FogHost {
  frame: HTMLElement;
  back: HTMLCanvasElement;
  over: HTMLCanvasElement;
  /** The tile card's shadow root, to measure the icon and the header row */
  tileRoot(): ShadowRoot | null | undefined;
  options(): FogOptions;
  /** The fog's amount from the machine's Output (0 to 1) */
  amount(): number;
  wind(): WindView | null;
  /** Brand style: the fog comes out of the port picture, in front of it */
  port(): boolean;
  dark(): boolean;
  isConnected(): boolean;
}

let colorProbe: CanvasRenderingContext2D | null = null;
/** Dark or white text, whichever reads better on the color a custom property resolves to */
export function textOn(el: Element, property: string) {
  const resolved = getComputedStyle(el).getPropertyValue(property).trim();
  if (!resolved) return "#fff";
  colorProbe ??= document.createElement("canvas").getContext("2d");
  if (!colorProbe) return "#fff";
  colorProbe.fillStyle = "#000";
  colorProbe.fillStyle = resolved;
  const value = String(colorProbe.fillStyle);
  const [r, g, b] = value.startsWith("#")
    ? [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16))
    : (value.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);
  const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return lum > 0.45 ? "#111" : "#fff";
}

export class Fog {
  private particles: Particle[] = [];
  private raf?: number;
  private last?: number;
  private emitting = false;
  private g?: Geometry;
  private density: Record<string, number> = {};

  constructor(private host: FogHost) {}

  set(emitting: boolean) {
    this.emitting = emitting;
    if ((emitting || this.particles.length) && !this.raf && this.host.isConnected()) {
      this.last = performance.now();
      this.raf = requestAnimationFrame((t) => this.frame(t));
    }
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = undefined;
  }

  private frame(t: number) {
    this.raf = undefined;
    const steps = Math.max(1, Math.min(4, Math.round((t - (this.last ?? t)) / 16.67)));
    this.last = t;
    const on = this.host.options().effect !== false;
    for (let i = 0; i < steps; i++) this.step(on && this.emitting);
    this.draw(on);
    this.textOverFog(on);
    if (on && (this.emitting || this.particles.length)) this.raf = requestAnimationFrame((n) => this.frame(n));
  }

  private geometry(): Geometry | null {
    const root = this.host.tileRoot();
    const icon = root?.querySelector("ha-tile-icon")?.shadowRoot?.querySelector(".container") ?? root?.querySelector("ha-tile-icon");
    const row = root?.querySelector("ha-tile-container")?.shadowRoot?.querySelector(".content");
    if (!icon || !row) return null;
    const f = this.host.frame.getBoundingClientRect();
    const i = icon.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    return {
      w: f.width, h: f.height, top: r.top - f.top, rh: r.height,
      ox: i.left - f.left + i.width / 2, oy: i.top - f.top + i.height / 2, or: Math.min(i.width, i.height) / 2,
    };
  }

  private step(emitting: boolean) {
    const g = this.geometry();
    if (!g) return;
    this.g = g;
    const k = this.host.amount();
    const options = this.host.options();
    const opacity = Math.min(1, Math.max(0, Number(options.opacity) || 0));
    const wind = this.host.wind();
    const strength = options.drift !== false && wind?.blow != null ? Math.min(1, wind.mph / 15) * 0.02 : 0;
    const drift = strength && wind?.blow != null
      ? { x: Math.cos((wind.blow * Math.PI) / 180) * strength, y: Math.sin((wind.blow * Math.PI) / 180) * strength } : null;
    if (emitting) {
      const n = 1 + Math.round(2 * k);
      for (let i = 0; i < n; i++) {
        const a = -0.45 + Math.random() * 0.9;
        const sp = (0.7 + Math.random() * 1.4) * 1.2 * (g.w / 380);
        this.particles.push({
          x: g.ox + (Math.random() - 0.5) * 3, y: g.oy + (Math.random() - 0.5) * 3,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.3, age: 0, life: 520 + Math.random() * 260,
          r0: 3 + Math.random() * 4, rmax: g.rh * (0.95 + Math.random() * 0.8), r: 0, a: 0,
        });
      }
    }
    const keep: Particle[] = [];
    for (const q of this.particles) {
      if (++q.age > q.life) continue;
      keep.push(q);
      const u = q.age / q.life;
      q.x += q.vx;
      q.y += q.vy;
      q.vx *= 0.995;
      q.vy *= 0.99;
      // A quarter of the way across the card, the fog starts to drift the way the wind blows
      if (drift && q.x > g.w * 0.25) {
        const ease = Math.min(1, (q.x - g.w * 0.25) / (g.w * 0.15));
        q.vx += drift.x * ease;
        q.vy += drift.y * ease;
      } else q.y += (g.top + g.rh / 2 - q.y) * 0.003;
      q.r = q.r0 + (q.rmax - q.r0) * Math.pow(u, 0.45);
      q.a = 0.04 * opacity * Math.min(1, u * 8) * Math.pow(1 - u, 1.6);
    }
    this.particles = keep.length > 900 ? keep.slice(-900) : keep;
  }

  private draw(on: boolean) {
    const { frame, back, over } = this.host;
    const g = this.g;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    for (const cv of [back, over]) {
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
    }
    const b = back.getContext("2d");
    const f = over.getContext("2d");
    if (!b || !f) return;
    for (const x of [b, f]) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.globalAlpha = 1;
      x.clearRect(0, 0, w, h);
    }
    if (!on || !g || !this.particles.length) return;
    const rgb = this.host.dark() ? "236,240,255" : "150,160,185";
    const port = this.host.port();
    const puff = (x: CanvasRenderingContext2D, q: Particle, a: number) => {
      const grad = x.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      grad.addColorStop(0, `rgba(${rgb},${a})`);
      grad.addColorStop(0.6, `rgba(${rgb},${a * 0.5})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = grad;
      x.beginPath();
      x.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      x.fill();
    };
    for (const q of this.particles) {
      if (!(q.a > 0.0015)) continue;
      puff(b, q, q.a);
      // From the port, the young fog is in front of it
      const u = q.age / q.life;
      if (port && u < 0.12) puff(f, q, q.a * 1.6 * (1 - u / 0.12));
    }
    // The cloud fades out just below the header
    b.globalCompositeOperation = "destination-in";
    const fade = b.createLinearGradient(0, g.top + g.rh - 14, 0, g.top + g.rh + 10);
    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    b.fillStyle = fade;
    b.fillRect(0, 0, w, h);
    b.globalCompositeOperation = "source-over";
    // A thin veil over the controls: the LEDs shine through but look fogged
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.globalAlpha = 0.3;
    f.drawImage(back, 0, 0);
    f.globalAlpha = 1;
    f.setTransform(dpr, 0, 0, dpr, 0, 0);
    // With an icon, the fog comes from behind it and its circle
    if (!port) {
      for (const x of [b, f]) {
        x.globalCompositeOperation = "destination-out";
        x.beginPath();
        x.arc(g.ox, g.oy, g.or, 0, Math.PI * 2);
        x.fill();
        x.globalCompositeOperation = "source-over";
      }
    }
  }

  // Light text under the fog gets a halo, or turns dark, as thick as the fog there
  private textOverFog(on: boolean) {
    const root = this.host.tileRoot();
    if (!root) return;
    const texts: [string, string][] = [[".primary", "--primary-text-color"], ['[slot="secondary"]', "--secondary-text-color"]];
    const mode = this.host.options().text;
    if (!on || !this.particles.length) {
      this.density = {};
      for (const [selector] of texts) {
        const el = root.querySelector<HTMLElement>(selector);
        if (el) {
          el.style.textShadow = "";
          el.style.color = "";
        }
      }
      return;
    }
    const lightText = textOn(this.host.frame, "--primary-text-color") === "#111";
    const f = this.host.frame.getBoundingClientRect();
    for (const [selector, variable] of texts) {
      const el = root.querySelector<HTMLElement>(selector);
      if (!el) continue;
      let d = 0;
      if (lightText) {
        const r = el.getBoundingClientRect();
        const y = r.top - f.top + r.height / 2;
        const width = Math.min(r.width, el.scrollWidth);
        for (let s = 0; s < 5; s++) {
          const x = r.left - f.left + (width * (s + 0.5)) / 5;
          for (const q of this.particles) {
            if (!q.a || !q.r) continue;
            const dd = Math.hypot(q.x - x, q.y - y) / q.r;
            if (dd < 1) d += q.a * (1 - dd * dd);
          }
        }
        d /= 2.5;
      }
      const smooth = (this.density[selector] ?? 0) * 0.85 + d * 0.15;
      this.density[selector] = smooth;
      const amount = Math.min(1, smooth * 4.5);
      if (amount < 0.02) {
        el.style.textShadow = "";
        el.style.color = "";
      } else if (mode === "color") {
        el.style.textShadow = "";
        el.style.color = `color-mix(in srgb, #1d2130 ${Math.round(amount * 100)}%, var(${variable}))`;
      } else {
        el.style.color = "";
        el.style.textShadow = `0 0 3px rgba(0,0,0,${(0.9 * amount).toFixed(2)}), 0 0 9px rgba(0,0,0,${(0.7 * amount).toFixed(2)})`;
      }
    }
  }
}
