/* Hearth & Ledger — charts drawn in plain canvas code, no libraries.
   drawDonut renders spending by category; drawGroupedBars renders
   income vs spending across months. Both read their data from the
   caller and scale to the canvas they are given. */

function setupCanvas(canvas, heightCss) {
  var dpr = window.devicePixelRatio || 1;
  var width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  var height = heightCss || 260;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + "px";
  var ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx: ctx, width: width, height: height };
}

function drawDonut(canvas, slices, centerLabel, centerValue) {
  var box = setupCanvas(canvas, 260);
  var ctx = box.ctx;
  var cx = box.width / 2 - 70, cy = box.height / 2, r = Math.min(box.width, box.height) / 2 - 14;
  var total = slices.reduce(function (s, x) { return s + x.value; }, 0);
  if (total <= 0) {
    ctx.fillStyle = "#5c6b5a";
    ctx.font = "15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No spending recorded yet.", cx, cy);
    return;
  }
  var start = -Math.PI / 2;
  slices.forEach(function (s) {
    var angle = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    start += angle;
  });
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#22301f";
  ctx.font = "700 21px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(centerValue, cx, cy - 2);
  ctx.fillStyle = "#5c6b5a";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(centerLabel, cx, cy + 20);

  /* Legend, drawn beside the ring. */
  var lx = cx + r + 24, ly = 18;
  ctx.textAlign = "left";
  slices.forEach(function (s) {
    if (s.value <= 0) return;
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, ly - 9, 12, 12);
    ctx.fillStyle = "#22301f";
    ctx.font = "13px system-ui, sans-serif";
    var label = s.label + "  " + money0(s.value);
    ctx.fillText(label, lx + 18, ly + 2);
    ly += 24;
  });
}

function drawGroupedBars(canvas, rows, labelA, labelB) {
  var box = setupCanvas(canvas, 300);
  var ctx = box.ctx;
  var padL = 52, padB = 30, padT = 36, padR = 10;
  var plotW = box.width - padL - padR, plotH = box.height - padT - padB;
  var max = 0;
  rows.forEach(function (row) { max = Math.max(max, row.a, row.b); });
  max = Math.ceil(max / 1000) * 1000;
  if (max <= 0) max = 1000;

  ctx.strokeStyle = "#d8d2c4";
  ctx.fillStyle = "#5c6b5a";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "right";
  for (var g = 0; g <= 4; g++) {
    var y = padT + (plotH * g) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(box.width - padR, y);
    ctx.stroke();
    ctx.fillText("$" + Math.round((max * (4 - g)) / 4 / 100) / 10 + "k", padL - 8, y + 4);
  }

  var slot = plotW / rows.length;
  var barW = Math.min(30, (slot - 18) / 2);
  rows.forEach(function (row, i) {
    var x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
    var ha = (row.a / max) * plotH, hb = (row.b / max) * plotH;
    ctx.fillStyle = "#2f6b4f";
    ctx.fillRect(x0, padT + plotH - ha, barW, ha);
    ctx.fillStyle = "#d98e32";
    ctx.fillRect(x0 + barW + 6, padT + plotH - hb, barW, hb);
    ctx.fillStyle = "#22301f";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(row.label, padL + i * slot + slot / 2, box.height - 12);
  });

  /* Legend, top right. */
  ctx.textAlign = "left";
  ctx.font = "12px system-ui, sans-serif";
  var wB = ctx.measureText(labelB).width;
  var wA = ctx.measureText(labelA).width;
  var lx = box.width - padR - wB - wA - 52;
  ctx.fillStyle = "#2f6b4f";
  ctx.fillRect(lx, 8, 12, 12);
  ctx.fillStyle = "#22301f";
  ctx.fillText(labelA, lx + 18, 18);
  ctx.fillStyle = "#d98e32";
  ctx.fillRect(lx + 26 + wA, 8, 12, 12);
  ctx.fillStyle = "#22301f";
  ctx.fillText(labelB, lx + 44 + wA, 18);
}
