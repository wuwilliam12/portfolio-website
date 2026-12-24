/* Optional WebGL layer for future portfolio effects.
 * Public hooks: window.portfolioWebGL.setPointer(x, y), pause(), resume(), destroy().
 * Pointer coordinates are normalized from 0 to 1. The canvas never captures input.
 */
(function () {
    const canvas = document.querySelector(".webgl-canvas");
    if (!canvas) return;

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

    const vertexSource = `
        attribute vec2 a_position;
        void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
    `;
    const fragmentSource = `
        precision mediump float;
        uniform vec2 u_resolution;
        uniform vec2 u_pointer;
        uniform float u_time;
        uniform vec3 u_color;
        void main() {
            vec2 uv = gl_FragCoord.xy / u_resolution;
            vec2 pointer = u_pointer;
            float drift = sin(uv.x * 4.0 + u_time * 0.16) * 0.025;
            float glow = 1.0 - smoothstep(0.0, 0.7,
                length((uv - vec2(0.72, 0.55 + drift)) * vec2(0.8, 1.1)));
            float pointerGlow = 1.0 - smoothstep(0.0, 0.48,
                length((uv - pointer) * vec2(0.8, 1.0)));
            float alpha = (glow * 0.13 + pointerGlow * 0.045) * (1.0 - uv.y * 0.5);
            gl_FragColor = vec4(u_color, alpha);
        }
    `;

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

    const vertex = compile(gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) {
        canvas.hidden = true;
        return;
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
        return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
        resolution: gl.getUniformLocation(program, "u_resolution"),
        pointer: gl.getUniformLocation(program, "u_pointer"),
        time: gl.getUniformLocation(program, "u_time"),
        color: gl.getUniformLocation(program, "u_color")
    };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const section = canvas.closest("section");
    let pointer = [0.72, 0.55];
    let frame = 0;
    let start = performance.now();
    let visible = true;
    let destroyed = false;

    function resize() {
        const bounds = canvas.getBoundingClientRect();
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(bounds.width * ratio));
        canvas.height = Math.max(1, Math.round(bounds.height * ratio));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    }

    function draw(now) {
        frame = 0;
        if (destroyed || !visible || gl.isContextLost()) return;
        gl.useProgram(program);
        gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
        gl.uniform1f(uniforms.time, reducedMotion.matches ? 0 : (now - start) / 1000);
        const dark = document.documentElement.dataset.theme === "dark";
        gl.uniform3f(uniforms.color, dark ? 0.78 : 0.12, dark ? 0.84 : 0.24, dark ? 0.98 : 0.38);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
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
        if (!visible && frame) cancelAnimationFrame(frame);
        else render();
    });
    observer.observe(section || canvas);

    const onResize = () => { resize(); render(); };
    const onMotionChange = () => { start = performance.now(); render(); };
    const onContextLost = (event) => {
        event.preventDefault();
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
    };
    const onContextRestored = () => { resize(); render(); };
    window.addEventListener("resize", onResize, { passive: true });
    reducedMotion.addEventListener?.("change", onMotionChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    resize();
    render();

    window.portfolioWebGL = {
        setPointer,
        pause() { visible = false; if (frame) cancelAnimationFrame(frame); frame = 0; },
        resume() { visible = true; render(); },
        destroy() {
            destroyed = true;
            observer.disconnect();
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("resize", onResize);
            reducedMotion.removeEventListener?.("change", onMotionChange);
            canvas.removeEventListener("webglcontextlost", onContextLost);
            canvas.removeEventListener("webglcontextrestored", onContextRestored);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
        }
    };
})();
