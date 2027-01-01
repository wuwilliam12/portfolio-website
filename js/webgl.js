/* Shared WebGL compositor: each stage renders to an FBO, then scene FBOs blend to the canvas. */
(function () {
    const scene = window.portfolioWebGLScene;
    const canvas = document.querySelector("#ocean-scene-canvas");
    if (!scene || !canvas) return;

    const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "low-power"
    });
    if (!gl) {
        canvas.hidden = true;
        return;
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

    function createProgram(vertexSource, fragmentSource) {
        const vertex = compile(gl.VERTEX_SHADER, vertexSource);
        const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
        if (!vertex || !fragment) {
            if (vertex) gl.deleteShader(vertex);
            if (fragment) gl.deleteShader(fragment);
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
            return null;
        }
        return program;
    }

    const sceneProgram = createProgram(scene.vertexSource, scene.fragmentSource);
    const compositeProgram = createProgram(scene.vertexSource, `
        precision mediump float;
        uniform sampler2D u_fromScene;
        uniform sampler2D u_toScene;
        uniform float u_transition;
        varying vec2 v_uv;
        void main() {
            vec4 fromColor = texture2D(u_fromScene, v_uv);
            vec4 toColor = texture2D(u_toScene, v_uv);
            gl_FragColor = mix(fromColor, toColor, u_transition);
        }
    `);
    if (!sceneProgram || !compositeProgram) {
        canvas.hidden = true;
        if (sceneProgram) gl.deleteProgram(sceneProgram);
        if (compositeProgram) gl.deleteProgram(compositeProgram);
        return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const scenePosition = gl.getAttribLocation(sceneProgram, "a_position");
    const sceneUniforms = Object.fromEntries(scene.uniformNames.map((name) => [name, gl.getUniformLocation(sceneProgram, name)]));
    const compositePosition = gl.getAttribLocation(compositeProgram, "a_position");
    const compositeUniforms = {
        from: gl.getUniformLocation(compositeProgram, "u_fromScene"),
        to: gl.getUniformLocation(compositeProgram, "u_toScene"),
        mix: gl.getUniformLocation(compositeProgram, "u_transition")
    };

    function bindQuad(program, position) {
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    }

    function createTarget() {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const framebuffer = gl.createFramebuffer();
        return { texture, framebuffer, width: 0, height: 0 };
    }

    const targets = [createTarget(), createTarget()];

    function resizeTarget(target, width, height) {
        if (target.width === width && target.height === height) return;
        target.width = width;
        target.height = height;
        gl.bindTexture(gl.TEXTURE_2D, target.texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
    }

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointer = [0.72, 0.55];
    let frame = 0;
    let start = performance.now();
    let stageVisible = false;
    let manuallyPaused = false;
    let destroyed = false;
    let activeScene = "tide-pools";
    let fromScene = activeScene;
    let toScene = activeScene;
    let activeTheme = document.documentElement.dataset.theme || "dark";
    let fromTheme = activeTheme;
    let toTheme = activeTheme;
    let transitionStart = 0;
    let transitionDuration = 900;
    let transitioning = false;

    function canRender() {
        return stageVisible && !manuallyPaused && !document.hidden && !destroyed;
    }

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.round(window.innerWidth * ratio));
        const height = Math.max(1, Math.round(window.innerHeight * ratio));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        targets.forEach((target) => resizeTarget(target, width, height));
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function renderScene(target, sceneName, themeName, now) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
        gl.viewport(0, 0, target.width, target.height);
        bindQuad(sceneProgram, scenePosition);
        scene.draw(gl, sceneUniforms, {
            width: target.width,
            height: target.height,
            pointer,
            time: motionPreference.matches ? 0 : (now - start) / 1000,
            theme: themeName,
            scene: sceneName
        });
    }

    function composite(fromTarget, toTarget, progress) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        bindQuad(compositeProgram, compositePosition);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fromTarget.texture);
        gl.uniform1i(compositeUniforms.from, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, toTarget.texture);
        gl.uniform1i(compositeUniforms.to, 1);
        gl.uniform1f(compositeUniforms.mix, progress);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function draw(now) {
        frame = 0;
        if (!canRender() || gl.isContextLost()) return;

        if (transitioning) {
            renderScene(targets[0], fromScene, fromTheme, now);
            renderScene(targets[1], toScene, toTheme, now);
            const progress = transitionDuration <= 0 ? 1 : Math.min(1, (now - transitionStart) / transitionDuration);
            composite(targets[0], targets[1], progress);
            if (progress >= 1) {
                activeScene = toScene;
                activeTheme = toTheme;
                transitioning = false;
            }
        } else {
            renderScene(targets[0], activeScene, activeTheme, now);
            composite(targets[0], targets[0], 1);
        }

        if (!motionPreference.matches || transitioning) frame = requestAnimationFrame(draw);
    }

    function render() {
        if (!frame && canRender()) frame = requestAnimationFrame(draw);
    }

    function setScene(sceneName, duration = 900) {
        if (!scene.scenes?.[sceneName] || sceneName === toScene) return;
        fromScene = transitioning ? toScene : activeScene;
        fromTheme = transitioning ? toTheme : activeTheme;
        toScene = sceneName;
        toTheme = document.documentElement.dataset.theme || activeTheme;
        transitionDuration = motionPreference.matches ? 0 : Math.max(0, duration);
        transitionStart = performance.now();
        transitioning = transitionDuration > 0 && (fromScene !== toScene || fromTheme !== toTheme);
        if (!transitioning) {
            activeScene = toScene;
            activeTheme = toTheme;
        }
        render();
    }

    function setTheme(themeName, duration = 900) {
        if ((themeName !== "light" && themeName !== "dark") || themeName === toTheme) return;
        fromScene = transitioning ? toScene : activeScene;
        toScene = fromScene;
        fromTheme = transitioning ? toTheme : activeTheme;
        toTheme = themeName;
        transitionDuration = motionPreference.matches ? 0 : Math.max(0, duration);
        transitionStart = performance.now();
        transitioning = transitionDuration > 0 && fromTheme !== toTheme;
        if (!transitioning) {
            activeScene = toScene;
            activeTheme = toTheme;
        }
        render();
    }

    function setPointer(x, y) {
        pointer = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, 1 - y))];
        render();
    }

    function setStageVisible(value) {
        stageVisible = value;
        canvas.classList.toggle("is-active", canRender());
        if (!canRender() && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        } else {
            render();
        }
    }

    function onResize() { resize(); render(); }
    function onMotionChange() {
        start = performance.now();
        if (motionPreference.matches && transitioning) {
            activeScene = toScene;
            activeTheme = toTheme;
            transitioning = false;
        }
        render();
    }
    function onContextLost(event) {
        event.preventDefault();
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
    }
    function onContextRestored() { resize(); render(); }

    resize();
    window.addEventListener("resize", onResize, { passive: true });
    motionPreference.addEventListener?.("change", onMotionChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    let visibilityFrame = 0;
    let activeStage = document.documentElement.dataset.stage || null;
    function updateStage() {
        visibilityFrame = 0;
        const stage = document.elementsFromPoint(Math.round(window.innerWidth / 2), Math.round(window.innerHeight / 2))
            .map((element) => element.closest?.("[data-stage]"))
            .find(Boolean);
        const nextStage = stage?.dataset.stage;
        if (nextStage && nextStage !== activeStage) {
            const previousStage = activeStage;
            activeStage = nextStage;
            document.documentElement.dataset.stage = nextStage;
            const duration = 900;
            setScene(nextStage, duration);
            window.dispatchEvent(new CustomEvent("portfolio:stagechange", {
                detail: { stage: nextStage, previousStage, element: stage, duration }
            }));
        }
        setStageVisible(Boolean(stage));
    }
    function onThemeChange(event) {
        setTheme(event.detail?.theme || document.documentElement.dataset.theme || "dark");
    }
    function scheduleStageUpdate() {
        if (!visibilityFrame) visibilityFrame = requestAnimationFrame(updateStage);
    }

    window.addEventListener("scroll", scheduleStageUpdate, { passive: true });
    window.addEventListener("resize", scheduleStageUpdate, { passive: true });
    document.addEventListener("visibilitychange", scheduleStageUpdate);
    window.addEventListener("portfolio:themechange", onThemeChange);
    scheduleStageUpdate();

    window.portfolioWebGL = {
        setPointer,
        setScene,
        setTheme,
        pause(sceneName) {
            if (sceneName && sceneName !== activeScene && sceneName !== toScene) return;
            manuallyPaused = true;
            canvas.classList.remove("is-active");
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
        },
        resume(sceneName) {
            if (sceneName && sceneName !== activeScene && sceneName !== toScene) return;
            manuallyPaused = false;
            canvas.classList.toggle("is-active", canRender());
            render();
        },
        destroy() {
            destroyed = true;
            if (frame) cancelAnimationFrame(frame);
            if (visibilityFrame) cancelAnimationFrame(visibilityFrame);
            window.removeEventListener("scroll", scheduleStageUpdate);
            window.removeEventListener("resize", scheduleStageUpdate);
            window.removeEventListener("resize", onResize);
            document.removeEventListener("visibilitychange", scheduleStageUpdate);
            window.removeEventListener("portfolio:themechange", onThemeChange);
            motionPreference.removeEventListener?.("change", onMotionChange);
            canvas.removeEventListener("webglcontextlost", onContextLost);
            canvas.removeEventListener("webglcontextrestored", onContextRestored);
            targets.forEach((target) => {
                gl.deleteFramebuffer(target.framebuffer);
                gl.deleteTexture(target.texture);
            });
            gl.deleteBuffer(buffer);
            gl.deleteProgram(sceneProgram);
            gl.deleteProgram(compositeProgram);
        }
    };
})();
