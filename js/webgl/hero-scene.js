/* Replace this file to change the hero animation while keeping the WebGL runtime.
 * Scene contract: shader sources, uniformNames, and draw(gl, uniforms, frameState).
 */
window.portfolioWebGLScene = {
    vertexSource: `
        attribute vec2 a_position;
        varying vec2 v_uv;
        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            v_uv = (a_position + 1.0) * 0.5;
        }
    `,
    fragmentSource: `
        precision mediump float;
        uniform vec2 u_resolution;
        uniform vec2 u_pointer;
        uniform float u_time;
        uniform float u_lightTheme;
        uniform float u_sceneMode;

        float field(vec2 point, vec2 center, float radius) {
            return exp(-dot(point - center, point - center) / radius);
        }

        void main() {
            vec2 uv = gl_FragCoord.xy / u_resolution;
            vec2 point = uv;
            point.x *= u_resolution.x / u_resolution.y;
            float t = u_time * mix(0.11, 0.055, step(0.5, u_sceneMode));
            float aspect = u_resolution.x / u_resolution.y;
            vec2 pointer = vec2(u_pointer.x * aspect, u_pointer.y);

            vec2 blueCenter = vec2(aspect * (0.18 + 0.035 * sin(t)), 0.77 + 0.08 * cos(t * 0.8));
            vec2 violetCenter = vec2(aspect * (0.55 + 0.06 * cos(t * 0.7)), 0.20 + 0.09 * sin(t));
            vec2 tealCenter = vec2(aspect * (0.88 + 0.04 * sin(t * 0.9)), 0.76 + 0.07 * cos(t * 0.6));

            float blue = field(point, blueCenter, 0.12 * aspect);
            float violet = field(point, violetCenter, 0.20 * aspect);
            float teal = field(point, tealCenter, 0.15 * aspect);
            float pointerGlow = field(point, pointer, 0.13 * aspect) * 0.18;

            vec3 darkBase = vec3(0.035, 0.055, 0.105);
            vec3 darkBlue = vec3(0.08, 0.36, 0.78);
            vec3 darkViolet = vec3(0.40, 0.20, 0.76);
            vec3 darkTeal = vec3(0.03, 0.55, 0.54);
            vec3 lightBase = vec3(0.93, 0.91, 0.87);
            vec3 lightBlue = vec3(0.32, 0.56, 0.78);
            vec3 lightViolet = vec3(0.67, 0.48, 0.70);
            vec3 lightTeal = vec3(0.32, 0.65, 0.58);

            vec3 base = mix(darkBase, lightBase, u_lightTheme);
            vec3 blueColor = mix(darkBlue, lightBlue, u_lightTheme);
            vec3 violetColor = mix(darkViolet, lightViolet, u_lightTheme);
            vec3 tealColor = mix(darkTeal, lightTeal, u_lightTheme);
            vec3 color = mix(base, blueColor, clamp(blue * 0.78, 0.0, 0.78));
            color = mix(color, violetColor, clamp(violet * 0.67, 0.0, 0.67));
            color = mix(color, tealColor, clamp(teal * 0.72, 0.0, 0.72));
            color = mix(color, vec3(0.9, 0.76, 0.55), pointerGlow);

            if (u_sceneMode > 0.5 && u_sceneMode < 1.5) {
                // Beach / surf: a bright shore with slow, broken wave bands.
                vec3 sand = mix(vec3(0.39, 0.31, 0.20), vec3(0.88, 0.78, 0.59), u_lightTheme);
                vec3 sea = mix(vec3(0.035, 0.18, 0.25), vec3(0.24, 0.53, 0.59), u_lightTheme);
                float wave = sin(point.y * 13.0 + sin(point.x * 1.8 + t) * 1.8 - t * 2.0);
                float surf = smoothstep(0.35, 0.72, wave);
                float foam = smoothstep(0.76, 0.92, wave) * 0.22;
                color = mix(sand, sea, surf * 0.82);
                color = mix(color, mix(vec3(0.58, 0.72, 0.70), vec3(0.94, 0.96, 0.89), u_lightTheme), foam);
                color += teal * 0.025;
            } else if (u_sceneMode > 1.5 && u_sceneMode < 2.5) {
                // Coral reef / shallows: turquoise water with colorful reef pockets.
                vec3 lagoon = mix(vec3(0.015, 0.15, 0.19), vec3(0.34, 0.68, 0.64), u_lightTheme);
                vec3 reef = mix(vec3(0.06, 0.39, 0.39), vec3(0.25, 0.56, 0.48), u_lightTheme);
                vec3 coral = mix(vec3(0.46, 0.20, 0.24), vec3(0.77, 0.40, 0.34), u_lightTheme);
                float reefShape = clamp(blue * 0.48 + teal * 0.58 + violet * 0.23, 0.0, 0.9);
                color = mix(lagoon, reef, reefShape);
                color = mix(color, coral, clamp(violet * 0.42, 0.0, 0.35));
                color += vec3(0.025, 0.07, 0.06) * (0.5 + 0.5 * sin(point.y * 8.0 + t));
            } else if (u_sceneMode > 2.5) {
                // Deep sea: near-black water and sparse bioluminescent blooms.
                vec3 abyss = mix(vec3(0.004, 0.012, 0.027), vec3(0.11, 0.22, 0.29), u_lightTheme);
                vec3 glow = mix(vec3(0.025, 0.32, 0.46), vec3(0.25, 0.53, 0.59), u_lightTheme);
                float bloom = clamp(blue * 0.18 + teal * 0.12 + violet * 0.08, 0.0, 0.25);
                float shafts = pow(max(0.0, sin(point.x * 2.4 + t * 0.5)), 12.0) * max(0.0, point.y - 0.35) * 0.08;
                color = abyss + glow * (bloom + shafts);
            }

            gl_FragColor = vec4(color, 1.0);
        }
    `,
    scenes: {
        "tide-pools": { mode: 0, label: "Tide pools" },
        "beach-surf": { mode: 1, label: "Beach / surf" },
        "coral-shallows": { mode: 2, label: "Coral reef / shallows" },
        "deep-sea": { mode: 3, label: "Deep sea" }
    },
    uniformNames: ["u_resolution", "u_pointer", "u_time", "u_lightTheme", "u_sceneMode"],
    draw(gl, uniforms, frame) {
        gl.uniform2f(uniforms.u_resolution, frame.width, frame.height);
        gl.uniform2f(uniforms.u_pointer, frame.pointer[0], frame.pointer[1]);
        gl.uniform1f(uniforms.u_time, frame.time);
        gl.uniform1f(uniforms.u_lightTheme, frame.theme === "light" ? 1 : 0);
        const sceneMode = this.scenes[frame.scene]?.mode || 0;
        gl.uniform1f(uniforms.u_sceneMode, sceneMode);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
};
