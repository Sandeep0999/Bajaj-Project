const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

app.post('/bfhl', (req, res) => {
  try {
    const data = req.body.data;
    if (!Array.isArray(data)) {
      return res.status(400).json({ is_success: false, message: 'Invalid data format' });
    }

    const invalid_entries = [];
    const duplicate_edges = [];
    const seenEdges = new Set();
    const validEdges = [];

    for (let entry of data) {
      if (typeof entry !== 'string') {
        invalid_entries.push(String(entry));
        continue;
      }
      const trimmed = entry.trim();
      const match = trimmed.match(/^([A-Z])->([A-Z])$/);
      if (!match) {
        invalid_entries.push(trimmed);
        continue;
      }
      const parent = match[1];
      const child = match[2];
      if (parent === child) {
        invalid_entries.push(trimmed);
        continue;
      }
      const edgeStr = `${parent}->${child}`;
      if (seenEdges.has(edgeStr)) {
        if (!duplicate_edges.includes(edgeStr)) {
          duplicate_edges.push(edgeStr);
        }
        continue;
      }
      seenEdges.add(edgeStr);
      validEdges.push({ parent, child, original: edgeStr });
    }

    const parentMap = {};
    const childrenMap = {};
    const allNodes = new Set();
    const finalEdges = [];

    for (let edge of validEdges) {
      const { parent, child } = edge;
      allNodes.add(parent);
      allNodes.add(child);
      if (parentMap[child]) {
        continue;
      }
      parentMap[child] = parent;
      if (!childrenMap[parent]) {
        childrenMap[parent] = [];
      }
      childrenMap[parent].push(child);
      finalEdges.push(edge);
    }

    const adj = {};
    for (let node of allNodes) {
      adj[node] = [];
    }
    for (let edge of finalEdges) {
      adj[edge.parent].push(edge.child);
      adj[edge.child].push(edge.parent);
    }

    const visited = new Set();
    const components = [];
    const nodeOrder = [];
    for (let entry of data) {
      if (typeof entry === 'string') {
        const trimmed = entry.trim();
        const match = trimmed.match(/^([A-Z])->([A-Z])$/);
        if (match) {
          const parent = match[1];
          const child = match[2];
          if (parent !== child) {
            if (!nodeOrder.includes(parent)) nodeOrder.push(parent);
            if (!nodeOrder.includes(child)) nodeOrder.push(child);
          }
        }
      }
    }

    for (let node of nodeOrder) {
      if (!allNodes.has(node) || visited.has(node)) {
        continue;
      }
      const componentNodes = [];
      const queue = [node];
      visited.add(node);
      while (queue.length > 0) {
        const curr = queue.shift();
        componentNodes.push(curr);
        for (let neighbor of adj[curr]) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      components.push(componentNodes);
    }

    const hierarchies = [];
    let total_trees = 0;
    let total_cycles = 0;
    let maxDepth = -1;
    let largest_tree_root = '';

    for (let comp of components) {
      let root = null;
      const roots = [];
      for (let n of comp) {
        if (!parentMap[n]) {
          roots.push(n);
        }
      }
      if (roots.length > 0) {
        root = roots[0];
      } else {
        comp.sort();
        root = comp[0];
      }

      const hasCycle = roots.length === 0;

      if (hasCycle) {
        total_cycles++;
        hierarchies.push({
          root,
          tree: {},
          has_cycle: true
        });
      } else {
        total_trees++;
        const buildTree = (n) => {
          const res = {};
          const children = childrenMap[n] || [];
          for (let c of children) {
            res[c] = buildTree(c);
          }
          return res;
        };

        const getDepth = (n) => {
          let maxC = 0;
          const children = childrenMap[n] || [];
          for (let c of children) {
            maxC = Math.max(maxC, getDepth(c));
          }
          return 1 + maxC;
        };

        const depth = getDepth(root);
        hierarchies.push({
          root,
          tree: { [root]: buildTree(root) },
          depth
        });

        if (depth > maxDepth) {
          maxDepth = depth;
          largest_tree_root = root;
        } else if (depth === maxDepth) {
          if (!largest_tree_root || root < largest_tree_root) {
            largest_tree_root = root;
          }
        }
      }
    }

    res.json({
      user_id: 'sandeep_24062000',
      email_id: 'sandeep@college.edu',
      college_roll_number: '21CS1001',
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees,
        total_cycles,
        largest_tree_root: largest_tree_root || null
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
