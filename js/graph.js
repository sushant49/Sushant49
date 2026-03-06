/* =============================================
   GRAPH.JS — Graph Algorithm Visualizations
   ============================================= */

const GraphViz = (() => {
    let canvas, ctx;
    let nodes = [];
    let edges = [];
    let draggingNode = null;
    let selectedNode = null;
    let animFrameId = null;
    const NODE_RADIUS = 22;

    // ---- Preset graph ----
    function createPresetGraph() {
        nodes = [
            { id: 0, x: 150, y: 100, label: 'A', state: 'default' },
            { id: 1, x: 350, y: 80,  label: 'B', state: 'default' },
            { id: 2, x: 520, y: 150, label: 'C', state: 'default' },
            { id: 3, x: 100, y: 280, label: 'D', state: 'default' },
            { id: 4, x: 300, y: 250, label: 'E', state: 'default' },
            { id: 5, x: 500, y: 300, label: 'F', state: 'default' },
            { id: 6, x: 200, y: 400, label: 'G', state: 'default' },
            { id: 7, x: 420, y: 420, label: 'H', state: 'default' },
        ];
        edges = [
            { from: 0, to: 1, weight: 4 },
            { from: 0, to: 3, weight: 2 },
            { from: 1, to: 2, weight: 3 },
            { from: 1, to: 4, weight: 5 },
            { from: 2, to: 5, weight: 1 },
            { from: 3, to: 4, weight: 6 },
            { from: 3, to: 6, weight: 3 },
            { from: 4, to: 5, weight: 2 },
            { from: 4, to: 7, weight: 4 },
            { from: 5, to: 7, weight: 7 },
            { from: 6, to: 7, weight: 5 },
        ];
    }

    function getAdjList() {
        const adj = {};
        nodes.forEach(n => adj[n.id] = []);
        edges.forEach(e => {
            adj[e.from].push({ node: e.to, weight: e.weight });
            adj[e.to].push({ node: e.from, weight: e.weight });
        });
        return adj;
    }

    // ---- Canvas Rendering ----
    function initCanvas() {
        const vizArea = App.DOM.vizArea;
        vizArea.innerHTML = '';
        vizArea.style.alignItems = 'stretch';
        vizArea.style.padding = '0';

        canvas = document.createElement('canvas');
        canvas.className = 'graph-canvas';
        vizArea.appendChild(canvas);

        const rect = vizArea.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        ctx = canvas.getContext('2d');

        // Scale nodes to fit canvas
        const scaleX = canvas.width / 650;
        const scaleY = canvas.height / 500;
        nodes.forEach(n => {
            n.x = n.x * scaleX;
            n.y = n.y * scaleY;
        });

        setupInteraction();
        draw();
    }

    function draw() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw edges
        edges.forEach(e => {
            const from = nodes[e.from];
            const to = nodes[e.to];
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.strokeStyle = e.state === 'visited' ? '#818cf8' :
                              e.state === 'path' ? '#10b981' :
                              'rgba(71, 85, 105, 0.6)';
            ctx.lineWidth = e.state === 'path' ? 3.5 :
                            e.state === 'visited' ? 2.5 : 1.5;
            ctx.stroke();

            // Weight label
            if (App.currentAlgo === 'dijkstra') {
                const mx = (from.x + to.x) / 2;
                const my = (from.y + to.y) / 2;
                ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
                ctx.font = '11px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(e.weight, mx, my - 8);
            }
        });

        // Draw nodes
        nodes.forEach(n => {
            // Glow
            if (n.state === 'current' || n.state === 'visited' || n.state === 'path') {
                ctx.beginPath();
                ctx.arc(n.x, n.y, NODE_RADIUS + 8, 0, Math.PI * 2);
                ctx.fillStyle = n.state === 'current' ? 'rgba(245, 158, 11, 0.15)' :
                                n.state === 'path' ? 'rgba(16, 185, 129, 0.15)' :
                                'rgba(129, 140, 248, 0.1)';
                ctx.fill();
            }

            // Node circle
            ctx.beginPath();
            ctx.arc(n.x, n.y, NODE_RADIUS, 0, Math.PI * 2);
            const gradient = ctx.createRadialGradient(n.x - 4, n.y - 4, 2, n.x, n.y, NODE_RADIUS);
            if (n.state === 'current') {
                gradient.addColorStop(0, '#fbbf24');
                gradient.addColorStop(1, '#f59e0b');
            } else if (n.state === 'visited') {
                gradient.addColorStop(0, '#a5b4fc');
                gradient.addColorStop(1, '#6366f1');
            } else if (n.state === 'path') {
                gradient.addColorStop(0, '#34d399');
                gradient.addColorStop(1, '#10b981');
            } else {
                gradient.addColorStop(0, '#818cf8');
                gradient.addColorStop(1, '#4f46e5');
            }
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Label
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 13px "Inter", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(n.label, n.x, n.y);

            // Distance label for Dijkstra
            if (n.dist !== undefined && n.dist !== Infinity) {
                ctx.fillStyle = 'rgba(165, 180, 252, 0.9)';
                ctx.font = '10px "JetBrains Mono", monospace';
                ctx.fillText('d=' + n.dist, n.x, n.y + NODE_RADIUS + 14);
            }
        });
    }

    // ---- Interaction ----
    function setupInteraction() {
        canvas.addEventListener('mousedown', onMouseDown);
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mouseup', onMouseUp);
    }

    function getNodeAt(x, y) {
        for (let i = nodes.length - 1; i >= 0; i--) {
            const dx = x - nodes[i].x;
            const dy = y - nodes[i].y;
            if (dx * dx + dy * dy <= NODE_RADIUS * NODE_RADIUS) {
                return nodes[i];
            }
        }
        return null;
    }

    function onMouseDown(e) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        draggingNode = getNodeAt(x, y);
    }

    function onMouseMove(e) {
        if (!draggingNode) return;
        const rect = canvas.getBoundingClientRect();
        draggingNode.x = e.clientX - rect.left;
        draggingNode.y = e.clientY - rect.top;
        draw();
    }

    function onMouseUp() {
        draggingNode = null;
    }

    // ---- BFS ----
    async function bfs() {
        const adj = getAdjList();
        const visited = new Set();
        const queue = [0];
        visited.add(0);
        const parent = { 0: -1 };

        while (queue.length > 0) {
            const curr = queue.shift();
            nodes[curr].state = 'current';
            draw();
            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            for (const { node: neighbor } of adj[curr]) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                    parent[neighbor] = curr;

                    // Mark edge
                    const edge = edges.find(e =>
                        (e.from === curr && e.to === neighbor) ||
                        (e.from === neighbor && e.to === curr)
                    );
                    if (edge) edge.state = 'visited';

                    nodes[neighbor].state = 'visited';
                    draw();
                    App.stats.swaps++;
                    App.updateStatsUI();
                    await App.delay();
                }
            }

            nodes[curr].state = 'visited';
            draw();
        }
    }

    // ---- DFS ----
    async function dfs() {
        const adj = getAdjList();
        const visited = new Set();

        async function dfsVisit(curr) {
            visited.add(curr);
            nodes[curr].state = 'current';
            draw();
            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            for (const { node: neighbor } of adj[curr]) {
                if (!visited.has(neighbor)) {
                    const edge = edges.find(e =>
                        (e.from === curr && e.to === neighbor) ||
                        (e.from === neighbor && e.to === curr)
                    );
                    if (edge) edge.state = 'visited';

                    App.stats.swaps++;
                    App.updateStatsUI();
                    await dfsVisit(neighbor);
                }
            }

            nodes[curr].state = 'visited';
            draw();
            await App.delay();
        }

        await dfsVisit(0);
    }

    // ---- Dijkstra ----
    async function dijkstra() {
        const adj = getAdjList();
        const dist = {};
        const visited = new Set();
        const parent = {};

        nodes.forEach(n => {
            dist[n.id] = Infinity;
            n.dist = Infinity;
        });
        dist[0] = 0;
        nodes[0].dist = 0;

        const pq = [{ node: 0, dist: 0 }];

        while (pq.length > 0) {
            pq.sort((a, b) => a.dist - b.dist);
            const { node: curr } = pq.shift();

            if (visited.has(curr)) continue;
            visited.add(curr);

            nodes[curr].state = 'current';
            draw();
            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            for (const { node: neighbor, weight } of adj[curr]) {
                if (!visited.has(neighbor)) {
                    const newDist = dist[curr] + weight;
                    if (newDist < dist[neighbor]) {
                        dist[neighbor] = newDist;
                        nodes[neighbor].dist = newDist;
                        parent[neighbor] = curr;
                        pq.push({ node: neighbor, dist: newDist });

                        nodes[neighbor].state = 'visited';
                        const edge = edges.find(e =>
                            (e.from === curr && e.to === neighbor) ||
                            (e.from === neighbor && e.to === curr)
                        );
                        if (edge) edge.state = 'visited';

                        App.stats.swaps++;
                        App.updateStatsUI();
                        draw();
                        await App.delay();
                    }
                }
            }

            nodes[curr].state = 'visited';
            draw();
        }

        // Highlight shortest path to last node
        let pathNode = nodes.length - 1;
        while (pathNode !== undefined && pathNode !== 0) {
            nodes[pathNode].state = 'path';
            const p = parent[pathNode];
            if (p !== undefined) {
                const edge = edges.find(e =>
                    (e.from === p && e.to === pathNode) ||
                    (e.from === pathNode && e.to === p)
                );
                if (edge) edge.state = 'path';
            }
            pathNode = p;
        }
        nodes[0].state = 'path';
        draw();
    }

    // ---- Reset states ----
    function resetStates() {
        nodes.forEach(n => { n.state = 'default'; delete n.dist; });
        edges.forEach(e => { e.state = 'default'; });
        draw();
    }

    // ---- Public ----
    function init() {
        createPresetGraph();
        initCanvas();
    }

    async function run(algo) {
        resetStates();
        switch (algo) {
            case 'bfs':      await bfs(); break;
            case 'dfs':      await dfs(); break;
            case 'dijkstra': await dijkstra(); break;
        }
    }

    return { init, run };
})();
