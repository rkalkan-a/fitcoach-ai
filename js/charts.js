// svg bar and line charts for the dashboard
const Charts = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const W = 600;
  const H = 240;
  const PAD = { top: 16, right: 12, bottom: 30, left: 48 };

  // like el() but svg elements need createElementNS
  function svgEl(tag, attrs = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // rounds the y axis max up to a nice number
  function niceMax(value) {
    if (value <= 0) return 10;
    const power = 10 ** Math.floor(Math.log10(value));
    const steps = [1, 2, 2.5, 5, 10];
    return steps.find((step) => step * power >= value) * power;
  }

  // 1500 -> 1.5k
  function compact(value) {
    return value >= 1000 ? `${+(value / 1000).toFixed(1)}k` : String(Math.round(value));
  }

  // gridlines and y axis numbers
  function frame(container, label, max) {
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": label });
    const plotH = H - PAD.top - PAD.bottom;
    for (let i = 0; i <= 4; i++) {
      const y = PAD.top + plotH - (plotH * i) / 4;
      svg.append(
        svgEl("line", { class: "gridline", x1: PAD.left, x2: W - PAD.right, y1: y, y2: y }),
        svgEl("text", { x: PAD.left - 8, y: y + 4, "text-anchor": "end" }, compact((max * i) / 4))
      );
    }
    container.replaceChildren(svg);
    return { svg, plotH, plotW: W - PAD.left - PAD.right };
  }

  // ---- bar chart (weekly volume) ----
  function bar(container, data, label, unit = "") {
    const max = niceMax(Math.max(...data.map((d) => d.value)));
    const { svg, plotH, plotW } = frame(container, label, max);
    const slot = plotW / data.length;
    const width = Math.min(slot * 0.6, 48);

    data.forEach((d, i) => {
      const height = (d.value / max) * plotH;
      const x = PAD.left + slot * i + (slot - width) / 2;
      const rect = svgEl("rect", {
        class: i === data.length - 1 ? "bar bar-current" : "bar",
        x, y: PAD.top + plotH - height, width, height, rx: 4
      });
      rect.append(svgEl("title", {}, `Week of ${d.label}: ${Math.round(d.value).toLocaleString()}${unit}`));
      svg.append(rect, svgEl("text", { x: x + width / 2, y: H - 10, "text-anchor": "middle" }, d.label));
    });
  }

  // ---- line chart (strength over time) ----
  function line(container, data, label, unit = "") {
    const max = niceMax(Math.max(...data.map((d) => d.value)));
    const { svg, plotH, plotW } = frame(container, label, max);
    const step = data.length > 1 ? plotW / (data.length - 1) : 0;
    const point = (d, i) => ({
      x: data.length > 1 ? PAD.left + step * i : PAD.left + plotW / 2,
      y: PAD.top + plotH - (d.value / max) * plotH
    });
    const points = data.map(point);

    if (points.length > 1) {
      svg.append(svgEl("polyline", { class: "line", points: points.map((p) => `${p.x},${p.y}`).join(" ") }));
    }
    const every = Math.ceil(data.length / 6);
    points.forEach((p, i) => {
      const dot = svgEl("circle", { class: "dot", cx: p.x, cy: p.y, r: 5 });
      dot.append(svgEl("title", {}, `${data[i].label}: ${data[i].value}${unit}`));
      svg.append(dot);
      if (i % every === 0 || i === points.length - 1) {
        const anchor = i === 0 && points.length > 1 ? "start" : i === points.length - 1 && points.length > 1 ? "end" : "middle";
        svg.append(svgEl("text", { x: p.x, y: H - 10, "text-anchor": anchor }, data[i].label));
      }
    });
  }

  return { bar, line };
})();
