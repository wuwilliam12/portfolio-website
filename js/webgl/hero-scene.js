/* Replace this file to change the hero animation while keeping the WebGL runtime.
 * Scene contract: shader sources, uniformNames, and draw(gl, uniforms, frameState).
 */
window.portfolioWebGLScene = {
    vertexSource: `
        attribute vec2 a_position;
        void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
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

            vec3 projectsBase = mix(vec3(0.018, 0.027, 0.052), vec3(0.88, 0.90, 0.93), u_lightTheme);
            vec3 projectsColor = mix(vec3(0.07, 0.19, 0.39), vec3(0.38, 0.51, 0.63), u_lightTheme);
            vec3 aboutBase = mix(vec3(0.008, 0.010, 0.020), vec3(0.83, 0.85, 0.88), u_lightTheme);
            vec3 aboutColor = mix(vec3(0.12, 0.12, 0.24), vec3(0.42, 0.39, 0.49), u_lightTheme);
            vec3 projectsScene = projectsBase + projectsColor * (blue * 0.35 + violet * 0.28 + teal * 0.12);
            vec3 aboutScene = aboutBase + aboutColor * (blue * 0.22 + violet * 0.18 + teal * 0.08);
            color = mix(color, projectsScene, step(0.5, u_sceneMode));
            color = mix(color, aboutScene, step(1.5, u_sceneMode));

            gl_FragColor = vec4(color, 1.0);
        }
    `,
    uniformNames: ["u_resolution", "u_pointer", "u_time", "u_lightTheme", "u_sceneMode"],
    draw(gl, uniforms, frame) {
        gl.uniform2f(uniforms.u_resolution, frame.width, frame.height);
        gl.uniform2f(uniforms.u_pointer, frame.pointer[0], frame.pointer[1]);
        gl.uniform1f(uniforms.u_time, frame.time);
        gl.uniform1f(uniforms.u_lightTheme, frame.theme === "light" ? 1 : 0);
        gl.uniform1f(uniforms.u_sceneMode, frame.scene === "about" ? 2 : frame.scene === "projects" ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
};
