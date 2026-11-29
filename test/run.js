const assert = require('assert');
const Graph = require('../js/graph.js');
const Logic = require('../js/logic.js');

// Logic gates
const expected = {
  AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0],
  NOR: [1, 0, 0, 0], XOR: [0, 1, 1, 0], XNOR: [1, 0, 0, 1],
};
for (const [name, outs] of Object.entries(expected)) {
  assert.deepStrictEqual(Logic.truthTable(name).map(r => r.out), outs, name);
}
assert.deepStrictEqual(Logic.truthTable('NOT').map(r => r.out), [1, 0]);

// Half adder: a + b = (carry, sum)
for (const a of [0, 1]) for (const b of [0, 1]) {
  const { sum, carry } = Logic.halfAdder(a, b);
  assert.strictEqual(carry * 2 + sum, a + b, `half adder ${a}+${b}`);
}

// Full adder: a + b + cin = (carry, sum)
for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) {
  const { sum, carry } = Logic.fullAdder(a, b, c);
  assert.strictEqual(carry * 2 + sum, a + b + c, `full adder ${a}+${b}+${c}`);
}

// Ripple-carry adder: every pair of 4-bit numbers
for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
  const r = Logic.rippleCarryAdder(Logic.toBits(a, 4), Logic.toBits(b, 4));
  assert.strictEqual(Logic.fromBits([...r.sum, r.cout]), a + b, `ripple ${a}+${b}`);
}

// Graph: path 0-1-2 plus isolated vertex 3
[0, 1, 2, 3].forEach(i => Graph.addVertex(i * 10, 0));
Graph.addEdge(0, 1); Graph.addEdge(1, 2); Graph.addEdge(2, 1); // duplicate ignored
assert.strictEqual(Graph.degree(1), 2);
assert.deepStrictEqual(Graph.bfs(0), [0, 1, 2]);
assert.strictEqual(Graph.components(), 2);
assert.deepStrictEqual(Graph.adjacencyMatrix()[0], [0, 1, 0, 0]);

console.log('All tests passed.');
