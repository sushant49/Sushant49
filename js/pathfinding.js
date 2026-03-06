/* =============================================
   PATHFINDING.JS — Grid Pathfinding Visualizations
   ============================================= */

const PathfindingViz = (() => {
    let grid = [];
    let rows = 0, cols = 0;
    let startCell = null, endCell = null;
    let isMouseDown = false;
    let dragMode = null;
    const CELL_SIZE = 28;

    function createGrid() {
        const vizArea = App.DOM.vizArea;
        const rect = vizArea.getBoundingClientRect();
        cols = Math.max(5, Math.min(Math.floor((rect.width - 32) / CELL_SIZE), 50));
        rows = Math.max(5, Math.min(Math.floor((rect.height - 32) / CELL_SIZE), 30));
        grid = [];
        for (let r = 0; r < rows; r++) {
            grid[r] = [];
            for (let c = 0; c < cols; c++) {
                grid[r][c] = { row: r, col: c, state: 'empty', gCost: Infinity, hCost: 0, fCost: Infinity, parent: null };
            }
        }
        startCell = { row: Math.floor(rows / 2), col: Math.floor(cols * 0.15) };
        endCell = { row: Math.floor(rows / 2), col: Math.floor(cols * 0.85) };
        grid[startCell.row][startCell.col].state = 'start';
        grid[endCell.row][endCell.col].state = 'end';
    }

    function renderGrid() {
        const vizArea = App.DOM.vizArea;
        vizArea.innerHTML = '';
        vizArea.style.alignItems = 'center';
        vizArea.style.justifyContent = 'center';
        vizArea.style.padding = '16px';
        const container = document.createElement('div');
        container.className = 'grid-container';
        container.style.gridTemplateColumns = `repeat(${cols}, ${CELL_SIZE}px)`;
        container.style.gridTemplateRows = `repeat(${rows}, ${CELL_SIZE}px)`;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell ' + grid[r][c].state;
                cell.dataset.row = r;
                cell.dataset.col = c;
                if (grid[r][c].state === 'start') cell.textContent = '▶';
                if (grid[r][c].state === 'end') cell.textContent = '◎';
                cell.style.display = 'flex';
                cell.style.alignItems = 'center';
                cell.style.justifyContent = 'center';
                cell.style.fontSize = '0.7rem';
                cell.style.userSelect = 'none';
                container.appendChild(cell);
            }
        }
        vizArea.appendChild(container);
        setupGridInteraction(container);
    }

    function setupGridInteraction(container) {
        container.addEventListener('mousedown', (e) => {
            const cell = e.target.closest('.grid-cell');
            if (!cell) return;
            isMouseDown = true;
            const r = parseInt(cell.dataset.row), c = parseInt(cell.dataset.col);
            if (grid[r][c].state === 'start') dragMode = 'start';
            else if (grid[r][c].state === 'end') dragMode = 'end';
            else if (grid[r][c].state === 'wall') { dragMode = 'clear'; grid[r][c].state = 'empty'; cell.className = 'grid-cell'; cell.textContent = ''; }
            else { dragMode = 'wall'; grid[r][c].state = 'wall'; cell.className = 'grid-cell wall'; }
        });
        container.addEventListener('mousemove', (e) => {
            if (!isMouseDown) return;
            const cell = e.target.closest('.grid-cell');
            if (!cell) return;
            const r = parseInt(cell.dataset.row), c = parseInt(cell.dataset.col);
            if (dragMode === 'wall' && grid[r][c].state === 'empty') { grid[r][c].state = 'wall'; cell.className = 'grid-cell wall'; }
            else if (dragMode === 'clear' && grid[r][c].state === 'wall') { grid[r][c].state = 'empty'; cell.className = 'grid-cell'; }
            else if (dragMode === 'start' && grid[r][c].state !== 'end') {
                const old = container.querySelector('.grid-cell.start');
                if (old) { grid[parseInt(old.dataset.row)][parseInt(old.dataset.col)].state = 'empty'; old.className = 'grid-cell'; old.textContent = ''; }
                startCell = { row: r, col: c }; grid[r][c].state = 'start'; cell.className = 'grid-cell start'; cell.textContent = '▶';
            } else if (dragMode === 'end' && grid[r][c].state !== 'start') {
                const old = container.querySelector('.grid-cell.end');
                if (old) { grid[parseInt(old.dataset.row)][parseInt(old.dataset.col)].state = 'empty'; old.className = 'grid-cell'; old.textContent = ''; }
                endCell = { row: r, col: c }; grid[r][c].state = 'end'; cell.className = 'grid-cell end'; cell.textContent = '◎';
            }
        });
        document.addEventListener('mouseup', () => { isMouseDown = false; dragMode = null; });
    }

    function getCellElement(r, c) {
        const container = App.DOM.vizArea.querySelector('.grid-container');
        return container ? container.children[r * cols + c] : null;
    }

    function getNeighbors(r, c) {
        const n = [];
        for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].state !== 'wall') n.push([nr, nc]);
        }
        return n;
    }

    function heuristic(r1, c1, r2, c2) { return Math.abs(r1 - r2) + Math.abs(c1 - c2); }

    function clearPathViz() {
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            if (['visited','frontier','path'].includes(grid[r][c].state)) {
                grid[r][c].state = 'empty'; const el = getCellElement(r, c); if (el) { el.className = 'grid-cell'; el.textContent = ''; }
            }
            grid[r][c].gCost = Infinity; grid[r][c].hCost = 0; grid[r][c].fCost = Infinity; grid[r][c].parent = null;
        }
    }

    async function reconstructPath(er, ec) {
        const path = [];
        let curr = grid[er][ec];
        while (curr && curr.parent) { path.push(curr); curr = curr.parent; }
        path.reverse();
        for (const cell of path) {
            if (cell.state !== 'end') { cell.state = 'path'; const el = getCellElement(cell.row, cell.col); if (el) el.className = 'grid-cell path'; await App.sleep(30); }
        }
    }

    async function astar() {
        clearPathViz();
        const sr = startCell.row, sc = startCell.col, er = endCell.row, ec = endCell.col;
        grid[sr][sc].gCost = 0; grid[sr][sc].hCost = heuristic(sr, sc, er, ec); grid[sr][sc].fCost = grid[sr][sc].hCost;
        const openSet = [[sr, sc]]; const closedSet = new Set();
        while (openSet.length > 0) {
            openSet.sort((a, b) => grid[a[0]][a[1]].fCost - grid[b[0]][b[1]].fCost);
            const [cr, cc] = openSet.shift(); const key = cr + ',' + cc;
            if (closedSet.has(key)) continue; closedSet.add(key);
            App.stats.comparisons++; App.updateStatsUI();
            if (cr === er && cc === ec) { await reconstructPath(er, ec); return; }
            if (grid[cr][cc].state !== 'start') { grid[cr][cc].state = 'visited'; const el = getCellElement(cr, cc); if (el) el.className = 'grid-cell visited'; }
            await App.delay();
            for (const [nr, nc] of getNeighbors(cr, cc)) {
                if (closedSet.has(nr + ',' + nc)) continue;
                const tG = grid[cr][cc].gCost + 1;
                if (tG < grid[nr][nc].gCost) {
                    grid[nr][nc].parent = grid[cr][cc]; grid[nr][nc].gCost = tG; grid[nr][nc].hCost = heuristic(nr, nc, er, ec); grid[nr][nc].fCost = tG + grid[nr][nc].hCost;
                    openSet.push([nr, nc]); App.stats.swaps++; App.updateStatsUI();
                    if (grid[nr][nc].state !== 'start' && grid[nr][nc].state !== 'end') { grid[nr][nc].state = 'frontier'; const el = getCellElement(nr, nc); if (el) el.className = 'grid-cell frontier'; }
                }
            }
        }
        App.setStatus('No Path Found', 'ready');
    }

    async function bfsGrid() {
        clearPathViz();
        const sr = startCell.row, sc = startCell.col, er = endCell.row, ec = endCell.col;
        const queue = [[sr, sc]]; const visited = new Set(); visited.add(sr + ',' + sc);
        while (queue.length > 0) {
            const [cr, cc] = queue.shift();
            App.stats.comparisons++; App.updateStatsUI();
            if (cr === er && cc === ec) { await reconstructPath(er, ec); return; }
            if (grid[cr][cc].state !== 'start') { grid[cr][cc].state = 'visited'; const el = getCellElement(cr, cc); if (el) el.className = 'grid-cell visited'; }
            await App.delay();
            for (const [nr, nc] of getNeighbors(cr, cc)) {
                const nK = nr + ',' + nc;
                if (visited.has(nK)) continue; visited.add(nK);
                grid[nr][nc].parent = grid[cr][cc]; queue.push([nr, nc]); App.stats.swaps++; App.updateStatsUI();
                if (grid[nr][nc].state !== 'start' && grid[nr][nc].state !== 'end') { grid[nr][nc].state = 'frontier'; const el = getCellElement(nr, nc); if (el) el.className = 'grid-cell frontier'; }
            }
        }
        App.setStatus('No Path Found', 'ready');
    }

    return {
        init() { createGrid(); renderGrid(); },
        async run(algo) { if (algo === 'astar') await astar(); else if (algo === 'bfs-grid') await bfsGrid(); }
    };
})();
