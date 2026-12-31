(() => {
    const STORAGE_KEY = 'sqos.taskbar.preferences';
    const positions = new Set(['top-left', 'top', 'top-right', 'right', 'bottom-right', 'bottom', 'bottom-left', 'left']);

    function safeRead() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
        catch { return {}; }
    }

    function initTaskbar() {
        const taskbar = document.getElementById('taskbar');
        const panel = document.getElementById('taskbar-settings');
        if (!taskbar || !panel) return;

        const styleSelect = document.getElementById('taskbar-style');
        const positionSelect = document.getElementById('taskbar-position');
        const sizeInput = document.getElementById('taskbar-size');
        const sizeValue = document.getElementById('taskbar-size-value');
        const prefs = safeRead();
        let state = {
            style: prefs.style === 'macos' ? 'macos' : 'windows10',
            position: positions.has(prefs.position) ? prefs.position : 'bottom',
            size: Math.min(150, Math.max(70, Number(prefs.size) || 100)),
            detached: Boolean(prefs.detached),
            left: Number.isFinite(prefs.left) ? prefs.left : null,
            top: Number.isFinite(prefs.top) ? prefs.top : null
        };
        let drag = null;

        function persist() {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
            catch (error) { console.warn('Could not save taskbar preferences.', error); }
        }

        function render() {
            taskbar.dataset.style = state.style;
            taskbar.dataset.position = state.position;
            taskbar.dataset.detached = String(state.detached);
            taskbar.style.setProperty('--taskbar-scale', String(state.size / 100));
            if (state.detached) {
                const maxLeft = Math.max(0, window.innerWidth - taskbar.offsetWidth);
                const maxTop = Math.max(0, window.innerHeight - taskbar.offsetHeight);
                state.left = Math.max(0, Math.min(state.left ?? Math.round(window.innerWidth * 0.36), maxLeft));
                state.top = Math.max(0, Math.min(state.top ?? Math.round(window.innerHeight * 0.78), maxTop));
                taskbar.style.left = `${state.left}px`;
                taskbar.style.top = `${state.top}px`;
            } else {
                taskbar.style.removeProperty('left');
                taskbar.style.removeProperty('top');
            }
            styleSelect.value = state.style;
            positionSelect.value = state.position;
            sizeInput.value = String(state.size);
            sizeValue.value = `${state.size}%`;
            sizeValue.textContent = `${state.size}%`;
            document.getElementById('taskbar-detach').disabled = state.detached;
            document.getElementById('taskbar-attach').disabled = !state.detached;
            persist();
        }

        function setDetached(detached) {
            if (detached && !state.detached) {
                const rect = taskbar.getBoundingClientRect();
                state.left = rect.left;
                state.top = rect.top;
            }
            state.detached = detached;
            render();
        }

        const settingsButton = document.getElementById('open-taskbar-settings');
        const setPanelOpen = (open) => {
            panel.classList.toggle('hidden', !open);
            settingsButton.setAttribute('aria-expanded', String(open));
        };
        settingsButton.addEventListener('click', (event) => {
            event.stopPropagation();
            setPanelOpen(panel.classList.contains('hidden'));
        });
        panel.querySelector('[data-close-settings]').addEventListener('click', () => setPanelOpen(false));
        panel.addEventListener('click', (event) => event.stopPropagation());
        document.addEventListener('click', (event) => {
            if (!panel.classList.contains('hidden') && !panel.contains(event.target) && !settingsButton.contains(event.target)) setPanelOpen(false);
        });
        styleSelect.addEventListener('change', () => { state.style = styleSelect.value === 'macos' ? 'macos' : 'windows10'; render(); });
        positionSelect.addEventListener('change', () => {
            if (positions.has(positionSelect.value)) state.position = positionSelect.value;
            if (state.detached) setDetached(false);
            else render();
        });
        sizeInput.addEventListener('input', () => { state.size = Number(sizeInput.value); render(); });
        document.getElementById('taskbar-detach').addEventListener('click', () => setDetached(true));
        document.getElementById('taskbar-attach').addEventListener('click', () => setDetached(false));

        const menuButton = document.querySelector('button[open-startmenu]');
        document.getElementById('taskbar-start').addEventListener('click', (event) => { event.stopPropagation(); menuButton?.click(); });

        const handle = taskbar.querySelector('[data-drag-handle]');
        handle.addEventListener('pointerdown', (event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            const rect = taskbar.getBoundingClientRect();
            setDetached(true);
            drag = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
            handle.setPointerCapture?.(event.pointerId);
        });
        handle.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setDetached(true);
                handle.focus();
                taskbar.classList.add('taskbar-keyboard-move');
            }
        });
        handle.addEventListener('blur', () => taskbar.classList.remove('taskbar-keyboard-move'));
        handle.addEventListener('keydown', (event) => {
            if (!state.detached || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            const delta = event.shiftKey ? 24 : 8;
            if (event.key === 'ArrowLeft') state.left -= delta;
            if (event.key === 'ArrowRight') state.left += delta;
            if (event.key === 'ArrowUp') state.top -= delta;
            if (event.key === 'ArrowDown') state.top += delta;
            render();
        });
        document.addEventListener('pointermove', (event) => {
            if (!drag || event.pointerId !== drag.pointerId) return;
            state.left = event.clientX - drag.offsetX;
            state.top = event.clientY - drag.offsetY;
            render();
        });
        document.addEventListener('pointerup', (event) => {
            if (drag && event.pointerId === drag.pointerId) drag = null;
        });
        window.addEventListener('resize', () => { if (state.detached) render(); });

        render();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initTaskbar, { once: true });
    else initTaskbar();
})();
