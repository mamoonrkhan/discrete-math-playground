// Basic logic gates and truth-table helpers.
const Logic = (() => {
  const gates = {
    AND:  { fn: (a, b) => a & b,        expr: 'A · B',      arity: 2 },
    OR:   { fn: (a, b) => a | b,        expr: 'A + B',      arity: 2 },
    NOT:  { fn: (a) => a ^ 1,           expr: '¬A',         arity: 1 },
    NAND: { fn: (a, b) => (a & b) ^ 1,  expr: '¬(A · B)',   arity: 2 },
    NOR:  { fn: (a, b) => (a | b) ^ 1,  expr: '¬(A + B)',   arity: 2 },
    XOR:  { fn: (a, b) => a ^ b,        expr: 'A ⊕ B',      arity: 2 },
    XNOR: { fn: (a, b) => (a ^ b) ^ 1,  expr: '¬(A ⊕ B)',   arity: 2 },
  };

  function evaluate(name, a, b) { return gates[name].fn(a, b); }

  function truthTable(name) {
    const rows = [];
    if (gates[name].arity === 1) {
      for (const a of [0, 1]) rows.push({ a, out: evaluate(name, a) });
    } else {
      for (const a of [0, 1]) for (const b of [0, 1]) rows.push({ a, b, out: evaluate(name, a, b) });
    }
    return rows;
  }

  // Half adder: two bits in, sum and carry out.
  function halfAdder(a, b) {
    return { sum: evaluate('XOR', a, b), carry: evaluate('AND', a, b) };
  }

  // Full adder: two half adders, then OR the two carries.
  function fullAdder(a, b, cin) {
    const h1 = halfAdder(a, b);
    const h2 = halfAdder(h1.sum, cin);
    return { sum: h2.sum, carry: evaluate('OR', h1.carry, h2.carry), s1: h1.sum, c1: h1.carry, c2: h2.carry };
  }

  // ---- UI ----
  const NS = 'http://www.w3.org/2000/svg';
  let a = 0, b = 0;

  function el(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function drawGate(name, out) {
    const svg = document.getElementById('gate-canvas');
    svg.innerHTML = '';
    const unary = gates[name].arity === 1;
    // input wires
    svg.appendChild(el('line', { x1: 10, y1: unary ? 80 : 55, x2: 110, y2: unary ? 80 : 55, class: 'wire' + (a ? ' on' : '') }));
    if (!unary) svg.appendChild(el('line', { x1: 10, y1: 105, x2: 110, y2: 105, class: 'wire' + (b ? ' on' : '') }));
    // output wire
    svg.appendChild(el('line', { x1: 210, y1: 80, x2: 310, y2: 80, class: 'wire' + (out ? ' on' : '') }));
    // body: simple box labelled with gate name
    svg.appendChild(el('rect', { x: 110, y: 35, width: 100, height: 90, rx: 10, class: 'gate-body' }));
    const t = el('text', { x: 160, y: 85, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 'bold' });
    t.textContent = name;
    svg.appendChild(t);
  }

  function render() {
    const name = document.getElementById('gate-select').value;
    const unary = gates[name].arity === 1;
    const out = evaluate(name, a, b);

    const btnA = document.getElementById('in-a');
    const btnB = document.getElementById('in-b');
    btnA.textContent = `A = ${a}`; btnA.classList.toggle('on', !!a);
    btnB.textContent = `B = ${b}`; btnB.classList.toggle('on', !!b);
    btnB.style.display = unary ? 'none' : '';

    const outEl = document.getElementById('gate-output');
    outEl.textContent = `Output = ${out}`;
    outEl.classList.toggle('on', !!out);

    const rows = truthTable(name);
    document.getElementById('truth-table').innerHTML =
      `<tr><th>A</th>${unary ? '' : '<th>B</th>'}<th>Out</th></tr>` +
      rows.map(r => {
        const cur = r.a === a && (unary || r.b === b);
        return `<tr class="${cur ? 'current' : ''}"><td>${r.a}</td>${unary ? '' : `<td>${r.b}</td>`}<td>${r.out}</td></tr>`;
      }).join('');

    document.getElementById('gate-expr').textContent = `Out = ${gates[name].expr}`;
    drawGate(name, out);
  }

  // ---- half adder UI ----
  let ha = { a: 0, b: 0 };

  function wire(svg, points, on) {
    svg.appendChild(el('polyline', { points, fill: 'none', class: 'wire' + (on ? ' on' : '') }));
  }

  function box(svg, x, y, label, w = 80, h = 50) {
    svg.appendChild(el('rect', { x, y, width: w, height: h, rx: 8, class: 'gate-body' }));
    const t = el('text', { x: x + w / 2, y: y + h / 2 + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold' });
    t.textContent = label;
    svg.appendChild(t);
  }

  function label(svg, x, y, text) {
    const t = el('text', { x, y, 'font-size': 13 });
    t.textContent = text;
    svg.appendChild(t);
  }

  function drawHalfAdder(a, b, sum, carry) {
    const svg = document.getElementById('ha-canvas');
    svg.innerHTML = '';
    // A splits to both gates (top input of each), B splits to both (bottom input of each)
    wire(svg, '30,50 140,50', a);
    wire(svg, '90,50 90,135 140,135', a);
    wire(svg, '30,150 60,150 60,75 140,75', b);
    wire(svg, '60,150 140,150', b);
    svg.appendChild(el('circle', { cx: 90, cy: 50, r: 4, fill: '#555' }));
    svg.appendChild(el('circle', { cx: 60, cy: 150, r: 4, fill: '#555' }));
    box(svg, 140, 37, 'XOR');
    box(svg, 140, 118, 'AND');
    wire(svg, '220,62 300,62', sum);
    wire(svg, '220,143 300,143', carry);
    label(svg, 8, 54, 'A');
    label(svg, 8, 154, 'B');
    label(svg, 306, 66, 'Sum');
    label(svg, 306, 147, 'Carry');
  }

  function renderHalfAdder() {
    const { a, b } = ha;
    const { sum, carry } = halfAdder(a, b);
    const btnA = document.getElementById('ha-a');
    const btnB = document.getElementById('ha-b');
    btnA.textContent = `A = ${a}`; btnA.classList.toggle('on', !!a);
    btnB.textContent = `B = ${b}`; btnB.classList.toggle('on', !!b);

    document.getElementById('ha-output').textContent = `Sum = ${sum}, Carry = ${carry}`;
    document.getElementById('ha-binary').textContent = `${a} + ${b} = ${carry}${sum} (binary) = ${a + b} (decimal)`;

    const rows = [];
    for (const x of [0, 1]) for (const y of [0, 1]) rows.push({ x, y, ...halfAdder(x, y) });
    document.getElementById('ha-table').innerHTML =
      '<tr><th>A</th><th>B</th><th>Sum</th><th>Carry</th></tr>' +
      rows.map(r => `<tr class="${r.x === a && r.y === b ? 'current' : ''}"><td>${r.x}</td><td>${r.y}</td><td>${r.sum}</td><td>${r.carry}</td></tr>`).join('');

    drawHalfAdder(a, b, sum, carry);
  }

  // ---- full adder UI ----
  let fa = { a: 0, b: 0, c: 0 };

  function drawFullAdder(a, b, cin, r) {
    const svg = document.getElementById('fa-canvas');
    svg.innerHTML = '';
    // inputs
    wire(svg, '30,40 80,40', a);
    wire(svg, '30,80 80,80', b);
    wire(svg, '30,185 220,185', cin);
    // half adder 1 -> S1 down into half adder 2, C1 across to the OR gate
    wire(svg, '160,45 190,45 190,145 220,145', r.s1);
    wire(svg, '160,80 340,80', r.c1);
    // half adder 2 -> Sum out, C2 up to the OR gate
    wire(svg, '300,150 450,150', r.sum);
    wire(svg, '300,185 320,185 320,105 340,105', r.c2);
    // OR -> Cout
    wire(svg, '400,92 450,92', r.carry);
    box(svg, 80, 25, 'HA 1', 80, 70);
    box(svg, 220, 130, 'HA 2', 80, 70);
    box(svg, 340, 65, 'OR', 60, 55);
    label(svg, 8, 44, 'A');
    label(svg, 8, 84, 'B');
    label(svg, 2, 189, 'Cin');
    label(svg, 194, 100, 'S1');
    label(svg, 250, 74, 'C1');
    label(svg, 324, 170, 'C2');
    label(svg, 455, 154, 'Sum');
    label(svg, 455, 96, 'Cout');
  }

  function renderFullAdder() {
    const { a, b, c } = fa;
    const r = fullAdder(a, b, c);
    [['fa-a', 'A', a], ['fa-b', 'B', b], ['fa-c', 'Cin', c]].forEach(([id, name, v]) => {
      const btn = document.getElementById(id);
      btn.textContent = `${name} = ${v}`; btn.classList.toggle('on', !!v);
    });

    document.getElementById('fa-output').textContent = `Sum = ${r.sum}, Cout = ${r.carry}`;
    document.getElementById('fa-binary').textContent = `${a} + ${b} + ${c} = ${r.carry}${r.sum} (binary) = ${a + b + c} (decimal)`;

    const rows = [];
    for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) rows.push({ x, y, z, ...fullAdder(x, y, z) });
    document.getElementById('fa-table').innerHTML =
      '<tr><th>A</th><th>B</th><th>Cin</th><th>Sum</th><th>Cout</th></tr>' +
      rows.map(q => `<tr class="${q.x === a && q.y === b && q.z === c ? 'current' : ''}"><td>${q.x}</td><td>${q.y}</td><td>${q.z}</td><td>${q.sum}</td><td>${q.carry}</td></tr>`).join('');

    drawFullAdder(a, b, c, r);
  }

  function init() {
    document.getElementById('fa-a').addEventListener('click', () => { fa.a ^= 1; renderFullAdder(); });
    document.getElementById('fa-b').addEventListener('click', () => { fa.b ^= 1; renderFullAdder(); });
    document.getElementById('fa-c').addEventListener('click', () => { fa.c ^= 1; renderFullAdder(); });
    renderFullAdder();
    document.getElementById('ha-a').addEventListener('click', () => { ha.a ^= 1; renderHalfAdder(); });
    document.getElementById('ha-b').addEventListener('click', () => { ha.b ^= 1; renderHalfAdder(); });
    renderHalfAdder();
    document.getElementById('in-a').addEventListener('click', () => { a ^= 1; render(); });
    document.getElementById('in-b').addEventListener('click', () => { b ^= 1; render(); });
    document.getElementById('gate-select').addEventListener('change', render);
    render();
  }

  return { init, gates, evaluate, truthTable, halfAdder, fullAdder };
})();

if (typeof module !== 'undefined') module.exports = Logic;
