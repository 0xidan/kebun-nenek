// One drawing interface, two backends — the same arrangement as any
// make.fun game that screenshots itself offline. The renderer speaks
// only through these methods; in the browser a CanvasG turns each call
// into a canvas operation, and the screenshot pipeline uses a Recorder
// that collects the very same calls as data and rasterises them. A
// screenshot is therefore a real render of the game's own drawing code.
//
// A fill is either a colour string or { grad: [top, bottom], y0, y1 }
// for a vertical gradient. Every call may carry an alpha in [0, 1].

export class Recorder {
  constructor() {
    this.commands = [];
  }
  #push(op, args) {
    this.commands.push({ op, ...args });
  }
  rect(x, y, w, h, fill, a = 1) { this.#push('rect', { x, y, w, h, fill, a }); }
  roundRect(x, y, w, h, r, fill, a = 1) { this.#push('roundRect', { x, y, w, h, r, fill, a }); }
  circle(x, y, r, fill, a = 1) { this.#push('circle', { x, y, r, fill, a }); }
  ellipse(x, y, rx, ry, fill, a = 1) { this.#push('ellipse', { x, y, rx, ry, fill, a }); }
  poly(pts, fill, a = 1) { this.#push('poly', { pts, fill, a }); }
  line(x0, y0, x1, y1, w, stroke, a = 1) { this.#push('line', { x0, y0, x1, y1, w, stroke, a }); }
  text(x, y, str, size, weight, fill, align = 'left', a = 1) {
    this.#push('text', { x, y, str, size, weight, fill, align, a });
  }
}

export class CanvasG {
  constructor(ctx) {
    this.ctx = ctx;
  }
  #fillStyle(fill) {
    if (typeof fill === 'string') return fill;
    const g = this.ctx.createLinearGradient(0, fill.y0 ?? 0, 0, fill.y1 ?? 0);
    g.addColorStop(0, fill.grad[0]);
    g.addColorStop(1, fill.grad[1]);
    return g;
  }
  #prep(fill, a) {
    this.ctx.globalAlpha = a;
    this.ctx.fillStyle = this.#fillStyle(fill);
  }
  rect(x, y, w, h, fill, a = 1) {
    this.#prep(fill, a);
    this.ctx.fillRect(x, y, w, h);
    this.ctx.globalAlpha = 1;
  }
  roundRect(x, y, w, h, r, fill, a = 1) {
    this.#prep(fill, a);
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w, h, r);
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }
  circle(x, y, r, fill, a = 1) {
    this.#prep(fill, a);
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }
  ellipse(x, y, rx, ry, fill, a = 1) {
    this.#prep(fill, a);
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }
  poly(pts, fill, a = 1) {
    this.#prep(fill, a);
    this.ctx.beginPath();
    this.ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) this.ctx.lineTo(pts[i][0], pts[i][1]);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }
  line(x0, y0, x1, y1, w, stroke, a = 1) {
    this.ctx.globalAlpha = a;
    this.ctx.strokeStyle = stroke;
    this.ctx.lineWidth = w;
    this.ctx.lineCap = 'round';
    this.ctx.beginPath();
    this.ctx.moveTo(x0, y0);
    this.ctx.lineTo(x1, y1);
    this.ctx.stroke();
    this.ctx.globalAlpha = 1;
  }
  text(x, y, str, size, weight, fill, align = 'left', a = 1) {
    this.ctx.globalAlpha = a;
    this.ctx.fillStyle = fill;
    this.ctx.font = `${weight} ${size}px 'Segoe UI', Arial, sans-serif`;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(str, x, y);
    this.ctx.globalAlpha = 1;
  }
}
