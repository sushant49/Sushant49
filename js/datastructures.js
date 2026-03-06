/* =============================================
   DATASTRUCTURES.JS — Data Structure Visualizations
   ============================================= */

const DataStructuresViz = (() => {
    let data = [];
    let bstRoot = null;
    let bstCanvas, bstCtx;

    // ---- Stack ----
    function initStack() {
        data = [];
        renderDSUI('stack');
    }

    function stackPush(val) {
        data.push(val);
        renderStackVisual();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function stackPop() {
        if (data.length === 0) return;
        data.pop();
        renderStackVisual();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function renderStackVisual() {
        const visual = document.querySelector('.ds-visual');
        if (!visual) return;
        visual.innerHTML = '';
        visual.style.flexDirection = 'column-reverse';
        visual.style.gap = '4px';
        data.forEach((val, i) => {
            const el = document.createElement('div');
            el.className = 'ds-element' + (i === data.length - 1 ? ' adding' : '');
            el.textContent = val;
            if (i === data.length - 1) {
                el.style.boxShadow = '0 0 16px rgba(245, 158, 11, 0.3)';
                el.style.border = '2px solid var(--clr-ds-highlight)';
            }
            visual.appendChild(el);
        });
        if (data.length > 0) {
            const topLabel = document.createElement('div');
            topLabel.style.cssText = 'font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.1em;margin-top:4px;';
            topLabel.textContent = '← Top';
            visual.appendChild(topLabel);
        }
    }

    // ---- Queue ----
    function initQueue() {
        data = [];
        renderDSUI('queue');
    }

    function enqueue(val) {
        data.push(val);
        renderQueueVisual();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function dequeue() {
        if (data.length === 0) return;
        data.shift();
        renderQueueVisual();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function renderQueueVisual() {
        const visual = document.querySelector('.ds-visual');
        if (!visual) return;
        visual.innerHTML = '';
        visual.style.flexDirection = 'row';
        visual.style.gap = '4px';
        if (data.length > 0) {
            const frontLabel = document.createElement('div');
            frontLabel.style.cssText = 'font-size:0.7rem;color:var(--clr-ds-pointer);text-transform:uppercase;letter-spacing:0.1em;margin-right:4px;align-self:center;';
            frontLabel.textContent = 'Front →';
            visual.appendChild(frontLabel);
        }
        data.forEach((val, i) => {
            const el = document.createElement('div');
            el.className = 'ds-element' + (i === data.length - 1 ? ' adding' : '');
            el.textContent = val;
            if (i === 0) el.style.border = '2px solid var(--clr-ds-pointer)';
            visual.appendChild(el);
        });
        if (data.length > 0) {
            const backLabel = document.createElement('div');
            backLabel.style.cssText = 'font-size:0.7rem;color:var(--clr-ds-highlight);text-transform:uppercase;letter-spacing:0.1em;margin-left:4px;align-self:center;';
            backLabel.textContent = '← Back';
            visual.appendChild(backLabel);
        }
    }

    // ---- Linked List ----
    function initLinkedList() {
        data = [];
        renderDSUI('linkedlist');
    }

    function llInsert(val) {
        data.push(val);
        renderLinkedListVisual();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function llDelete() {
        if (data.length === 0) return;
        data.pop();
        renderLinkedListVisual();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function renderLinkedListVisual() {
        const visual = document.querySelector('.ds-visual');
        if (!visual) return;
        visual.innerHTML = '';
        visual.style.flexDirection = 'row';
        visual.style.gap = '0';
        if (data.length > 0) {
            const headLabel = document.createElement('div');
            headLabel.style.cssText = 'font-size:0.7rem;color:var(--clr-ds-pointer);margin-right:8px;align-self:center;font-weight:600;';
            headLabel.textContent = 'HEAD';
            visual.appendChild(headLabel);
        }
        data.forEach((val, i) => {
            const el = document.createElement('div');
            el.className = 'ds-element';
            el.textContent = val;
            el.style.borderRadius = '8px';
            visual.appendChild(el);
            if (i < data.length - 1) {
                const arrow = document.createElement('span');
                arrow.className = 'ds-arrow';
                arrow.textContent = ' → ';
                visual.appendChild(arrow);
            }
        });
        if (data.length > 0) {
            const nullLabel = document.createElement('div');
            nullLabel.style.cssText = 'font-size:0.7rem;color:var(--clr-swap);margin-left:8px;align-self:center;font-weight:600;';
            nullLabel.textContent = '→ NULL';
            visual.appendChild(nullLabel);
        }
    }

    // ---- BST ----
    class BSTNode {
        constructor(val) { this.val = val; this.left = null; this.right = null; this.state = 'default'; }
    }

    function bstInsert(val) {
        bstRoot = bstInsertNode(bstRoot, val);
        renderBST();
        App.stats.swaps++;
        App.updateStatsUI();
    }

    function bstInsertNode(node, val) {
        if (!node) return new BSTNode(val);
        if (val < node.val) node.left = bstInsertNode(node.left, val);
        else node.right = bstInsertNode(node.right, val);
        return node;
    }

    function initBST() {
        bstRoot = null;
        // Insert some default values
        [50, 30, 70, 20, 40, 60, 80].forEach(v => { bstRoot = bstInsertNode(bstRoot, v); });
        renderDSUI('bst');
        setTimeout(renderBST, 50);
    }

    function renderBST() {
        const visual = document.querySelector('.ds-visual');
        if (!visual) return;
        visual.innerHTML = '';
        visual.style.flexDirection = 'column';

        const canvasEl = document.createElement('canvas');
        canvasEl.className = 'bst-canvas';
        canvasEl.style.width = '100%';
        canvasEl.style.height = '300px';
        visual.appendChild(canvasEl);

        const rect = visual.getBoundingClientRect();
        canvasEl.width = rect.width || 600;
        canvasEl.height = 300;
        bstCanvas = canvasEl;
        bstCtx = canvasEl.getContext('2d');
        drawBSTNode(bstRoot, canvasEl.width / 2, 30, canvasEl.width / 4);
    }

    function drawBSTNode(node, x, y, spread) {
        if (!node) return;
        // Draw edges first
        if (node.left) {
            bstCtx.beginPath();
            bstCtx.moveTo(x, y);
            bstCtx.lineTo(x - spread, y + 60);
            bstCtx.strokeStyle = node.left.state === 'visited' ? '#818cf8' : 'rgba(71, 85, 105, 0.6)';
            bstCtx.lineWidth = 1.5;
            bstCtx.stroke();
            drawBSTNode(node.left, x - spread, y + 60, spread / 2);
        }
        if (node.right) {
            bstCtx.beginPath();
            bstCtx.moveTo(x, y);
            bstCtx.lineTo(x + spread, y + 60);
            bstCtx.strokeStyle = node.right.state === 'visited' ? '#818cf8' : 'rgba(71, 85, 105, 0.6)';
            bstCtx.lineWidth = 1.5;
            bstCtx.stroke();
            drawBSTNode(node.right, x + spread, y + 60, spread / 2);
        }
        // Draw node
        bstCtx.beginPath();
        bstCtx.arc(x, y, 18, 0, Math.PI * 2);
        if (node.state === 'current') bstCtx.fillStyle = '#f59e0b';
        else if (node.state === 'visited') bstCtx.fillStyle = '#818cf8';
        else bstCtx.fillStyle = '#6366f1';
        bstCtx.fill();
        bstCtx.strokeStyle = 'rgba(255,255,255,0.1)';
        bstCtx.stroke();
        // Label
        bstCtx.fillStyle = '#fff';
        bstCtx.font = 'bold 12px "Inter", sans-serif';
        bstCtx.textAlign = 'center';
        bstCtx.textBaseline = 'middle';
        bstCtx.fillText(node.val, x, y);
    }

    function resetBSTStates(node) {
        if (!node) return;
        node.state = 'default';
        resetBSTStates(node.left);
        resetBSTStates(node.right);
    }

    async function bstTraversal(type) {
        resetBSTStates(bstRoot);
        renderBST();
        App.resetStats();
        const order = [];
        if (type === 'inorder') await inorder(bstRoot, order);
        else if (type === 'preorder') await preorder(bstRoot, order);
        else if (type === 'postorder') await postorder(bstRoot, order);
        App.setStatus('Complete', 'done');
    }

    async function inorder(node, order) {
        if (!node) return;
        await inorder(node.left, order);
        node.state = 'current'; renderBST(); App.stats.comparisons++; App.updateStatsUI(); await App.delay();
        order.push(node.val);
        node.state = 'visited'; renderBST(); await App.delay();
        await inorder(node.right, order);
    }

    async function preorder(node, order) {
        if (!node) return;
        node.state = 'current'; renderBST(); App.stats.comparisons++; App.updateStatsUI(); await App.delay();
        order.push(node.val);
        node.state = 'visited'; renderBST(); await App.delay();
        await preorder(node.left, order);
        await preorder(node.right, order);
    }

    async function postorder(node, order) {
        if (!node) return;
        await postorder(node.left, order);
        await postorder(node.right, order);
        node.state = 'current'; renderBST(); App.stats.comparisons++; App.updateStatsUI(); await App.delay();
        order.push(node.val);
        node.state = 'visited'; renderBST(); await App.delay();
    }

    // ---- Shared DS UI ----
    function renderDSUI(type) {
        const vizArea = App.DOM.vizArea;
        vizArea.innerHTML = '';
        vizArea.style.alignItems = 'center';
        vizArea.style.justifyContent = 'center';
        vizArea.style.padding = '16px';

        const container = document.createElement('div');
        container.className = 'ds-container';

        const controls = document.createElement('div');
        controls.className = 'ds-controls';

        const input = document.createElement('input');
        input.type = 'number';
        input.id = 'ds-input';
        input.placeholder = 'Value';
        input.value = Math.floor(Math.random() * 99) + 1;
        controls.appendChild(input);

        if (type === 'stack') {
            const pushBtn = document.createElement('button'); pushBtn.textContent = 'Push';
            pushBtn.addEventListener('click', () => { const v = parseInt(document.getElementById('ds-input').value); if (!isNaN(v)) stackPush(v); document.getElementById('ds-input').value = Math.floor(Math.random()*99)+1; });
            const popBtn = document.createElement('button'); popBtn.textContent = 'Pop';
            popBtn.addEventListener('click', stackPop);
            controls.appendChild(pushBtn); controls.appendChild(popBtn);
        } else if (type === 'queue') {
            const enqBtn = document.createElement('button'); enqBtn.textContent = 'Enqueue';
            enqBtn.addEventListener('click', () => { const v = parseInt(document.getElementById('ds-input').value); if (!isNaN(v)) enqueue(v); document.getElementById('ds-input').value = Math.floor(Math.random()*99)+1; });
            const deqBtn = document.createElement('button'); deqBtn.textContent = 'Dequeue';
            deqBtn.addEventListener('click', dequeue);
            controls.appendChild(enqBtn); controls.appendChild(deqBtn);
        } else if (type === 'linkedlist') {
            const insBtn = document.createElement('button'); insBtn.textContent = 'Insert';
            insBtn.addEventListener('click', () => { const v = parseInt(document.getElementById('ds-input').value); if (!isNaN(v)) llInsert(v); document.getElementById('ds-input').value = Math.floor(Math.random()*99)+1; });
            const delBtn = document.createElement('button'); delBtn.textContent = 'Delete Last';
            delBtn.addEventListener('click', llDelete);
            controls.appendChild(insBtn); controls.appendChild(delBtn);
        } else if (type === 'bst') {
            const insBtn = document.createElement('button'); insBtn.textContent = 'Insert';
            insBtn.addEventListener('click', () => { const v = parseInt(document.getElementById('ds-input').value); if (!isNaN(v)) bstInsert(v); document.getElementById('ds-input').value = Math.floor(Math.random()*99)+1; });
            const inBtn = document.createElement('button'); inBtn.textContent = 'Inorder';
            inBtn.addEventListener('click', () => bstTraversal('inorder'));
            const preBtn = document.createElement('button'); preBtn.textContent = 'Preorder';
            preBtn.addEventListener('click', () => bstTraversal('preorder'));
            const postBtn = document.createElement('button'); postBtn.textContent = 'Postorder';
            postBtn.addEventListener('click', () => bstTraversal('postorder'));
            controls.appendChild(insBtn); controls.appendChild(inBtn); controls.appendChild(preBtn); controls.appendChild(postBtn);
        }

        const visual = document.createElement('div');
        visual.className = 'ds-visual';

        container.appendChild(controls);
        container.appendChild(visual);
        vizArea.appendChild(container);

        // Render initial state for stack/queue/linkedlist
        if (type === 'stack') renderStackVisual();
        else if (type === 'queue') renderQueueVisual();
        else if (type === 'linkedlist') renderLinkedListVisual();
    }

    return {
        init(algo) {
            switch (algo) {
                case 'stack': initStack(); break;
                case 'queue': initQueue(); break;
                case 'linkedlist': initLinkedList(); break;
                case 'bst': initBST(); break;
            }
        },
        run() {} // DS uses direct button controls
    };
})();
