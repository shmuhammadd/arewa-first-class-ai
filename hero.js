// Hero art: a slowly turning brain drawn as a network of points and links.
(function () {
  var canvas = document.getElementById('brain');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var pts = [];

  // Evenly spread n points on a lobe: an ellipsoid with folds, placed at (cx, cy, cz).
  function lobe(n, rx, ry, rz, cx, cy, cz, side) {
    for (var i = 0; i < n; i++) {
      var y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996323;
      var x = Math.cos(a) * r, z = Math.sin(a) * r;
      var fold = 1 + 0.07 * Math.sin(9 * x + 4 * y) * Math.sin(8 * z + 3 * y);
      var taper = 1 - 0.14 * z;                       // narrower at the front
      var px = x * rx * fold * taper, py = y * ry * fold * taper, pz = z * rz * fold;
      if (side && px * side < 0) px *= 0.3;            // flat inner face, so a groove shows between the halves
      if (py < 0) py *= 0.72;                          // flatter underside
      pts.push([px + cx, py + cy, pz + cz, Math.random() * 6.28]);
    }
  }
  lobe(250, 0.44, 0.56, 0.80, 0.25, 0.06, 0, 1);       // right half
  lobe(250, 0.44, 0.56, 0.80, -0.25, 0.06, 0, -1);     // left half
  lobe(90, 0.36, 0.20, 0.26, 0, -0.40, -0.50, 0);      // cerebellum, low at the back

  // Link each point to its three nearest neighbours.
  var links = [];
  pts.forEach(function (p, i) {
    var near = pts.map(function (q, j) {
      var dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2];
      return [dx * dx + dy * dy + dz * dz, j];
    }).sort(function (a, b) { return a[0] - b[0]; });
    for (var k = 1; k <= 3; k++) if (near[k][1] > i || k === 1) links.push([i, near[k][1]]);
  });

  var w = 0, h = 0, proj = pts.map(function () { return [0, 0, 0]; });
  function resize() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function draw(t) {
    var ang = t * 0.00018 + 0.9, ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(0.22), st = Math.sin(0.22);
    var size = Math.min(w, h) * 0.52;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], x = p[0] * ca + p[2] * sa, z = p[2] * ca - p[0] * sa;
      var y = p[1] * ct - z * st; z = p[1] * st + z * ct;
      var s = 3 / (3 + z);                             // perspective
      proj[i][0] = w / 2 + x * s * size; proj[i][1] = h / 2 - y * s * size; proj[i][2] = (1 - z) / 2; // 0 back, 1 front
    }
    ctx.lineWidth = 1;
    for (var k = 0; k < links.length; k++) {
      var a = proj[links[k][0]], b = proj[links[k][1]];
      ctx.strokeStyle = 'rgba(25,68,224,' + (0.05 + 0.3 * (a[2] + b[2]) / 2).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    for (i = 0; i < pts.length; i++) {
      var q = proj[i], pulse = Math.max(0, Math.sin(t * 0.0012 + pts[i][3] * 9)); // some points light up in turn
      var glow = pulse > 0.96 ? (pulse - 0.96) * 25 : 0;
      ctx.fillStyle = 'rgba(25,68,224,' + (0.18 + 0.6 * q[2]).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(q[0], q[1], (0.7 + 1.5 * q[2]) * (1 + glow), 0, 6.283); ctx.fill();
      if (glow) { ctx.fillStyle = 'rgba(25,68,224,' + (0.14 * glow).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], 7 * q[2] + 3, 0, 6.283); ctx.fill(); }
    }
  }

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, visible = true;
  function frame(t) { if (visible) draw(t); if (!still) requestAnimationFrame(frame); }
  window.addEventListener('resize', function () { resize(); if (still) draw(0); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  resize(); requestAnimationFrame(frame);
})();
