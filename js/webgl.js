/* Generic WebGL runtime. Replace js/webgl/hero-scene.js to change the scene visuals. */
(function () {
    const scene = window.portfolioWebGLScene;
    const canvases = [...document.querySelectorAll(".webgl-canvas[data-scene]")];
    if (!scene || !canvases.length) return;

    const renderers = canvases.map(createRenderer).filter(Boolean);

    window.portfolioWebGL = {
        setPointer(x, y, sceneName) {
            renderers.forEach((renderer) => {
                if (!sceneName || renderer.name === sceneName) renderer.setPointer(x, y);
            });
        },
        pause(sceneName) {
            renderers.forEach((renderer) => {
                if (!sceneName || renderer.name === sceneName) renderer.pause();
            });
        },
        resume(sceneName) {
            renderers.forEach((renderer) => {
                if (!sceneName || renderer.name === sceneName) renderer.resume();
            });
        },
        destroy() { renderers.forEach((renderer) => renderer.destroy()); }
    };

    function createRenderer(canvas) {
        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            depth: false,
            powerPreference: "low-power"
        });
        if (!gl) {
            canvas.hidden = true;
            return null;
        }

        function compile(type, source) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                gl.deleteShader(shader);
                return null;
            }
            return shader;
        }

        const vertex = compile(gl.VERTEX_SHADER, scene.vertexSource);
        const fragment = compile(gl.FRAGMENT_SHADER, scene.fragmentSource);
        if (!vertex || !fragment) {
            canvas.hidden = true;
            return null;
        }

        const program = gl.createProgram();
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        gl.deleteShader(vertex);
        gl.deleteShader(fragment);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            canvas.hidden = true;
            return null;
        }

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.useProgram(program);
        const position = gl.getAttribLocation(program, "a_position");
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const uniforms = Object.fromEntries(scene.uniformNames.map((name) => [name, gl.getUniformLocation(program, name)]));
        const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const root = canvas.closest(".hero-stage, .webgl-section") || canvas.parentElement;
        let pointer = [0.72, 0.55];
        let frame = 0;
        let start = performance.now();
        let visible = false;
        let destroyed = false;

        function resize() {
            const rootBounds = root.getBoundingClientRect();
            const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.style.height = `${rootBounds.height}px`;
            const bounds = canvas.getBoundingClientRect();
            canvas.width = Math.max(1, Math.round(bounds.width * ratio));
            canvas.height = Math.max(1, Math.round(bounds.height * ratio));
            gl.viewport(0, 0, canvas.width, canvas.height);
        }

        function draw(now) {
            frame = 0;
            if (destroyed || !visible || gl.isContextLost()) return;
            gl.useProgram(program);
            scene.draw(gl, uniforms, {
                width: canvas.width,
                height: canvas.height,
                pointer,
                time: motionPreference.matches ? 0 : (now - start) / 1000,
                theme: document.documentElement.dataset.theme,
                scene: canvas.dataset.scene
            });
            if (!motionPreference.matches) frame = requestAnimationFrame(draw);
        }

        function render() {
            if (!frame && visible && !destroyed) frame = requestAnimationFrame(draw);
        }

        function setPointer(x, y) {
            pointer = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, 1 - y))];
            render();
        }

        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            canvas.classList.toggle("is-active", visible);
            if (!visible && frame) cancelAnimationFrame(frame);
            else render();
        }, { threshold: 0.01 });
        observer.observe(root);

        const onResize = () => { resize(); render(); };
        const onMotionChange = () => { start = performance.now(); render(); };
        const onContextLost = (event) => {
            event.preventDefault();
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
        };
        const onContextRestored = () => { resize(); render(); };
        window.addEventListener("resize", onResize, { passive: true });
        motionPreference.addEventListener?.("change", onMotionChange);
        canvas.addEventListener("webglcontextlost", onContextLost);
        canvas.addEventListener("webglcontextrestored", onContextRestored);
        resize();

        return {
            name: canvas.dataset.scene,
            setPointer,
            pause() {
                visible = false;
                if (frame) cancelAnimationFrame(frame);
                frame = 0;
            },
            resume() { visible = true; render(); },
            destroy() {
                destroyed = true;
                observer.disconnect();
                if (frame) cancelAnimationFrame(frame);
                window.removeEventListener("resize", onResize);
                motionPreference.removeEventListener?.("change", onMotionChange);
                canvas.removeEventListener("webglcontextlost", onContextLost);
                canvas.removeEventListener("webglcontextrestored", onContextRestored);
                gl.deleteBuffer(buffer);
                gl.deleteProgram(program);
            }
        };
    }
})();
