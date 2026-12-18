export const homeHeroVertexShader = `
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const homeHeroFragmentShader = `
// Use high float precision when available, with medium precision as a device fallback.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

// Elapsed active time animates the colour field.
uniform float u_time;
// JavaScript supplies drawing-buffer dimensions to normalize coordinates for each canvas size.
uniform vec2 u_resolution;
// Pointer position locally influences the flowing pattern.
uniform vec2 u_mouse;

void main() {
  // gl_FragCoord is the current pixel position; raw pixel values vary with canvas dimensions.
  // Centre the coordinates and divide by canvas height to correct for aspect ratio.
  vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / u_resolution.y;
  float time = u_time * 0.16;
  // A distance falloff affects nearby pixels more, gently bending flow toward the pointer.
  float mouseInfluence = exp(-length(p - u_mouse) * 3.2);
  p += normalize(p - u_mouse + vec2(0.0001)) * mouseInfluence * 0.035;

  // Layered sine and cosine waves create organic motion; smoothstep softens colour-region edges.
  float foldA = sin(p.x * 2.0 + sin(p.y * 1.7 + time) * 0.8 - time);
  float foldB = cos(p.y * 2.5 - p.x * 1.15 + sin(p.x * 1.3 + time * 0.7));
  float folds = 0.5 + 0.5 * sin(p.x * 2.1 + p.y * 0.85 + foldA * 0.95 + foldB * 0.4 + time);
  float lavenderLight = smoothstep(0.68, 0.98, folds + 0.08 * sin(p.y * 2.8 - time));
  float magentaLight = smoothstep(0.22, 0.82, folds);

  // Blend the brand palette: deep plum #21132D, royal purple #800080,
  // magenta #C218B8 and soft lavender #EEDCF5 (sRGB values / 255).
  vec3 plum = vec3(0.129, 0.075, 0.176);
  vec3 royalPurple = vec3(0.502, 0.0, 0.502);
  vec3 magenta = vec3(0.761, 0.094, 0.722);
  vec3 lavender = vec3(0.933, 0.863, 0.961);
  vec3 colour = mix(plum, royalPurple, magentaLight * 0.8);
  colour = mix(colour, magenta, magentaLight * 0.52);
  colour = mix(colour, lavender, lavenderLight * 0.46);
  // A small wave adds subtle brightness variation across the field.
  colour *= 0.88 + 0.12 * sin(p.y * 1.9 + foldA + time * 0.45);

  // Partial alpha lets the hero image and overlay contribute to the final colour.
  gl_FragColor = vec4(colour * 0.84, 0.84);
}
`;
