# Discrete Math Playground

A very small, dependency-free web page for poking at a few discrete math ideas.

> This repo was originally created for a real-estate analyzer idea that never got off the ground. It has been repurposed for this project.

## Features

**Graphs**
- Click to add vertices, click two vertices to connect them with an edge
- Live stats: |V|, |E|, degree of each vertex, the handshake lemma (sum of degrees = 2|E|), connected components
- Adjacency matrix
- Breadth-first search order (shift+click a starting vertex)

**Logic gates**
- AND, OR, NOT, NAND, NOR, XOR, XNOR
- Toggle inputs and watch the output change
- Truth table with the current row highlighted, plus the Boolean expression
- Half adder circuit (XOR for sum, AND for carry) with a wiring diagram
- Full adder built from two half adders and an OR gate, with an 8-row truth table
- 4-bit ripple-carry adder made of four full adders, with clickable bits and column addition

## Running

No build step. Just open `index.html` in a browser.

## Tests

```
node test/run.js
```

## Ideas for later
- Directed / weighted graphs, DFS, shortest paths
- Subtraction with two's complement
- Set operations and Venn diagrams
