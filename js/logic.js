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

  function init() {
    document.getElementById('in-a').addEventListener('click', () => { a ^= 1; render(); });
    document.getElementById('in-b').addEventListener('click', () => { b ^= 1; render(); });
    document.getElementById('gate-select').addEventListener('change', render);
    render();
  }

  return { init, gates, evaluate, truthTable };
})();

if (typeof module !== 'undefined') module.exports = Logic;
