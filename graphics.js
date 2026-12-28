// graphics.js — Rendering module for Mycelium Planisphere

(function () {
  class GraphicsRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.stars = [];
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this._initStars(140);
    }

    _initStars(count) {
      this.stars = [];
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.5 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.6,
        });
      }
    }

    resize(width, height) {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = width;
      this.height = height;
      this.canvas.width = Math.floor(width * this.dpr);
      this.canvas.height = Math.floor(height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    render(state, time) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = state.cx;
      const cy = state.cy;
      const radius = state.planisphereRadius;

      // 1. Deep nocturnal background gradient
      const bg = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, Math.max(w, h) * 0.72);
      bg.addColorStop(0, "#10232b");
      bg.addColorStop(0.55, "#09141a");
      bg.addColorStop(1, "#04090d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 2. Twinkling background stars
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(210, 238, 232, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Rotating brass planisphere dial
      this._drawPlanisphere(ctx, cx, cy, radius, state.ringAngle, time);

      // 4. Pulse shockwave rings
      for (const wave of state.pulseWaves) {
        ctx.save();
        ctx.strokeStyle = `rgba(94, 242, 214, ${wave.alpha.toFixed(3)})`;
        ctx.lineWidth = 3 + wave.alpha * 5;
        ctx.shadowColor = "#5ef2d6";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(cx, cy, wave.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Connected mycelium hyphae links
      for (const edge of state.edges) {
        const a = state.nodes[edge.from];
        const b = state.nodes[edge.to];
        if (!a || !b) continue;
        this._drawHypha(ctx, a, b, edge.curve, edge.age, time, true);
      }

      // 6. Active drag tendril preview
      if (state.drag.active && state.drag.fromNode) {
        const from = state.drag.fromNode;
        const targetX = state.drag.x;
        const targetY = state.drag.y;
        const dist = Math.hypot(targetX - from.x, targetY - from.y);
        const canReach = dist <= state.maxLinkDistance;
        ctx.save();
        ctx.strokeStyle = canReach ? "rgba(94, 242, 214, 0.85)" : "rgba(255, 100, 120, 0.55)";
        ctx.lineWidth = canReach ? 2.6 : 1.8;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
        ctx.restore();

        // Reach halo around origin node
        ctx.save();
        ctx.strokeStyle = "rgba(94, 242, 214, 0.14)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(from.x, from.y, state.maxLinkDistance, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Nodes (core + spores)
      for (let i = 0; i < state.nodes.length; i++) {
        this._drawNode(ctx, state.nodes[i], time, state.drag.hoverNode === state.nodes[i]);
      }

      // 8. Creeping blight hazards
      for (const blight of state.blights) {
        this._drawBlight(ctx, blight, time);
      }

      // 9. Particles
      for (const p of state.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Floating score popups
      for (const pop of state.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.font = "700 15px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = pop.color;
        ctx.shadowColor = pop.color;
        ctx.shadowBlur = 10;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }

    _drawPlanisphere(ctx, cx, cy, radius, angle, time) {
      ctx.save();
      ctx.translate(cx, cy);

      // Subtle inner disk sheen
      const disk = ctx.createRadialGradient(0, 0, 10, 0, 0, radius);
      disk.addColorStop(0, "rgba(25, 58, 66, 0.28)");
      disk.addColorStop(0.75, "rgba(12, 28, 34, 0.2)");
      disk.addColorStop(1, "rgba(212, 176, 106, 0.08)");
      ctx.fillStyle = disk;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating astrolabe rings & degree ticks
      ctx.save();
      ctx.rotate(angle);

      const rings = [radius, radius * 0.72, radius * 0.44];
      rings.forEach((r, idx) => {
        ctx.strokeStyle = idx === 0 ? "rgba(212, 176, 106, 0.48)" : "rgba(212, 176, 106, 0.18)";
        ctx.lineWidth = idx === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Outer degree ticks
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const major = i % 6 === 0;
        const r1 = radius - (major ? 12 : 5);
        const r2 = radius + (major ? 4 : 0);
        ctx.strokeStyle = major ? "rgba(212, 176, 106, 0.65)" : "rgba(212, 176, 106, 0.22)";
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }

      // Faint cardinal meridians
      ctx.strokeStyle = "rgba(94, 242, 214, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -radius, Math.sin(a) * -radius);
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
      }

      // Slow counter-breathing inner rune arc
      ctx.strokeStyle = "rgba(94, 242, 214, 0.18)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.22, time * 0.2, time * 0.2 + Math.PI * 1.3);
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    _drawHypha(ctx, a, b, curveOffset, age, time) {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const sway = Math.sin(time * 2.2 + curveOffset * 0.1) * 4;
      const cpx = mx + nx * (curveOffset + sway);
      const cpy = my + ny * (curveOffset + sway);

      const glow = 0.55 + 0.35 * Math.sin(time * 3 + age * 2);

      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(94, 242, 214, ${(0.22 + glow * 0.25).toFixed(3)})`;
      ctx.lineWidth = 6.5;
      ctx.shadowColor = "#5ef2d6";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cpx, cpy, b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = "#b7fff0";
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cpx, cpy, b.x, b.y);
      ctx.stroke();

      // Traveling nutrient bead along the hypha
      const t = (time * 0.55 + age) % 1;
      const bx = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cpx + t * t * b.x;
      const by = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cpy + t * t * b.y;
      ctx.fillStyle = "#ffd479";
      ctx.beginPath();
      ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawNode(ctx, node, time, isHovered) {
      const pulse = Math.sin(time * 3.2 + node.phase) * 2.2;
      const r = node.radius + (isHovered ? 3 : 0);

      ctx.save();
      if (node.isCore) {
        // Core nexus
        const g = ctx.createRadialGradient(node.x, node.y, 2, node.x, node.y, r * 2.6 + pulse);
        g.addColorStop(0, "rgba(185, 255, 240, 0.95)");
        g.addColorStop(0.35, "rgba(94, 242, 214, 0.65)");
        g.addColorStop(1, "rgba(94, 242, 214, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.6 + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#e6fff9";
        ctx.strokeStyle = "#d4b06a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (node.connected) {
        // Connected glowing spore
        ctx.shadowColor = "#5ef2d6";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#5ef2d6";
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ecfffb";
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Unlinked nutrient spore (warm gold)
        const halo = r * 1.9 + pulse;
        const g = ctx.createRadialGradient(node.x, node.y, 1, node.x, node.y, halo);
        g.addColorStop(0, "rgba(255, 212, 121, 0.9)");
        g.addColorStop(0.45, "rgba(255, 212, 121, 0.28)");
        g.addColorStop(1, "rgba(255, 212, 121, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(node.x, node.y, halo, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffd479";
        ctx.strokeStyle = isHovered ? "#ffffff" : "#d4b06a";
        ctx.lineWidth = isHovered ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawBlight(ctx, b, time) {
      const wobble = Math.sin(time * 7 + b.phase) * 1.8;
      const r = b.radius + wobble;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(time * 1.4 + b.phase);

      ctx.shadowColor = "#ff5e78";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ff5e78";
      ctx.beginPath();
      const spikes = 6;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.62;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#2b0711";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  window.GraphicsRenderer = GraphicsRenderer;
})();
