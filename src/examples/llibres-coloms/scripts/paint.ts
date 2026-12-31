// Pintura espesa: color por domain warping, borde inferior con goterones y relieve
export const FRAG = `
precision highp float;
uniform vec2 r;
uniform float t, p, v;
uniform vec3 c0, c1, c2, c3, c4;
uniform vec2 m;
uniform vec4 d;
uniform vec3 dc;
float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x),
             mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
float fb(vec2 q) {
  float a = .5, s = 0.;
  for (int i = 0; i < 3; i++) {
    s += a * n(q);
    q = mat2(1.6, 1.2, -1.2, 1.6) * q;
    a *= .5;
  }
  return s;
}
float sm(float a, float b, float k) {
  float x = max(k - abs(a - b), 0.) / k;
  return min(a, b) - x * x * k * .25;
}
// distancia con signo a la pintura (negativa = dentro). y crece hacia abajo, en
// altos de pantalla
float sdf(vec2 q) {
  float A = r.x / r.y;
  float e = 1.12 - p * 1.5;
  float w =
      (n(vec2(q.x * 1.7 + 3., t * .05)) - .5) * .16 * smoothstep(0., .12, p);
  float s = q.y - (e + w);
  float cell = mix(.105, .15, step(.9, A));
  float id = floor(q.x / cell);
  for (int i = -1; i <= 1; i++) {
    float k = id + float(i);
    float seed = A < .9 ? k + 18. : k;
    float a = h(vec2(seed, 7.)), b = h(vec2(seed, 3.));
    if (a < .34) continue;
    float x = (k + .5 + (b - .5) * .55) * cell;
    float L = (.05 + .34 * a * a) * smoothstep(.03, .55, p) * (1. + v * .5);
    float R = .011 + .034 * b * b + .012 * a;
    float ye =
        e +
        (n(vec2(x * 1.7 + 3., t * .05)) - .5) * .16 * smoothstep(0., .12, p) +
        L;
    float yy = clamp(q.y, e - .2, ye);
    float taper = mix(.62, 1., smoothstep(ye - .12, ye, yy));
    s = sm(s, length(q - vec2(x, yy)) - R * taper, .075);
    float fall = max(0., p - .28 - .35 * b);
    if (a > .62) {
      float yd = ye + .02 + fall * fall * 3.4;
      s = sm(s,
             length((q - vec2(x, yd)) * vec2(1., .86)) -
                 R * .95 * smoothstep(0., .05, fall),
             .05);
    }
  }
  return s;
}
vec3 col(vec2 q) {
  vec2 z = q * 1.05 + vec2(0., p * .5);
  vec2 mm = (q - m);
  z += mm * exp(-dot(mm, mm) * 5.) * .35;
  vec2 a = vec2(fb(z + vec2(0., t * .045)), fb(z + vec2(5.2, 1.3 - t * .035)));
  vec2 b = vec2(fb(z + 2.3 * a + vec2(1.7, 9.2) + t * .03),
                fb(z + 2.3 * a + vec2(8.3, 2.8) - t * .026));
  float f = fb(z + 2.1 * b);
  vec3 c = mix(c0, c1, smoothstep(.22, .5, f));
  c = mix(c, c2, smoothstep(.42, .72, f + .28 * (b.x - .5)));
  c = mix(c, c3, smoothstep(.48, .78, a.y + .25 * (b.y - .5)) * .85);
  c = mix(c, c4, smoothstep(.6, .82, b.y) * .8);
  return c;
}
float drop(vec2 q) {
  float a = atan(q.y - d.y, q.x - d.x);
  float R = d.z;
  float w =
      (n(vec2(cos(a), sin(a)) * 2.2 + R * 1.3) - .5) * .22 * R * (1. - d.w) +
      (n(vec2(cos(a), sin(a)) * 5. + 9.) - .5) * .07 * R * (1. - d.w);
  return length((q - d.xy) *
                vec2(1., 1. + .2 * (1. - smoothstep(0., .18, R)))) -
         R - w;
}
void main() {
  vec2 q = vec2(gl_FragCoord.x, r.y - gl_FragCoord.y) / r.y;
  float px = 1.2 / r.y;
  vec4 o = vec4(0.);
  float s = p >= 1. ? 9. : sdf(q);
  if (s < .06) {
    float e = .004;
    vec2 g = vec2(sdf(q + vec2(e, 0.)) - s, sdf(q + vec2(0., e)) - s) / e;
    float T = .05;
    float k = clamp(1. + s / T, 0., 1.);
    float bev = k * k;  // 1 en el borde, 0 dentro
    vec3 N = normalize(vec3(g * bev * 1.5, 1.));
    vec3 L = normalize(vec3(-.45, -.75, .62));
    vec3 c = col(q + N.xy * .09 * bev);
    float df = dot(N, L);
    c *= 1. + (df > L.z ? .42 : .2) * (df - L.z);
    float sp = pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 46.);
    c += vec3(1., .96, .9) * sp * .75 * smoothstep(0., .25, bev);
    c = mix(c, c * 1.18 + .03, bev * .25);
    float al = 1. - smoothstep(-px, px, s);
    float sh = exp(-max(s, 0.) * 46.) * .2;
    o = vec4(c * al, al);
    o += vec4(.16, .03, 0., 1.) * sh * (1. - al) * vec4(1., 1., 1., 1.);
  }
  if (d.z > 0.) {
    float s2 = drop(q);
    if (s2 < .05) {
      float e = .004;
      vec2 g = vec2(drop(q + vec2(e, 0.)) - s2, drop(q + vec2(0., e)) - s2) / e;
      float k = clamp(1. + s2 / .06, 0., 1.);
      k *= k;
      k *= 1. - d.w;
      vec3 N = normalize(vec3(g * k * 1.5, 1.));
      vec3 L = normalize(vec3(-.45, -.75, .62));
      vec3 c = dc * (1. + .4 * (dot(N, L) - L.z));
      c += pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 46.) * .7 *
           smoothstep(0., .25, k);
      float al = 1. - smoothstep(-px, px, s2);
      float sh = exp(-max(s2, 0.) * 40.) * .22 * (1. - d.w);
      o = mix(o + vec4(0., 0., 0., sh) * (1. - o.a), vec4(c, 1.), al);
    }
  }
  o.rgb += (h(gl_FragCoord.xy) - .5) / 180. * o.a;
  gl_FragColor = o;
}`

interface State {
  t: number
  p: number
  v?: number
  m?: [number, number]
  d?: [number, number, number, number]
  dc?: string
}
export function createPaint(cv: HTMLCanvasElement, pal: string[]) {
  const g = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!g) return null
  const program = g.createProgram()!
  const buffer = g.createBuffer()
  const dispose = () => {
    g.deleteBuffer(buffer)
    g.deleteProgram(program)
  }
  function attach(type: number, code: string) {
    const shader = g!.createShader(type)!
    g!.shaderSource(shader, code)
    g!.compileShader(shader)
    g!.attachShader(program, shader)
    g!.deleteShader(shader)
  }
  attach(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')
  attach(g.FRAGMENT_SHADER, FRAG)
  g.bindAttribLocation(program, 0, 'a')
  g.linkProgram(program)
  if (!g.getProgramParameter(program, g.LINK_STATUS)) {
    dispose()
    return null
  }
  g.useProgram(program)
  g.bindBuffer(g.ARRAY_BUFFER, buffer)
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
  g.enableVertexAttribArray(0)
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
  const u = (name: string) => g.getUniformLocation(program, name)
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  pal.forEach((c, i) => g.uniform3fv(u('c' + i), rgb(c)))
  const uniforms = ['r', 't', 'p', 'v', 'm', 'd', 'dc'].map(u)
  const resize = (scale = 1) => {
    let ratio = Math.min(devicePixelRatio, 1.5)
    if (
      matchMedia('(hover:none),(max-width:767px)').matches &&
      innerWidth * innerHeight * ratio ** 2 > 1400000
    )
      ratio = 1
    cv.width = Math.round(innerWidth * ratio * scale)
    cv.height = Math.round(innerHeight * ratio * scale)
    g.viewport(0, 0, cv.width, cv.height)
    g.uniform2f(uniforms[0], cv.width, cv.height)
  }
  resize()
  return {
    resize,
    dispose,
    draw(o: State) {
      g.uniform1f(uniforms[1], o.t)
      g.uniform1f(uniforms[2], o.p)
      g.uniform1f(uniforms[3], o.v || 0)
      g.uniform2fv(uniforms[4], o.m || [9, 9])
      g.uniform4fv(uniforms[5], o.d || [0, 0, 0, 0])
      if (o.dc) g.uniform3fv(uniforms[6], rgb(o.dc))
      g.drawArrays(g.TRIANGLES, 0, 3)
    },
  }
}
