const WORLD = /* glsl */ `
  // The fire goes out from the middle of the map, and later every bug turns the yellow of the logo.
  uniform float calm;
  uniform float formal;
  uniform vec3 heart;
  float getFire(vec3 spot, float now) { return 1.0 - 0.94 * smoothstep(0.0, 0.7, now - calm - distance(spot, heart) * 1.1); }
  float getFormalAge(vec3 spot, float now) { return now - formal - distance(spot, heart) * 0.8; }
  vec4 getView(vec3 spot) { return viewMatrix * vec4(spot, 1.0); }
`;

export const CUBE_VERTEX = /* glsl */ `
  ${WORLD}
  attribute vec3 center;
  attribute float seed;
  attribute float hit;
  uniform float time;
  uniform float size;
  uniform float spread;
  varying vec3 surface;
  varying vec3 facing;
  varying vec2 face;
  varying float heat;
  varying float formalAge;

  void main() {
    formalAge = getFormalAge(center, time);
    float turn = formalAge < 0.0 ? 0.0 : exp(-formalAge * 3.0);
    float since = time - hit;
    float flash = since < 0.0 ? 0.0 : exp(-since * 3.2);
    heat = since < 0.0 ? 0.0 : 0.35 + 0.35 * seed + (hit > spread ? 0.7 : 1.1) * flash;
    heat *= getFire(center, time);
    float near = smoothstep(0.015, 0.07, distance(cameraPosition, center));
    float scale = size * (0.7 + 0.6 * seed) * near * (1.0 + 0.4 * flash);
    scale *= 1.0 + 0.8 * turn;
    surface = center + position * scale;
    facing = normal;
    face = uv;
    gl_Position = projectionMatrix * getView(surface);
  }
`;

export const CUBE_FRAGMENT = /* glsl */ `
  ${WORLD}
  uniform vec3 head;
  uniform float power;
  uniform float lift;
  uniform vec3 red;
  varying vec3 surface;
  varying vec3 facing;
  varying vec2 face;
  varying float heat;
  varying float formalAge;
  uniform float veil;

  void main() {
    vec3 view = normalize(cameraPosition - surface);
    vec3 normal = normalize(facing);
    float away = distance(cameraPosition, surface);
    float key = 0.16 + 0.5 * max(0.0, dot(normal, normalize(vec3(-0.4, -0.9, 0.35))));
    float edge = max(abs(face.x - 0.5), abs(face.y - 0.5)) * 2.0;
    float line = smoothstep(1.0 - 0.1 - fwidth(edge), 1.0, edge);
    float fog = exp(-away * 0.55);
    vec3 color = vec3(0.86, 0.88, 0.95) * (key + line * 0.35) * fog * lift;

    // The light travelling down the route shines on whatever it passes.
    vec3 toHead = head - surface;
    float reach = length(toHead);
    float shine = power * (0.35 + max(0.0, dot(normal, toHead / reach))) / (1.0 + 420.0 * reach * reach);
    color += red * shine * 1.5;

    vec3 hot = red * (0.35 + key * 1.5 + line * 1.3) + vec3(1.0, 0.6, 0.45) * max(0.0, heat - 0.8) * (0.25 + line);
    color = mix(color, hot * heat * 1.7 * mix(1.0, exp(-away * 0.3) * 1.5, 0.6), min(1.0, heat * 2.5));
    float turned = smoothstep(0.0, 0.12, formalAge);
    vec3 yellow = vec3(1.0, 0.68, 0.03) * (0.5 + key * 1.6 + line * 0.9);
    color = mix(color, yellow * (1.0 + 0.5 * exp(-max(formalAge, 0.0) * 4.0)), turned);
    gl_FragColor = vec4(color * veil, 1.0);
  }
`;

// A link is a flat ribbon that always faces the camera.
export const LINK_VERTEX = /* glsl */ `
  ${WORLD}
  attribute vec3 start;
  attribute vec3 end;
  attribute vec2 hits;
  uniform float time;
  uniform float width;
  uniform float pixel;
  varying float along;
  varying float across;
  varying float heat;
  varying float thin;
  varying vec3 surface;
  varying float formalAge;

  void main() {
    vec3 spot = mix(start, end, position.x);
    vec4 view = getView(spot);
    vec3 direction = (viewMatrix * vec4(end - start, 0.0)).xyz;
    vec3 side = normalize(cross(direction, view.xyz) + vec3(1e-6));
    float least = pixel * -view.z;
    float wide = max(width, least);
    thin = width / wide;
    view.xyz += side * position.y * wide;
    along = position.x;
    across = position.y;
    surface = spot;
    float since = time - mix(hits.x, hits.y, position.x);
    heat = since < 0.0 ? 0.0 : 0.3 + 1.5 * exp(-since * 3.0);
    heat *= getFire(spot, time);
    formalAge = getFormalAge(spot, time);
    gl_Position = projectionMatrix * view;
  }
`;

export const LINK_FRAGMENT = /* glsl */ `
  ${WORLD}
  uniform vec3 head;
  uniform float power;
  uniform vec3 red;
  uniform float gain;
  uniform float veil;
  varying float along;
  varying float across;
  varying float heat;
  varying float thin;
  varying vec3 surface;
  varying float formalAge;

  void main() {
    float away = distance(cameraPosition, surface);
    float shape = 1.0 - smoothstep(0.35, 1.0, abs(across));
    float near = smoothstep(0.02, 0.09, away);
    float reach = distance(head, surface);
    vec3 color = vec3(0.6, 0.63, 0.7) * 0.26 * exp(-away * 0.55);
    color += red * power * 1.1 / (1.0 + 300.0 * reach * reach);
    color += red * heat * gain;
    color = mix(color, vec3(0.6, 0.42, 0.04) * 0.6, smoothstep(0.0, 0.2, formalAge));
    gl_FragColor = vec4(color * shape * near * mix(0.35 + 0.5 * min(heat, 1.0), 1.0, thin) * veil, 1.0);
  }
`;

export const DUST_VERTEX = /* glsl */ `
  ${WORLD}
  attribute float seed;
  uniform vec3 head;
  uniform float power;
  uniform float height;
  uniform float time;
  varying float glow;
  varying float lit;

  void main() {
    vec3 spot = position + 0.012 * vec3(sin(time * 0.6 + seed * 40.0), cos(time * 0.5 + seed * 70.0), sin(time * 0.4 + seed * 90.0));
    vec4 view = getView(spot);
    float away = -view.z;
    float reach = distance(spot, head);
    lit = power / (1.0 + 260.0 * reach * reach);
    glow = smoothstep(0.02, 0.1, away) * exp(-away * 1.5) * (0.3 + 0.7 * seed);
    gl_PointSize = clamp(0.0022 * height / away, 1.0, height * 0.02);
    gl_Position = projectionMatrix * view;
  }
`;

export const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 red;
  uniform float veil;
  varying float glow;
  varying float lit;

  void main() {
    float shape = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4((vec3(0.55, 0.6, 0.7) * 0.32 + red * lit * 1.6) * shape * glow * veil, 1.0);
  }
`;

export const COMET_VERTEX = /* glsl */ `
  uniform vec3 head;
  uniform float height;
  void main() {
    vec4 view = viewMatrix * vec4(head, 1.0);
    gl_PointSize = clamp(0.085 * height / -view.z, height * 0.09, height * 0.6);
    gl_Position = projectionMatrix * view;
  }
`;

export const COMET_FRAGMENT = /* glsl */ `
  uniform vec3 red;
  uniform float comet;
  void main() {
    float away = length(gl_PointCoord - 0.5) * 2.0;
    float glow = pow(max(0.0, 1.0 - away), 3.0) * 0.55;
    float core = smoothstep(0.13, 0.0, away);
    gl_FragColor = vec4((red * glow + (red + vec3(0.5, 0.45, 0.4)) * core * 1.6) * comet, 1.0);
  }
`;

export const SCREEN_VERTEX = /* glsl */ `
  varying vec2 spot;
  void main() {
    spot = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Blurs what sits nearer or farther than the subject, as a lens does.
export const LENS_FRAGMENT = /* glsl */ `
  uniform sampler2D picture;
  uniform sampler2D depth;
  uniform vec2 range;
  uniform float focus;
  uniform float aperture;
  uniform vec2 resolution;
  varying vec2 spot;

  float getAway(vec2 at) {
    float z = texture2D(depth, at).x * 2.0 - 1.0;
    return 2.0 * range.x * range.y / (range.y + range.x - z * (range.y - range.x));
  }
  float getBlur(float away) {
    return clamp(aperture * abs(away - focus) / away, 0.0, 0.02);
  }

  void main() {
    float away = getAway(spot);
    float own = getBlur(away);
    vec3 total = texture2D(picture, spot).rgb;
    float weight = 1.0;
    vec2 shape = vec2(resolution.y / resolution.x, 1.0);
    for (int index = 1; index < 26; index++) {
      float turn = float(index) * 2.39996;
      float radius = sqrt(float(index) / 26.0) * 0.02;
      vec2 at = spot + vec2(cos(turn), sin(turn)) * radius * shape;
      float other = getAway(at);
      float reach = getBlur(other);
      if (other > away) reach = min(reach, own);
      float share = smoothstep(radius - 0.0015, radius + 0.0015, reach);
      total += texture2D(picture, at).rgb * share;
      weight += share;
    }
    gl_FragColor = vec4(total / weight, 1.0);
  }
`;

// Smears each pixel along the path it took while the shutter was open, then grades the picture.
export const FINISH_FRAGMENT = /* glsl */ `
  uniform sampler2D picture;
  uniform sampler2D depth;
  uniform mat4 toWorld;
  uniform mat4 toEarlier;
  uniform float speed;
  uniform float punch;
  uniform float time;
  varying vec2 spot;

  float getNoise(vec2 at) {
    return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec4 world = toWorld * vec4(vec3(spot, texture2D(depth, spot).x) * 2.0 - 1.0, 1.0);
    vec4 earlier = toEarlier * vec4(world.xyz / world.w, 1.0);
    vec2 path = spot - (earlier.xy / max(earlier.w, 0.001) * 0.5 + 0.5);
    path *= min(1.0, 0.16 / max(length(path), 0.0001));

    vec2 middle = spot - 0.5;
    float edge = dot(middle, middle);
    float jitter = getNoise(gl_FragCoord.xy + fract(time) * 61.0);
    vec2 split = middle * edge * (0.004 + 0.022 * punch + 0.022 * speed);
    vec3 color = vec3(0.0);
    for (int index = 0; index < 12; index++) {
      vec2 at = spot - path * ((float(index) + jitter) / 12.0 - 0.5);
      color.r += texture2D(picture, at - split).r;
      color.g += texture2D(picture, at).g;
      color.b += texture2D(picture, at + split).b;
    }
    color /= 12.0;
    color = 1.0 - exp(-color * 1.3);
    // The vignette closes in as the camera speeds up.
    color *= 1.0 - smoothstep(0.42 - 0.2 * speed, 0.86 - 0.16 * speed, sqrt(edge)) * (0.7 + 0.25 * speed);
    color += (getNoise(floor(gl_FragCoord.xy / 1.5) + fract(time * 7.0) * 91.0) - 0.5) * 0.022;
    gl_FragColor = vec4(color + vec3(0.016, 0.016, 0.018), 1.0);
  }
`;
