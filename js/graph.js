// Simple undirected graph: vertices + edge list, drawn in an SVG.
const Graph = (() => {
  const vertices = [];   // { id, x, y }
  const edges = [];      // [a, b] with a < b
  let selected = null;

  function addVertex(x, y) {
    vertices.push({ id: vertices.length, x, y });
  }

  function addEdge(a, b) {
    if (a === b) return;
    const [u, v] = a < b ? [a, b] : [b, a];
    if (!edges.some(([p, q]) => p === u && q === v)) edges.push([u, v]);
  }

  function neighbors(id) {
    return edges.filter(e => e.includes(id)).map(([a, b]) => (a === id ? b : a)).sort((a, b) => a - b);
  }

  function degree(id) { return neighbors(id).length; }

  function adjacencyMatrix() {
    const n = vertices.length;
    const m = Array.from({ length: n }, () => Array(n).fill(0));
    edges.forEach(([a, b]) => { m[a][b] = 1; m[b][a] = 1; });
    return m;
  }

  function bfs(start) {
    const seen = new Set([start]);
    const order = [];
    const queue = [start];
    while (queue.length) {
      const v = queue.shift();
      order.push(v);
      for (const w of neighbors(v)) {
        if (!seen.has(w)) { seen.add(w); queue.push(w); }
      }
    }
    return order;
  }

  // Number of connected components (repeated BFS).
  function components() {
    const seen = new Set();
    let count = 0;
    for (const v of vertices) {
      if (!seen.has(v.id)) { count++; bfs(v.id).forEach(x => seen.add(x)); }
    }
    return count;
  }

  function clear() { vertices.length = 0; edges.length = 0; selected = null; }

  // ---- rendering ----
  const NS = 'http://www.w3.org/2000/svg';
  let svg, visited = [];

  function render() {
    svg.innerHTML = '';
    edges.forEach(([a, b]) => {
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', vertices[a].x); line.setAttribute('y1', vertices[a].y);
      line.setAttribute('x2', vertices[b].x); line.setAttribute('y2', vertices[b].y);
      line.setAttribute('class', 'edge');
      svg.appendChild(line);
    });
    vertices.forEach(v => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'vertex' + (v.id === selected ? ' selected' : '') + (visited.includes(v.id) ? ' visited' : ''));
      g.dataset.id = v.id;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', v.x); c.setAttribute('cy', v.y); c.setAttribute('r', 16);
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', v.x); t.setAttribute('y', v.y);
      t.textContent = v.id;
      g.append(c, t);
      svg.appendChild(g);
    });
    renderInfo();
  }

  function renderInfo() {
    const degs = vertices.map(v => degree(v.id));
    const sum = degs.reduce((a, b) => a + b, 0);
    document.getElementById('graph-stats').innerHTML = `
      <li>|V| = ${vertices.length}</li>
      <li>|E| = ${edges.length}</li>
      <li>Sum of degrees = ${sum} (= 2|E|)</li>
      <li>Connected components = ${components()}</li>
      <li>Degrees: ${vertices.map(v => `${v.id}:${degs[v.id]}`).join(', ') || '-'}</li>`;
    const m = adjacencyMatrix();
    document.getElementById('graph-matrix').textContent =
      m.length ? '   ' + m.map((_, i) => i).join(' ') + '\n' + m.map((r, i) => `${i}: ${r.join(' ')}`).join('\n') : '(empty)';
  }

  function init() {
    svg = document.getElementById('graph-canvas');
    svg.addEventListener('click', e => {
      const g = e.target.closest('.vertex');
      if (!g) {
        const r = svg.getBoundingClientRect();
        addVertex(e.clientX - r.left, e.clientY - r.top);
        selected = null;
      } else {
        const id = Number(g.dataset.id);
        if (e.shiftKey) {
          visited = bfs(id);
          document.getElementById('graph-bfs').textContent = visited.join(' -> ');
        } else if (selected === null) {
          selected = id;
        } else {
          addEdge(selected, id);
          selected = null;
        }
      }
      render();
    });
    document.getElementById('graph-clear').addEventListener('click', () => {
      clear(); visited = [];
      document.getElementById('graph-bfs').textContent = '(shift+click a vertex)';
      render();
    });
    render();
  }

  return { init, addVertex, addEdge, neighbors, degree, adjacencyMatrix, bfs, components, clear };
})();

if (typeof module !== 'undefined') module.exports = Graph;
