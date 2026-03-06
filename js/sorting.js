/* =============================================
   SORTING.JS — Sorting Algorithm Visualizations
   ============================================= */

const SortingViz = (() => {
    let array = [];
    let bars = [];

    function generateArray(size) {
        array = [];
        for (let i = 0; i < size; i++) {
            array.push(Math.floor(Math.random() * 95) + 5);
        }
        return array;
    }

    function renderBars() {
        const vizArea = App.DOM.vizArea;
        vizArea.innerHTML = '';
        vizArea.style.alignItems = 'flex-end';
        bars = [];
        const maxVal = Math.max(...array);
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
            b.classList.remove('comparing', 'swapping', 'sorted', 'pivot', 'active', 'found');
        });
    }

    function setBarState(index, state) {
        if (bars[index]) {
            bars[index].className = 'bar' + (state ? ' ' + state : '');
        }
    }

    function updateBar(index) {
        const maxVal = Math.max(...array);
        if (bars[index]) {
            bars[index].style.height = (array[index] / maxVal * 85) + '%';
            bars[index].dataset.value = array[index];
        }
    }

    function markAllSorted() {
        bars.forEach((bar, i) => {
            setTimeout(() => {
                bar.classList.remove('comparing', 'swapping', 'pivot', 'active');
                bar.classList.add('sorted');
            }, i * 15);
        });
    }

    // ---- Bubble Sort ----
    async function bubbleSort() {
        const n = array.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                setBarState(j, 'comparing');
                setBarState(j + 1, 'comparing');
                App.stats.comparisons++;
                App.updateStatsUI();
                await App.delay();

                if (array[j] > array[j + 1]) {
                    setBarState(j, 'swapping');
                    setBarState(j + 1, 'swapping');
                    [array[j], array[j + 1]] = [array[j + 1], array[j]];
                    updateBar(j);
                    updateBar(j + 1);
                    App.stats.swaps++;
                    App.updateStatsUI();
                    await App.delay();
                }

                setBarState(j, '');
                setBarState(j + 1, '');
            }
            setBarState(n - i - 1, 'sorted');
        }
        setBarState(0, 'sorted');
        markAllSorted();
    }

    // ---- Selection Sort ----
    async function selectionSort() {
        const n = array.length;
        for (let i = 0; i < n - 1; i++) {
            let minIdx = i;
            setBarState(i, 'active');

            for (let j = i + 1; j < n; j++) {
                setBarState(j, 'comparing');
                App.stats.comparisons++;
                App.updateStatsUI();
                await App.delay();

                if (array[j] < array[minIdx]) {
                    if (minIdx !== i) setBarState(minIdx, '');
                    minIdx = j;
                    setBarState(minIdx, 'pivot');
                } else {
                    setBarState(j, '');
                }
            }

            if (minIdx !== i) {
                setBarState(i, 'swapping');
                setBarState(minIdx, 'swapping');
                [array[i], array[minIdx]] = [array[minIdx], array[i]];
                updateBar(i);
                updateBar(minIdx);
                App.stats.swaps++;
                App.updateStatsUI();
                await App.delay();
                setBarState(minIdx, '');
            }

            setBarState(i, 'sorted');
        }
        setBarState(array.length - 1, 'sorted');
        markAllSorted();
    }

    // ---- Insertion Sort ----
    async function insertionSort() {
        const n = array.length;
        setBarState(0, 'sorted');

        for (let i = 1; i < n; i++) {
            const key = array[i];
            setBarState(i, 'active');
            await App.delay();

            let j = i - 1;
            while (j >= 0 && array[j] > key) {
                setBarState(j, 'comparing');
                App.stats.comparisons++;
                App.updateStatsUI();

                array[j + 1] = array[j];
                updateBar(j + 1);
                await App.delay();
                setBarState(j, 'sorted');
                j--;
            }
            App.stats.comparisons++;
            array[j + 1] = key;
            updateBar(j + 1);
            App.stats.swaps++;
            App.updateStatsUI();

            for (let k = 0; k <= i; k++) {
                setBarState(k, 'sorted');
            }
            await App.delay();
        }
        markAllSorted();
    }

    // ---- Merge Sort ----
    async function mergeSort() {
        await mergeSortHelper(0, array.length - 1);
        markAllSorted();
    }

    async function mergeSortHelper(left, right) {
        if (left >= right) return;
        const mid = Math.floor((left + right) / 2);
        await mergeSortHelper(left, mid);
        await mergeSortHelper(mid + 1, right);
        await merge(left, mid, right);
    }

    async function merge(left, mid, right) {
        const leftArr = array.slice(left, mid + 1);
        const rightArr = array.slice(mid + 1, right + 1);
        let i = 0, j = 0, k = left;

        while (i < leftArr.length && j < rightArr.length) {
            setBarState(left + i, 'comparing');
            setBarState(mid + 1 + j, 'comparing');
            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            if (leftArr[i] <= rightArr[j]) {
                array[k] = leftArr[i];
                setBarState(k, 'active');
                i++;
            } else {
                array[k] = rightArr[j];
                setBarState(k, 'swapping');
                App.stats.swaps++;
                j++;
            }
            updateBar(k);
            App.updateStatsUI();
            k++;
            await App.delay();

            // Clear active states
            for (let x = left; x <= right; x++) {
                if (bars[x]) bars[x].classList.remove('comparing', 'swapping', 'active');
            }
        }

        while (i < leftArr.length) {
            array[k] = leftArr[i];
            updateBar(k);
            setBarState(k, 'active');
            await App.delay();
            setBarState(k, '');
            i++; k++;
        }

        while (j < rightArr.length) {
            array[k] = rightArr[j];
            updateBar(k);
            setBarState(k, 'active');
            await App.delay();
            setBarState(k, '');
            j++; k++;
        }

        // Mark merged section
        for (let x = left; x <= right; x++) {
            setBarState(x, 'sorted');
        }
    }

    // ---- Quick Sort ----
    async function quickSort() {
        await quickSortHelper(0, array.length - 1);
        markAllSorted();
    }

    async function quickSortHelper(low, high) {
        if (low < high) {
            const pi = await partition(low, high);
            await quickSortHelper(low, pi - 1);
            await quickSortHelper(pi + 1, high);
        } else if (low === high) {
            setBarState(low, 'sorted');
        }
    }

    async function partition(low, high) {
        const pivot = array[high];
        setBarState(high, 'pivot');
        let i = low - 1;

        for (let j = low; j < high; j++) {
            setBarState(j, 'comparing');
            App.stats.comparisons++;
            App.updateStatsUI();
            await App.delay();

            if (array[j] < pivot) {
                i++;
                if (i !== j) {
                    setBarState(i, 'swapping');
                    setBarState(j, 'swapping');
                    [array[i], array[j]] = [array[j], array[i]];
                    updateBar(i);
                    updateBar(j);
                    App.stats.swaps++;
                    App.updateStatsUI();
                    await App.delay();
                }
            }
            setBarState(j, '');
            if (i >= low) setBarState(i, '');
        }

        i++;
        setBarState(i, 'swapping');
        setBarState(high, 'swapping');
        [array[i], array[high]] = [array[high], array[i]];
        updateBar(i);
        updateBar(high);
        App.stats.swaps++;
        App.updateStatsUI();
        await App.delay();

        setBarState(i, 'sorted');
        setBarState(high, '');

        return i;
    }

    // ---- Public ----
    function init(size) {
        generateArray(size);
        renderBars();
    }

    async function run(algo) {
        switch (algo) {
            case 'bubble':    await bubbleSort(); break;
            case 'selection': await selectionSort(); break;
            case 'insertion': await insertionSort(); break;
            case 'merge':     await mergeSort(); break;
            case 'quick':     await quickSort(); break;
        }
    }

    return { init, run };
})();
