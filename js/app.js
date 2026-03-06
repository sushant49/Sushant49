/* =============================================
   APP.JS — Core Application Controller
   ============================================= */

const App = (() => {
    // ---- State ----
    let currentCategory = 'sorting';
    let currentAlgo = 'bubble';
    let isPlaying = false;
    let isPaused = false;
    let animationId = null;
    let speed = 50;
    let dataSize = 30;
    let stats = { comparisons: 0, swaps: 0, time: 0 };
    let startTime = 0;

    // ---- Algorithm metadata ----
    const ALGO_META = {
        // Sorting
        bubble:    { name: 'Bubble Sort',     complexity: 'O(n²)',        desc: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.' },
        selection: { name: 'Selection Sort',  complexity: 'O(n²)',        desc: 'Finds the minimum element from the unsorted part and puts it at the beginning.' },
        insertion: { name: 'Insertion Sort',   complexity: 'O(n²)',        desc: 'Builds the final sorted array one item at a time by inserting each element into its correct position.' },
        merge:     { name: 'Merge Sort',      complexity: 'O(n log n)',   desc: 'Divides the array into halves, sorts them, and merges them back together.' },
        quick:     { name: 'Quick Sort',      complexity: 'O(n log n)',   desc: 'Picks a pivot element and partitions the array around it, recursively sorting the sub-arrays.' },
        // Searching
        linear:    { name: 'Linear Search',   complexity: 'O(n)',         desc: 'Sequentially checks each element of the list until a match is found or the whole list has been searched.' },
        binary:    { name: 'Binary Search',   complexity: 'O(log n)',     desc: 'Searches a sorted array by repeatedly dividing the search interval in half.' },
        // Graph
        bfs:       { name: 'BFS (Breadth-First)', complexity: 'O(V + E)', desc: 'Explores all neighbors at the present depth before moving on to nodes at the next depth level.' },
        dfs:       { name: 'DFS (Depth-First)',   complexity: 'O(V + E)', desc: 'Explores as far as possible along each branch before backtracking.' },
        dijkstra:  { name: "Dijkstra's Algorithm", complexity: 'O(V² / E log V)', desc: 'Finds the shortest paths from a source node to all other nodes in a weighted graph.' },
        // Pathfinding
        astar:     { name: 'A* Search',       complexity: 'O(E)',         desc: 'Uses heuristics to find the shortest path efficiently, combining Dijkstra with greedy best-first.' },
        'bfs-grid':{ name: 'BFS on Grid',     complexity: 'O(V + E)',     desc: 'Finds the shortest path in an unweighted grid by exploring cells level by level.' },
        // Data Structures
        stack:     { name: 'Stack',           complexity: 'O(1) push/pop', desc: 'Last-In, First-Out (LIFO) data structure. Push adds to top, Pop removes from top.' },
        queue:     { name: 'Queue',           complexity: 'O(1) enq/deq',  desc: 'First-In, First-Out (FIFO) data structure. Enqueue adds to back, Dequeue removes from front.' },
        linkedlist:{ name: 'Linked List',     complexity: 'O(n) search',   desc: 'Linear data structure where elements are linked using pointers. Supports insert and delete.' },
        bst:       { name: 'BST Traversals',  complexity: 'O(n)',          desc: 'Binary Search Tree traversals: Inorder, Preorder, and Postorder visit nodes in different orders.' },
    };

    const CATEGORY_FOR_ALGO = {};
    document.querySelectorAll('.nav-category').forEach(cat => {
        const catName = cat.dataset.category;
        cat.querySelectorAll('.nav-algo').forEach(btn => {
            CATEGORY_FOR_ALGO[btn.dataset.algo] = catName;
        });
    });

    // ---- DOM Elements ----
    const DOM = {
        sidebar: document.getElementById('sidebar'),
        mainContent: document.getElementById('main-content'),
        algoName: document.getElementById('algo-name'),
        algoComplexity: document.getElementById('algo-complexity'),
        algoDescription: document.getElementById('algo-description'),
        btnGenerate: document.getElementById('btn-generate'),
        btnPlay: document.getElementById('btn-play'),
        playIcon: document.getElementById('play-icon'),
        btnStep: document.getElementById('btn-step'),
        btnReset: document.getElementById('btn-reset'),
        speedSlider: document.getElementById('speed-slider'),
        speedValue: document.getElementById('speed-value'),
        sizeSlider: document.getElementById('size-slider'),
        sizeValue: document.getElementById('size-value'),
        vizArea: document.getElementById('viz-area'),
        vizContainer: document.getElementById('viz-container'),
        statComparisons: document.getElementById('stat-comparisons'),
        statSwaps: document.getElementById('stat-swaps'),
        statTime: document.getElementById('stat-time'),
        statStatus: document.getElementById('stat-status'),
        legend: document.getElementById('legend'),
        mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    };

    // ---- Helpers ----
    function getDelay() {
        // speed 1 = slow (500ms), speed 100 = fast (5ms)
        return Math.max(5, 500 - (speed - 1) * (495 / 99));
    }

    function sleep(ms) {
        return new Promise(resolve => {
            animationId = setTimeout(resolve, ms);
        });
    }

    function resetStats() {
        stats = { comparisons: 0, swaps: 0, time: 0 };
        updateStatsUI();
    }

    function updateStatsUI() {
        DOM.statComparisons.textContent = stats.comparisons;
        DOM.statSwaps.textContent = stats.swaps;
        DOM.statTime.textContent = stats.time + 'ms';
    }

    function setStatus(text, type) {
        DOM.statStatus.textContent = text;
        DOM.statStatus.className = 'info-value status-' + type;
    }

    function updateAlgoInfo() {
        const meta = ALGO_META[currentAlgo];
        if (meta) {
            DOM.algoName.textContent = meta.name;
            DOM.algoComplexity.textContent = meta.complexity;
            DOM.algoDescription.textContent = meta.desc;
        }
    }

    function updateLegend(category) {
        let html = '';
        if (category === 'sorting') {
            html = `
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-bar)"></span> Unsorted</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-compare)"></span> Comparing</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-swap)"></span> Swapping</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-sorted)"></span> Sorted</div>
            `;
        } else if (category === 'searching') {
            html = `
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-bar)"></span> Array</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-current)"></span> Current</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-search-range)"></span> Search Range</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-found)"></span> Found</div>
            `;
        } else if (category === 'pathfinding') {
            html = `
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-start)"></span> Start</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-end)"></span> End</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-wall)"></span> Wall</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-visited)"></span> Visited</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-path)"></span> Path</div>
            `;
        } else if (category === 'graph') {
            html = `
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-node)"></span> Node</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-node-current)"></span> Current</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-node-visited)"></span> Visited</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-path)"></span> Path</div>
            `;
        } else {
            html = `
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-ds-element)"></span> Element</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-ds-highlight)"></span> Active</div>
                <div class="legend-item"><span class="legend-color" style="background:var(--clr-ds-pointer)"></span> Pointer</div>
            `;
        }
        DOM.legend.innerHTML = html;
    }

    // ---- Navigation ----
    function initNav() {
        // Category buttons
        document.querySelectorAll('.nav-category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.nav-category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const firstAlgo = btn.parentElement.querySelector('.nav-algo');
                if (firstAlgo) {
                    firstAlgo.click();
                }
            });
        });

        // Algorithm buttons
        document.querySelectorAll('.nav-algo').forEach(btn => {
            btn.addEventListener('click', () => {
                stopAnimation();
                document.querySelectorAll('.nav-algo').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const cat = btn.closest('.nav-category').dataset.category;
                currentCategory = cat;
                currentAlgo = btn.dataset.algo;

                // Activate parent category
                document.querySelectorAll('.nav-category-btn').forEach(b => b.classList.remove('active'));
                btn.closest('.nav-category').querySelector('.nav-category-btn').classList.add('active');

                updateAlgoInfo();
                updateLegend(cat);
                resetStats();
                setStatus('Ready', 'ready');
                initVisualizer();

                // Close mobile sidebar
                DOM.sidebar.classList.remove('open');
                const overlay = document.querySelector('.sidebar-overlay');
                if (overlay) overlay.classList.remove('active');
            });
        });

        // Mobile menu
        DOM.mobileMenuBtn.addEventListener('click', () => {
            DOM.sidebar.classList.toggle('open');
            let overlay = document.querySelector('.sidebar-overlay');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.className = 'sidebar-overlay';
                document.body.appendChild(overlay);
                overlay.addEventListener('click', () => {
                    DOM.sidebar.classList.remove('open');
                    overlay.classList.remove('active');
                });
            }
            overlay.classList.toggle('active');
        });
    }

    // ---- Controls ----
    function initControls() {
        DOM.btnGenerate.addEventListener('click', () => {
            stopAnimation();
            resetStats();
            setStatus('Ready', 'ready');
            initVisualizer();
        });

        DOM.btnPlay.addEventListener('click', () => {
            if (isPlaying && !isPaused) {
                // Pause
                isPaused = true;
                DOM.playIcon.textContent = '▶';
                setStatus('Paused', 'ready');
            } else if (isPlaying && isPaused) {
                // Resume
                isPaused = false;
                DOM.playIcon.textContent = '⏸';
                setStatus('Running', 'running');
            } else {
                // Start
                runAlgorithm();
            }
        });

        DOM.btnStep.addEventListener('click', () => {
            // Step is handled by individual modules through the step generator
            if (typeof window.currentStepper === 'function') {
                window.currentStepper();
            }
        });

        DOM.btnReset.addEventListener('click', () => {
            stopAnimation();
            resetStats();
            setStatus('Ready', 'ready');
            initVisualizer();
        });

        DOM.speedSlider.addEventListener('input', (e) => {
            speed = parseInt(e.target.value);
            DOM.speedValue.textContent = speed;
        });

        DOM.sizeSlider.addEventListener('input', (e) => {
            dataSize = parseInt(e.target.value);
            DOM.sizeValue.textContent = dataSize;
            if (!isPlaying) {
                initVisualizer();
            }
        });
    }

    // ---- Routing ----
    function initVisualizer() {
        switch (currentCategory) {
            case 'sorting':
                if (typeof SortingViz !== 'undefined') SortingViz.init(dataSize);
                break;
            case 'searching':
                if (typeof SearchingViz !== 'undefined') SearchingViz.init(dataSize);
                break;
            case 'graph':
                if (typeof GraphViz !== 'undefined') GraphViz.init();
                break;
            case 'pathfinding':
                if (typeof PathfindingViz !== 'undefined') PathfindingViz.init();
                break;
            case 'datastructures':
                if (typeof DataStructuresViz !== 'undefined') DataStructuresViz.init(currentAlgo);
                break;
        }
    }

    async function runAlgorithm() {
        isPlaying = true;
        isPaused = false;
        DOM.playIcon.textContent = '⏸';
        resetStats();
        startTime = performance.now();
        setStatus('Running', 'running');

        try {
            switch (currentCategory) {
                case 'sorting':
                    await SortingViz.run(currentAlgo);
                    break;
                case 'searching':
                    await SearchingViz.run(currentAlgo);
                    break;
                case 'graph':
                    await GraphViz.run(currentAlgo);
                    break;
                case 'pathfinding':
                    await PathfindingViz.run(currentAlgo);
                    break;
                case 'datastructures':
                    // DS uses direct controls
                    break;
            }
            if (isPlaying) {
                stats.time = Math.round(performance.now() - startTime);
                updateStatsUI();
                setStatus('Complete', 'done');
            }
        } catch (e) {
            if (e.message !== 'STOPPED') {
                console.error(e);
            }
        }

        isPlaying = false;
        isPaused = false;
        DOM.playIcon.textContent = '▶';
    }

    function stopAnimation() {
        isPlaying = false;
        isPaused = false;
        DOM.playIcon.textContent = '▶';
        if (animationId) {
            clearTimeout(animationId);
            animationId = null;
        }
    }

    // ---- Public API (used by algorithm modules) ----
    function waitWhilePaused() {
        return new Promise(resolve => {
            const check = () => {
                if (!isPlaying) throw new Error('STOPPED');
                if (!isPaused) { resolve(); return; }
                setTimeout(check, 50);
            };
            check();
        });
    }

    async function delay() {
        await waitWhilePaused();
        if (!isPlaying) throw new Error('STOPPED');
        await sleep(getDelay());
    }

    // ---- Init ----
    function init() {
        initNav();
        initControls();
        updateAlgoInfo();
        updateLegend('sorting');

        // Initial visualization
        setTimeout(() => initVisualizer(), 100);
    }

    document.addEventListener('DOMContentLoaded', init);

    // Public API
    return {
        get isPlaying() { return isPlaying; },
        get isPaused() { return isPaused; },
        get currentAlgo() { return currentAlgo; },
        get currentCategory() { return currentCategory; },
        get dataSize() { return dataSize; },
        DOM,
        delay,
        sleep,
        getDelay,
        resetStats,
        updateStatsUI,
        setStatus,
        stopAnimation,
        stats,
        waitWhilePaused,
        initVisualizer,
    };
})();
