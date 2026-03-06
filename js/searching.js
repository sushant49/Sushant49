/* =============================================
   SEARCHING.JS — Search Algorithm Visualizations
   ============================================= */

const SearchingViz = (() => {
    let array = [];
    let bars = [];
    let searchTarget = null;

    function generateSortedArray(size) {
        array = [];
        const step = Math.floor(95 / size);
        for (let i = 0; i < size; i++) {
            array.push(Math.floor(Math.random() * step) + i * step + 5);
        }
        // Ensure sorted for binary search compatibility
        array.sort((a, b) => a - b);
        return array;
    }

    function renderBars() {
        const vizArea = App.DOM.vizArea;
        vizArea.innerHTML = '';
        vizArea.style.alignItems = 'flex-end';
        bars = [];
        const maxVal = Math.max(...array);

        // Add search target input to controls
        let searchControls = document.querySelector('.search-controls');
        if (!searchControls) {
            searchControls = document.createElement('div');
            searchControls.className = 'search-controls';
            searchControls.innerHTML = `
                <label for="search-target">Target</label>
                <input type="number" id="search-target" placeholder="Value" value="${searchTarget || array[Math.floor(Math.random() * array.length)]}">
            `;
            const controlsRight = document.querySelector('.controls-right');
            controlsRight.prepend(searchControls);
        }

        searchTarget = parseInt(document.getElementById('search-target')?.value) || array[Math.floor(Math.random() * array.length)];

        array.forEach((val, i) => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = (val / maxVal * 85) + '%';
            bar.dataset.value = val;
            vizArea.appendChild(bar);
            bars.push(bar);
        });
    }

    function clearClasses() {
        bars.forEach(b => {
            b.className = 'bar';
        });
    }

    function setBarState(index, state) {
        if (bars[index]) {
            bars[index].className = 'bar' + (state ? ' ' + state : '');
        }
    }

    // ---- Linear Search ----
    async function linearSearch() {
        const target = parseInt(document.getElementById('search-target')?.value) || searchTarget;

        for (let i = 0; i < array.length; i++) {
            setBarState(i, 'active');
            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            if (array[i] === target) {
                setBarState(i, 'found');
                App.stats.swaps = i; // Use swaps as "index found"
                App.updateStatsUI();
                return;
            }

            setBarState(i, 'out-of-range');
        }

        // Not found
        App.setStatus('Not Found', 'ready');
    }

    // ---- Binary Search ----
    async function binarySearch() {
        const target = parseInt(document.getElementById('search-target')?.value) || searchTarget;
        let left = 0;
        let right = array.length - 1;

        // Mark all as in-range initially
        for (let i = 0; i < array.length; i++) {
            setBarState(i, 'in-range');
        }
        await App.delay();

        while (left <= right) {
            const mid = Math.floor((left + right) / 2);

            // Mark out-of-range
            for (let i = 0; i < array.length; i++) {
                if (i < left || i > right) {
                    setBarState(i, 'out-of-range');
                } else if (i === mid) {
                    setBarState(i, 'active');
                } else {
                    setBarState(i, 'in-range');
                }
            }

            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            if (array[mid] === target) {
                setBarState(mid, 'found');
                App.stats.swaps = mid;
                App.updateStatsUI();
                return;
            } else if (array[mid] < target) {
                // Mark left half as out-of-range
                for (let i = left; i <= mid; i++) {
                    setBarState(i, 'out-of-range');
                }
                left = mid + 1;
            } else {
                // Mark right half as out-of-range
                for (let i = mid; i <= right; i++) {
                    setBarState(i, 'out-of-range');
                }
                right = mid - 1;
            }
            await App.delay();
        }

        // Not found
        App.setStatus('Not Found', 'ready');
    }

    // ---- Cleanup ----
    function removeSearchControls() {
        const sc = document.querySelector('.search-controls');
        if (sc) sc.remove();
    }

    // ---- Public ----
    function init(size) {
        generateSortedArray(size);
        renderBars();
    }

    async function run(algo) {
        switch (algo) {
            case 'linear': await linearSearch(); break;
            case 'binary': await binarySearch(); break;
        }
    }

    return { init, run, removeSearchControls };
})();
