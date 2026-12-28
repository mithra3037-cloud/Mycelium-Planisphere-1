// graphics.js — Rendering module for Mycelium Planisphere (Fungal-Grove Fantasy Edition)

(function () {
  class GraphicsRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.stars = [];
      this.floatingSpores = [];
      this.mushrooms = [];
      this.crystals = [];
      this.roots = [];
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this._initStars(110);
      this._initFloatingSpores(65);
    }

    _initStars(count) {
      this.stars = [];
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random() * 0.78,
          r: 0.4 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.5,
          violet: Math.random() > 0.45,
        });
      }
    }

    _initFloatingSpores(count) {
      this.floatingSpores = [];
      const palette = ["#b088f9", "#5ef2d6", "#e0b3ff", "#7bdff2", "#ffd479"];
      for (let i = 0; i < count; i++) {
        this.floatingSpores.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 3.4,
          speedY: 0.008 + Math.random() * 0.022,
          swayAmp: 0.008 + Math.random() * 0.018,
          swayFreq: 0.4 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          color: palette[i % palette.length],
          depth: 0.35 + Math.random() * 0.65,
        });
      }
    }

    _buildGroveProps() {
      const w = this.width;
      const h = this.height;

      // Glowing mushrooms along the left/right cavern ledges and floor
      this.mushrooms = [
        { x: w * 0.06, y: h * 0.96, h: 68, capW: 34, tilt: 0.14, color: "#a870ff", glow: "rgba(168,112,255,0.45)" },
        { x: w * 0.11, y: h * 0.98, h: 46, capW: 24, tilt: 0.22, color: "#5ef2d6", glow: "rgba(94,242,214,0.42)" },
        { x: w * 0.16, y: h * 0.97, h: 32, capW: 16, tilt: -0.08, color: "#d18aff", glow: "rgba(209,138,255,0.4)" },
        { x: w * 0.84, y: h * 0.97, h: 36, capW: 18, tilt: 0.09, color: "#d18aff", glow: "rgba(209,138,255,0.4)" },
        { x: w * 0.89, y: h * 0.98, h: 52, capW: 27, tilt: -0.18, color: "#5ef2d6", glow: "rgba(94,242,214,0.42)" },
        { x: w * 0.94, y: h * 0.96, h: 74, capW: 38, tilt: -0.12, color: "#9d6bff", glow: "rgba(157,107,255,0.46)" },
        { x: w * 0.28, y: h * 0.99, h: 28, capW: 15, tilt: 0.12, color: "#7bdff2", glow: "rgba(123,223,242,0.35)" },
        { x: w * 0.72, y: h * 0.99, h: 30, capW: 16, tilt: -0.15, color: "#b088f9", glow: "rgba(176,136,249,0.38)" },
      ];

      // Purple amethyst crystal clusters
      this.crystals = [
        { x: w * 0.04, y: h * 0.95, s: 1.0, shards: [{ a: -0.35, h: 78, w: 18 }, { a: 0.05, h: 108, w: 22 }, { a: 0.42, h: 62, w: 15 }] },
        { x: w * 0.22, y: h * 0.98, s: 0.62, shards: [{ a: -0.28, h: 58, w: 14 }, { a: 0.18, h: 74, w: 16 }] },
        { x: w * 0.78, y: h * 0.98, s: 0.65, shards: [{ a: -0.22, h: 72, w: 16 }, { a: 0.28, h: 54, w: 13 }] },
        { x: w * 0.96, y: h * 0.95, s: 1.05, shards: [{ a: -0.44, h: 64, w: 15 }, { a: -0.06, h: 112, w: 24 }, { a: 0.34, h: 74, w: 17 }] },
      ];

      // Hanging magical roots arching from the upper cavern
      this.roots = [
        { x0: w * 0.0, y0: 0, cx1: w * 0.12, cy1: h * 0.18, x1: w * 0.19, y1: h * 0.34, thickness: 9 },
        { x0: w * 0.14, y0: 0, cx1: w * 0.09, cy1: h * 0.22, x1: w * 0.05, y1: h * 0.42, thickness: 6 },
        { x0: w * 1.0, y0: 0, cx1: w * 0.88, cy1: h * 0.19, x1: w * 0.81, y1: h * 0.35, thickness: 9 },
        { x0: w * 0.86, y0: 0, cx1: w * 0.91, cy1: h * 0.24, x1: w * 0.95, y1: h * 0.44, thickness: 6 },
        { x0: w * 0.26, y0: 0, cx1: w * 0.24, cy1: h * 0.09, x1: w * 0.28, y1: h * 0.16, thickness: 4 },
        { x0: w * 0.74, y0: 0, cx1: w * 0.76, cy1: h * 0.09, x1: w * 0.72, y1: h * 0.17, thickness: 4 },
      ];
    }

    resize(width, height) {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = width;
      this.height = height;
      this.canvas.width = Math.floor(width * this.dpr);
      this.canvas.height = Math.floor(height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._buildGroveProps();
    }

    render(state, time) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const cx = state.cx;
      const cy = state.cy;
      const radius = state.planisphereRadius;

      // 1. Deep dark blue & violet cavern sky/atmosphere (distinct chamber palette per level)
      const isLevel1 = state.cycle === 1;
      const isLevel2 = state.cycle === 2;
      const bg = ctx.createRadialGradient(cx, cy * 0.92, radius * 0.12, cx, cy, Math.max(w, h) * 0.82);
      if (isLevel1) {
        bg.addColorStop(0, "#1c2b56");
        bg.addColorStop(0.4, "#121a3f");
        bg.addColorStop(0.75, "#0a0e29");
        bg.addColorStop(1, "#050716");
      } else if (isLevel2) {
        bg.addColorStop(0, "#351654");
        bg.addColorStop(0.4, "#1e0d3d");
        bg.addColorStop(0.75, "#100726");
        bg.addColorStop(1, "#060312");
      } else {
        bg.addColorStop(0, "#241645");
        bg.addColorStop(0.38, "#151034");
        bg.addColorStop(0.72, "#0c0a24");
        bg.addColorStop(1, "#060412");
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft ambient violet/indigo volumetric mist behind the planisphere
      const mist = ctx.createRadialGradient(cx, h * 0.86, 20, cx, h * 0.82, Math.max(w * 0.52, 340));
      mist.addColorStop(0, "rgba(138, 86, 240, 0.22)");
      mist.addColorStop(0.45, "rgba(64, 48, 138, 0.12)");
      mist.addColorStop(1, "rgba(12, 10, 36, 0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, w, h);

      // 2. Twinkling celestial cavern glints
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const alpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = s.violet
          ? `rgba(196, 162, 255, ${alpha.toFixed(3)})`
          : `rgba(170, 224, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Layered cavern silhouette backdrops & arches
      this._drawCavernLayers(ctx, w, h, time);

      // 4. Magical hanging roots with faint glowing veins
      this._drawMagicalRoots(ctx, time);

      // 5. Purple amethyst crystal clusters
      this._drawCrystals(ctx, time);

      // 6. Glowing bioluminescent mushrooms
      this._drawMushrooms(ctx, time);

      // 7. Distant floating spores (behind planisphere)
      this._drawFloatingSpores(ctx, w, h, time, 0, 0.65);

      // 8. Rotating brass planisphere dial
      this._drawPlanisphere(ctx, cx, cy, radius, state.ringAngle, time);

      // 8b. Circular star-wheel mask with multiple rotating rings & constellation symbols
      this._drawStarWheelMask(
        ctx,
        cx,
        cy,
        radius,
        state.ringAngle,
        time,
        state.wheelFeedback || 0,
        state.wheelVelocity || 0,
        state.targetAngle || 0,
        Boolean(state.aligned),
        state.alignDiff || Math.PI,
        state.cycle === 2 ? state.targetAngle2 : null,
        Boolean(state.aligned2)
      );

      // 8c. Glowing sky portal when Level 1 objectives are completed
      if (state.portalOpen) {
        this._drawSkyPortal(ctx, cx, cy, radius * 0.42, time);
      }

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

      // 5. Connected mycelium hyphae links (brighten dynamically when rotating the wheel)
      const wheelBoost = state.wheelFeedback || 0;
      for (const edge of state.edges) {
        const a = state.nodes[edge.from];
        const b = state.nodes[edge.to];
        if (!a || !b) continue;
        this._drawHypha(ctx, a, b, edge.curve, edge.age, time, wheelBoost);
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

      // 11. Foreground floating spores for parallax depth
      this._drawFloatingSpores(ctx, w, h, time, 0.65, 1.01);
    }

    _drawCavernLayers(ctx, w, h, time) {
      // Far indigo rocky hills
      ctx.save();
      ctx.fillStyle = "rgba(18, 13, 46, 0.72)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.76);
      ctx.quadraticCurveTo(w * 0.16, h * 0.64, w * 0.34, h * 0.8);
      ctx.quadraticCurveTo(w * 0.5, h * 0.88, w * 0.68, h * 0.78);
      ctx.quadraticCurveTo(w * 0.85, h * 0.62, w, h * 0.75);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Upper distant stalactite canopy
      ctx.fillStyle = "rgba(13, 9, 34, 0.82)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.16);
      ctx.quadraticCurveTo(w * 0.82, h * 0.08, w * 0.66, h * 0.12);
      ctx.quadraticCurveTo(w * 0.5, h * 0.02, w * 0.34, h * 0.12);
      ctx.quadraticCurveTo(w * 0.18, h * 0.08, 0, h * 0.17);
      ctx.closePath();
      ctx.fill();

      // Subtle violet rim mist along the cavern floor
      const floorGlow = ctx.createLinearGradient(0, h * 0.78, 0, h);
      floorGlow.addColorStop(0, "rgba(96, 62, 180, 0)");
      floorGlow.addColorStop(0.6, `rgba(116, 72, 210, ${(0.12 + 0.04 * Math.sin(time * 0.8)).toFixed(3)})`);
      floorGlow.addColorStop(1, "rgba(10, 6, 26, 0.92)");
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      // Foreground dark stone ledges flanking left & right
      ctx.fillStyle = "#0b071e";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.84);
      ctx.quadraticCurveTo(w * 0.14, h * 0.9, w * 0.32, h * 0.97);
      ctx.lineTo(w * 0.42, h);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w, h * 0.84);
      ctx.quadraticCurveTo(w * 0.86, h * 0.9, w * 0.68, h * 0.97);
      ctx.lineTo(w * 0.58, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawMagicalRoots(ctx, time) {
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < this.roots.length; i++) {
        const r = this.roots[i];
        const sway = Math.sin(time * 0.7 + i) * 5;
        // Dark bark silhouette
        ctx.strokeStyle = "#161030";
        ctx.lineWidth = r.thickness;
        ctx.beginPath();
        ctx.moveTo(r.x0, r.y0);
        ctx.quadraticCurveTo(r.cx1 + sway * 0.5, r.cy1, r.x1 + sway, r.y1);
        ctx.stroke();

        // Magical glowing violet/cyan vein along the root
        ctx.strokeStyle = i % 2 === 0 ? "rgba(176, 136, 249, 0.45)" : "rgba(94, 242, 214, 0.38)";
        ctx.lineWidth = Math.max(1.2, r.thickness * 0.22);
        ctx.shadowColor = i % 2 === 0 ? "#b088f9" : "#5ef2d6";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(r.x0, r.y0);
        ctx.quadraticCurveTo(r.cx1 + sway * 0.5, r.cy1, r.x1 + sway, r.y1);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    _drawCrystals(ctx, time) {
      ctx.save();
      for (let c = 0; c < this.crystals.length; c++) {
        const cl = this.crystals[c];
        const pulse = 0.7 + 0.3 * Math.sin(time * 1.6 + c * 1.7);

        // Soft purple crystal aura
        const aura = ctx.createRadialGradient(cl.x, cl.y - 36 * cl.s, 4, cl.x, cl.y - 36 * cl.s, 92 * cl.s);
        aura.addColorStop(0, `rgba(176, 120, 255, ${(0.28 * pulse).toFixed(3)})`);
        aura.addColorStop(1, "rgba(110, 60, 200, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cl.x, cl.y - 36 * cl.s, 92 * cl.s, 0, Math.PI * 2);
        ctx.fill();

        for (const sh of cl.shards) {
          ctx.save();
          ctx.translate(cl.x, cl.y);
          ctx.rotate(sh.a);
          const h = sh.h * cl.s;
          const hw = (sh.w * cl.s) * 0.5;

          const grad = ctx.createLinearGradient(-hw, -h, hw, 0);
          grad.addColorStop(0, "#e2c3ff");
          grad.addColorStop(0.35, "#9c5ef0");
          grad.addColorStop(1, "#3b1d78");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-hw, 0);
          ctx.lineTo(-hw * 0.65, -h * 0.72);
          ctx.lineTo(0, -h);
          ctx.lineTo(hw * 0.7, -h * 0.7);
          ctx.lineTo(hw, 0);
          ctx.closePath();
          ctx.fill();

          // Bright facet highlight
          ctx.fillStyle = "rgba(255, 240, 255, 0.32)";
          ctx.beginPath();
          ctx.moveTo(0, -h);
          ctx.lineTo(-hw * 0.65, -h * 0.72);
          ctx.lineTo(-hw * 0.1, -h * 0.15);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    _drawMushrooms(ctx, time) {
      ctx.save();
      for (let i = 0; i < this.mushrooms.length; i++) {
        const m = this.mushrooms[i];
        const breathe = 0.8 + 0.2 * Math.sin(time * 2.1 + i * 1.3);

        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.tilt + Math.sin(time * 0.9 + i * 1.1) * 0.035);

        // Stem
        ctx.strokeStyle = "#3a2e68";
        ctx.lineWidth = Math.max(4, m.capW * 0.24);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(m.capW * 0.12, -m.h * 0.5, 0, -m.h);
        ctx.stroke();

        // Bioluminescent halo
        const halo = ctx.createRadialGradient(0, -m.h, 2, 0, -m.h, m.capW * 2.2 * breathe);
        halo.addColorStop(0, m.glow);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -m.h, m.capW * 2.2 * breathe, 0, Math.PI * 2);
        ctx.fill();

        // Glowing cap
        ctx.fillStyle = m.color;
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(0, -m.h, m.capW, m.capW * 0.55, 0, Math.PI, 0, false);
        ctx.quadraticCurveTo(0, -m.h + m.capW * 0.22, -m.capW, -m.h);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Luminous speckles on cap
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(-m.capW * 0.35, -m.h - m.capW * 0.22, Math.max(1.2, m.capW * 0.08), 0, Math.PI * 2);
        ctx.arc(m.capW * 0.28, -m.h - m.capW * 0.18, Math.max(1, m.capW * 0.07), 0, Math.PI * 2);
        ctx.arc(0, -m.h - m.capW * 0.36, Math.max(1.1, m.capW * 0.06), 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
      ctx.restore();
    }

    _drawFloatingSpores(ctx, w, h, time, minDepth, maxDepth) {
      ctx.save();
      for (let i = 0; i < this.floatingSpores.length; i++) {
        const s = this.floatingSpores[i];
        if (s.depth < minDepth || s.depth >= maxDepth) continue;
        const yNorm = (s.y - time * s.speedY * s.depth) % 1;
        const y = (yNorm < 0 ? yNorm + 1 : yNorm) * h;
        const x = (s.x + Math.sin(time * s.swayFreq + s.phase) * s.swayAmp) * w;
        const alpha = (0.28 + 0.42 * (0.5 + 0.5 * Math.sin(time * 2.2 + s.phase))) * s.depth;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10 * s.depth;
        ctx.beginPath();
        ctx.arc(x, y, s.r * s.depth, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawPlanisphere(ctx, cx, cy, radius, angle, time) {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer celestial halo for crisp center-screen visibility
      const outerHalo = ctx.createRadialGradient(0, 0, radius * 0.82, 0, 0, radius * 1.18);
      outerHalo.addColorStop(0, "rgba(176, 136, 249, 0.24)");
      outerHalo.addColorStop(0.55, "rgba(94, 242, 214, 0.12)");
      outerHalo.addColorStop(1, "rgba(12, 10, 36, 0)");
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Deep indigo & violet planisphere glass disk
      const disk = ctx.createRadialGradient(0, 0, 8, 0, 0, radius);
      disk.addColorStop(0, "rgba(56, 36, 108, 0.58)");
      disk.addColorStop(0.58, "rgba(24, 20, 68, 0.52)");
      disk.addColorStop(0.92, "rgba(16, 14, 48, 0.62)");
      disk.addColorStop(1, "rgba(212, 176, 106, 0.22)");
      ctx.fillStyle = disk;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating astrolabe rings, constellation symbols, star points & dormant hyphae pathways
      ctx.save();
      ctx.rotate(angle);

      // Concentric glowing brass & arcane rings
      const rings = [
        { r: radius, color: "rgba(212, 176, 106, 0.82)", width: 2.4, glow: "#d4b06a", blur: 14 },
        { r: radius * 0.88, color: "rgba(176, 136, 249, 0.42)", width: 1.2, glow: "#b088f9", blur: 8 },
        { r: radius * 0.72, color: "rgba(212, 176, 106, 0.36)", width: 1.4, glow: null, blur: 0 },
        { r: radius * 0.46, color: "rgba(94, 242, 214, 0.32)", width: 1.2, glow: "#5ef2d6", blur: 8 },
      ];
      rings.forEach((ring) => {
        ctx.save();
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.width;
        if (ring.glow) {
          ctx.shadowColor = ring.glow;
          ctx.shadowBlur = ring.blur;
        }
        ctx.beginPath();
        ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Outer degree ticks
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const major = i % 6 === 0;
        const r1 = radius - (major ? 14 : 6);
        const r2 = radius + (major ? 4 : 0);
        ctx.strokeStyle = major ? "rgba(255, 224, 152, 0.85)" : "rgba(212, 176, 106, 0.32)";
        ctx.lineWidth = major ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }

      // Constellation symbols around the outer brass band
      const symbols = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
      ctx.save();
      ctx.font = `${Math.max(11, Math.round(radius * 0.068))}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 224, 156, 0.82)";
      ctx.shadowColor = "#ffd479";
      ctx.shadowBlur = 8;
      for (let i = 0; i < symbols.length; i++) {
        const a = (i / symbols.length) * Math.PI * 2 + Math.PI / 12;
        const sr = radius * 0.94;
        const sx = Math.cos(a) * sr;
        const sy = Math.sin(a) * sr;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillText(symbols[i], 0, 0);
        ctx.restore();
      }
      ctx.restore();

      // Interconnected dormant hyphae pathways etched across the planisphere
      const webNodes = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        webNodes.push({ x: Math.cos(a) * radius * 0.46, y: Math.sin(a) * radius * 0.46 });
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.14;
        webNodes.push({ x: Math.cos(a) * radius * 0.72, y: Math.sin(a) * radius * 0.72 });
      }

      ctx.save();
      const webPulse = 0.22 + 0.12 * Math.sin(time * 1.4);
      ctx.strokeStyle = `rgba(176, 136, 249, ${webPulse.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.shadowColor = "#b088f9";
      ctx.shadowBlur = 6;
      // Inner ring hyphae connections
      for (let i = 0; i < 8; i++) {
        const p1 = webNodes[i];
        const p2 = webNodes[(i + 1) % 8];
        const mx = (p1.x + p2.x) * 0.42;
        const my = (p1.y + p2.y) * 0.42;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(p1.x * 0.52 - p1.y * 0.12, p1.y * 0.52 + p1.x * 0.12, p1.x, p1.y);
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(mx, my, p2.x, p2.y);
        ctx.stroke();
      }
      // Cross-ring mycelial bridges to outer star points
      for (let i = 0; i < 12; i++) {
        const outer = webNodes[8 + i];
        const inner = webNodes[Math.floor((i * 8) / 12) % 8];
        const nextOuter = webNodes[8 + ((i + 1) % 12)];
        ctx.beginPath();
        ctx.moveTo(inner.x, inner.y);
        ctx.quadraticCurveTo(
          (inner.x + outer.x) * 0.52,
          (inner.y + outer.y) * 0.52,
          outer.x,
          outer.y
        );
        if (i % 2 === 0) {
          ctx.moveTo(outer.x, outer.y);
          ctx.lineTo(nextOuter.x, nextOuter.y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Glowing star points at every web intersection
      ctx.save();
      for (let i = 0; i < webNodes.length; i++) {
        const pt = webNodes[i];
        const twinkle = 0.55 + 0.45 * Math.sin(time * 2.4 + i * 1.1);
        const r = (i < 8 ? 2.6 : 3.2) * (0.85 + 0.2 * twinkle);
        ctx.fillStyle = i % 2 === 0 ? "#a9f9ea" : "#e5ccff";
        ctx.shadowColor = i % 2 === 0 ? "#5ef2d6" : "#b088f9";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Slow counter-breathing inner rune arc
      ctx.strokeStyle = "rgba(94, 242, 214, 0.32)";
      ctx.lineWidth = 1.6;
      ctx.shadowColor = "#5ef2d6";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.22, time * 0.25, time * 0.25 + Math.PI * 1.35);
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    _drawSkyPortal(ctx, cx, cy, r, time) {
      ctx.save();
      ctx.translate(cx, cy);

      const pulse = 1 + 0.08 * Math.sin(time * 4.5);
      const portalR = r * pulse;

      // Outer sky-portal glow
      const halo = ctx.createRadialGradient(0, 0, portalR * 0.1, 0, 0, portalR * 2.1);
      halo.addColorStop(0, "rgba(180, 255, 245, 0.92)");
      halo.addColorStop(0.35, "rgba(94, 242, 214, 0.55)");
      halo.addColorStop(0.68, "rgba(176, 136, 249, 0.32)");
      halo.addColorStop(1, "rgba(16, 12, 48, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, portalR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Swirling energy rings
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(time * (1.8 + i * 0.7) * (i % 2 === 0 ? 1 : -1));
        ctx.strokeStyle = i === 1 ? "rgba(255, 212, 121, 0.85)" : "rgba(140, 255, 240, 0.85)";
        ctx.lineWidth = 2.4 - i * 0.4;
        ctx.shadowColor = i === 1 ? "#ffd479" : "#5ef2d6";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, portalR * (0.95 - i * 0.22), 0, Math.PI * 1.45);
        ctx.stroke();
        ctx.restore();
      }

      // Luminous portal core
      const core = ctx.createRadialGradient(0, 0, 2, 0, 0, portalR * 0.65);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.55, "#7af6e4");
      core.addColorStop(1, "rgba(155, 110, 255, 0.2)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, portalR * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawStarWheelMask(
      ctx,
      cx,
      cy,
      radius,
      angle,
      time,
      feedback = 0,
      velocity = 0,
      targetAngle = 0,
      aligned = false,
      alignDiff = Math.PI,
      targetAngle2 = null,
      aligned2 = false
    ) {
      ctx.save();
      ctx.translate(cx, cy);

      const outerR = radius * 1.12;
      const midR = radius * 1.05;
      const innerR = radius * 0.99;

      // 1. Translucent star-wheel outer mask ring (frames the planisphere cleanly)
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
      const maskGrad = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
      maskGrad.addColorStop(0, "rgba(20, 14, 52, 0.72)");
      maskGrad.addColorStop(0.5, `rgba(38, 22, 86, ${(0.62 + feedback * 0.16).toFixed(3)})`);
      maskGrad.addColorStop(1, "rgba(12, 8, 34, 0.85)");
      ctx.fillStyle = maskGrad;
      ctx.fill();
      ctx.restore();

      // 2. Glowing outer & inner mask borders (intensify while rotating)
      [
        { r: outerR, color: feedback > 0.1 ? "rgba(255, 224, 152, 0.98)" : "rgba(212, 176, 106, 0.9)", width: 2.2 + feedback * 1.1, glow: "#d4b06a", blur: 16 + feedback * 14 },
        { r: midR, color: `rgba(176, 136, 249, ${(0.55 + feedback * 0.35).toFixed(3)})`, width: 1.2 + feedback * 0.6, glow: "#b088f9", blur: 10 + feedback * 10 },
        { r: innerR, color: feedback > 0.1 ? "rgba(140, 255, 232, 0.95)" : "rgba(94, 242, 214, 0.72)", width: 1.8 + feedback * 0.9, glow: "#5ef2d6", blur: 12 + feedback * 12 },
      ].forEach((b) => {
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width;
        ctx.shadowColor = b.glow;
        ctx.shadowBlur = b.blur;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 2b. Directional motion arcs when the wheel is actively rotating
      if (feedback > 0.06) {
        const dir = velocity >= 0 ? 1 : -1;
        ctx.save();
        ctx.strokeStyle = `rgba(94, 242, 214, ${(feedback * 0.55).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = "#5ef2d6";
        ctx.shadowBlur = 14;
        for (let i = 0; i < 4; i++) {
          const base = angle + (i * Math.PI) / 2;
          const start = dir > 0 ? base - 0.36 * feedback : base;
          const end = dir > 0 ? base : base + 0.36 * feedback;
          ctx.beginPath();
          ctx.arc(0, 0, outerR + 6, start, end);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Counter-rotating mid star-pattern ring
      ctx.save();
      ctx.rotate(-angle * 0.55 + time * 0.04);
      const starCount = 24;
      for (let i = 0; i < starCount; i++) {
        const a = (i / starCount) * Math.PI * 2;
        const sx = Math.cos(a) * midR;
        const sy = Math.sin(a) * midR;
        const major = i % 3 === 0;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 2.8 + i);
        const sr = major ? 4.2 : 2.1;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = major
          ? `rgba(255, 224, 152, ${twinkle.toFixed(3)})`
          : `rgba(176, 136, 249, ${(twinkle * 0.9).toFixed(3)})`;
        ctx.shadowColor = major ? "#ffd479" : "#b088f9";
        ctx.shadowBlur = major ? 12 : 7;

        // 4-point diamond star
        ctx.beginPath();
        ctx.moveTo(0, -sr);
        ctx.lineTo(sr * 0.36, -sr * 0.36);
        ctx.lineTo(sr, 0);
        ctx.lineTo(sr * 0.36, sr * 0.36);
        ctx.lineTo(0, sr);
        ctx.lineTo(-sr * 0.36, sr * 0.36);
        ctx.lineTo(-sr, 0);
        ctx.lineTo(-sr * 0.36, -sr * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Delicate constellation connector arcs along the wheel
      ctx.strokeStyle = "rgba(255, 212, 121, 0.24)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a0 = (i / 6) * Math.PI * 2 + 0.12;
        const a1 = a0 + 0.32;
        ctx.beginPath();
        ctx.arc(0, 0, midR, a0, a1);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Slow outer compass pointers (N/E/S/W) with glowing brass tips
      ctx.save();
      ctx.rotate(angle * 0.18);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = "rgba(255, 224, 152, 0.92)";
        ctx.shadowColor = "#ffd479";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(outerR + 10, 0);
        ctx.lineTo(outerR - 6, -5.5);
        ctx.lineTo(outerR - 2, 0);
        ctx.lineTo(outerR - 6, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 5. Target Constellation Alignment Marker & Match Glow
      const nearMatch = Math.max(0, 1 - alignDiff / 0.65);
      const markerColor = aligned ? "#5ef2d6" : "#ffd479";
      ctx.save();
      ctx.rotate(targetAngle - angle * 0.0);
      ctx.strokeStyle = markerColor;
      ctx.fillStyle = markerColor;
      ctx.shadowColor = markerColor;
      ctx.shadowBlur = aligned ? 24 : 12 + nearMatch * 12;
      ctx.lineWidth = aligned ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 14, -0.1, 0.1);
      ctx.stroke();

      // Target diamond beacon at the outer rim
      ctx.translate(outerR + 14, 0);
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(0, -6);
      ctx.lineTo(-7, 0);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Secondary target beacon for Level 2 dual-lane matching
      if (targetAngle2 !== null) {
        const marker2Color = aligned2 ? "#5ef2d6" : "#b088f9";
        ctx.save();
        ctx.rotate(targetAngle2);
        ctx.strokeStyle = marker2Color;
        ctx.fillStyle = marker2Color;
        ctx.shadowColor = marker2Color;
        ctx.shadowBlur = aligned2 ? 24 : 14;
        ctx.lineWidth = aligned2 ? 3 : 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.88, -0.1, 0.1);
        ctx.stroke();

        ctx.translate(radius * 0.88, 0);
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(0, -5);
        ctx.lineTo(-6, 0);
        ctx.lineTo(0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Fixed top indicator showing current wheel pointer
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = aligned ? "#5ef2d6" : "#e5ccff";
      ctx.shadowColor = aligned ? "#5ef2d6" : "#b088f9";
      ctx.shadowBlur = aligned ? 22 : 10;
      ctx.beginPath();
      ctx.moveTo(innerR + 2, 0);
      ctx.lineTo(outerR - 2, -5);
      ctx.lineTo(outerR - 2, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    _drawHypha(ctx, a, b, curveOffset, age, time, wheelBoost = 0) {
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

      const glow = 0.65 + 0.35 * Math.sin(time * 3 + age * 2);
      const auraAlpha = Math.min(0.92, 0.3 + glow * 0.28 + wheelBoost * 0.34);

      ctx.save();
      ctx.lineCap = "round";

      // Wide outer bioluminescent aura (shifts brighter cyan-gold when wheel rotates)
      ctx.strokeStyle =
        wheelBoost > 0.1
          ? `rgba(128, 255, 232, ${auraAlpha.toFixed(3)})`
          : `rgba(94, 242, 214, ${auraAlpha.toFixed(3)})`;
      ctx.lineWidth = 7 + wheelBoost * 4.5;
      ctx.shadowColor = wheelBoost > 0.1 ? "#80ffe8" : "#5ef2d6";
      ctx.shadowBlur = 16 + wheelBoost * 16;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cpx, cpy, b.x, b.y);
      ctx.stroke();

      // Secondary violet-cyan core edge for crisp contrast against dark cavern
      ctx.strokeStyle = wheelBoost > 0.1 ? "#fff4c2" : "#c8fff3";
      ctx.lineWidth = 2.4 + wheelBoost * 1.1;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cpx, cpy, b.x, b.y);
      ctx.stroke();

      // Traveling nutrient beads along the hypha (faster when wheel rotates)
      const beadSpeed = 0.55 + wheelBoost * 0.9;
      for (let i = 0; i < (wheelBoost > 0.15 ? 2 : 1); i++) {
        const t = (time * beadSpeed + age + i * 0.5) % 1;
        const bx = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cpx + t * t * b.x;
        const by = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cpy + t * t * b.y;
        ctx.fillStyle = wheelBoost > 0.15 ? "#ffffff" : "#ffd479";
        ctx.shadowColor = "#ffd479";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(bx, by, 2.8 + wheelBoost * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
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
      } else if (node.isHazard) {
        // Dormant spore obstacle with glowing warning halo & caution ring
        const warn = 0.65 + 0.35 * Math.sin(time * 5.2 + node.phase);
        const halo = r * 2.2 + pulse;
        const g = ctx.createRadialGradient(node.x, node.y, 2, node.x, node.y, halo);
        g.addColorStop(0, `rgba(255, 76, 112, ${(0.8 * warn).toFixed(3)})`);
        g.addColorStop(0.5, `rgba(176, 40, 120, ${(0.3 * warn).toFixed(3)})`);
        g.addColorStop(1, "rgba(255, 76, 112, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(node.x, node.y, halo, 0, Math.PI * 2);
        ctx.fill();

        // Dashed warning ring
        ctx.strokeStyle = `rgba(255, 94, 120, ${(node.triggered ? 0.25 : 0.72 * warn).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Spiky dormant spore core
        ctx.translate(node.x, node.y);
        ctx.rotate(time * 0.6 + node.phase);
        ctx.fillStyle = node.triggered ? "#5c2638" : "#ff4d72";
        ctx.shadowColor = "#ff4d72";
        ctx.shadowBlur = node.triggered ? 4 : 16;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const rad = i % 2 === 0 ? r * 1.1 : r * 0.58;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#2b0714";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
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
