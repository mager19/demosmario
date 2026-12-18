// Lata de soda en 3D, sin librerías. Las etiquetas se dibujan aquí, así que los textos
// y colores se cambian en SABORES y la lata se actualiza sola.

const SABORES = [
  { arriba: '#3d1f17', abajo: '#f3e6cb', sobre: '#f3e6cb', texto: '#3d1f17', nombre: ['PURO CAFÉ'], icono: 'grano' },
  { arriba: '#1f4d40', abajo: '#f3e6cb', sobre: '#f3e6cb', texto: '#1f4d40', nombre: ['SABOR A JAMAICA', 'Y AMARETTO'], icono: 'flor' },
  { arriba: '#f3e6cb', abajo: '#1f4d40', sobre: '#1f4d40', texto: '#f3e6cb', nombre: ['SABOR A', 'LIMONADA DE COCO'], icono: 'coco' },
];
const ANCHO = 1024;
const ALTO = 1290;
const VUELTA = Math.PI;

const TAZA = [
  'M57.1 11.3c4 .03 7.75-1.02 6.48-3.22-.78-1.34-3.85-2.12-4.48-3.58-.46-1.07.25-2.16 1.82-2.97',
  'M50.9 14.23c.18-1.17 3.57-2.08 7.68-2.08 2.18 0 4.07.21 5.53.62 1.1.32 1.78.77 1.78 1.28 0 1.14-3.06 2.04-7.34 2.04-2.45 0-4.61-.29-5.92-.75',
  'M50.9 14.23c.28 3.18 1.42 5.79 3.87 7.16 2.11 1.17 5.46 1.17 7.57 0 2.45-1.37 3.35-3.74 3.55-7.34',
  'M65.86 15.08c2.5-.84 3.8-.32 3.67 1.05-.14 1.48-2.01 2.48-4.62 2.6',
  'M51.24 19.17c-1.81.44-2.84 1.06-2.84 1.78 0 1.63 4.59 2.95 10.55 2.95 5.83 0 10.47-1.28 10.47-2.94 0-.47-.44-.88-1.22-1.27',
];

function dibujarEtiqueta(c, s) {
  const cx = ANCHO / 2;
  const corte = 800;
  c.fillStyle = s.arriba;
  c.fillRect(0, 0, ANCHO, ALTO);
  c.fillStyle = s.abajo;
  c.fillRect(0, corte, ANCHO, ALTO - corte);
  c.fillStyle = s.sobre;
  c.fillRect(0, 96, ANCHO, 7);

  // Emblema: guirnalda de hojas alrededor de la taza de la marca
  const cy = 410;
  c.strokeStyle = c.fillStyle = s.sobre;
  c.lineWidth = 8;
  for (const r of [226, 152]) { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); }
  for (let i = 0; i < 26; i++) {
    c.save();
    c.translate(cx, cy);
    c.rotate((i / 26) * Math.PI * 2);
    c.translate(0, -189);
    c.rotate(0.95);
    c.beginPath();
    c.moveTo(-31, 0);
    c.quadraticCurveTo(0, -23, 31, 0);
    c.quadraticCurveTo(0, 23, -31, 0);
    c.fill();
    c.strokeStyle = s.arriba;
    c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.stroke();
    c.restore();
  }
  c.save();
  c.translate(cx, cy - 4);
  c.scale(9.4, 9.4);
  c.translate(-59.2, -12.6);
  c.lineWidth = 1.25;
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = s.sobre;
  TAZA.forEach((d) => c.stroke(new Path2D(d)));
  c.restore();

  // Sello del sabor
  c.save();
  c.translate(cx, 722);
  c.fillStyle = s.sobre;
  c.beginPath(); c.arc(0, 0, 47, 0, 7); c.fill();
  c.fillStyle = c.strokeStyle = s.arriba;
  c.lineWidth = 6;
  if (s.icono === 'grano') {
    c.rotate(0.5);
    c.beginPath(); c.ellipse(0, 0, 20, 29, 0, 0, 7); c.fill();
    c.strokeStyle = s.sobre;
    c.beginPath(); c.moveTo(3, -27); c.bezierCurveTo(-13, -8, 13, 8, -3, 27); c.stroke();
  } else if (s.icono === 'flor') {
    for (let i = 0; i < 5; i++) {
      c.save(); c.rotate((i / 5) * Math.PI * 2); c.beginPath(); c.ellipse(0, -18, 11, 16, 0, 0, 7); c.fill(); c.restore();
    }
    c.fillStyle = s.sobre;
    c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill();
  } else {
    c.beginPath(); c.arc(0, 0, 33, 0, 7); c.fill();
    c.fillStyle = s.sobre;
    for (const [x, y] of [[-11, -8], [11, -8], [0, 11]]) { c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); }
  }
  c.restore();

  c.textAlign = 'center';
  c.fillStyle = s.texto;
  c.font = '900 128px Serif4, Georgia, serif';
  c.fillText('SODA', cx, 925);
  c.font = '900 106px Serif4, Georgia, serif';
  c.fillText('DE CAFÉ', cx, 1025);
  c.font = '700 45px Sans3, sans-serif';
  s.nombre.forEach((linea, i) => c.fillText(linea, cx, 1094 + i * 50));
  c.fillStyle = s.sobre;
  c.font = '700 38px Sans3, sans-serif';
  c.fillText('269 ml', cx + 250, 752);
}

const VERTICE = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FRAGMENTO = `
precision highp float;
uniform vec2 lienzo; uniform float giro; uniform vec3 fondo; uniform sampler2D etiqueta;
const float ALTURA = 4.40, SEN = .115, COS = .9934;

float radio(float h){
  float r = mix(.80, .88, smoothstep(0., .07, h));
  r = mix(r, 1., smoothstep(.04, .36, h));
  r = mix(r, .835, smoothstep(3.82, 4.24, h));
  r += .03 * smoothstep(4.25, 4.30, h) * (1. - smoothstep(4.36, 4.41, h));
  return r;
}
// Estudio: dos luces altas y estrechas, una ventana suave y el color del fondo en los bordes
float caja(float a, float centro, float ancho, float borde){
  return smoothstep(centro - ancho - borde, centro - ancho, a) * (1. - smoothstep(centro + ancho, centro + ancho + borde, a));
}
vec3 metal(float a, float b){
  float v = .34 + .5 * caja(a, -.62, .16, .16) + .42 * caja(a, .55, .22, .2) - .22 * caja(a, .02, .1, .2) + .2 * b;
  return mix(vec3(v), fondo, .22) ;
}
vec4 punto(vec2 q){
  float x = q.x, y = q.y, h = y, r = 1., c = 0.;
  for (int i = 0; i < 9; i++) {
    r = radio(clamp(h, 0., ALTURA));
    c = sqrt(max(0., 1. - x * x / (r * r)));
    h = (y + r * c * SEN) / COS;
  }
  if (h > ALTURA) {
    float z = (ALTURA * COS - y) / SEN, d = length(vec2(x, z));
    if (d > .85) return vec4(0.);
    float a = atan(x, z);
    float v = .55 + .3 * sin(a * 2. + .6) ;
    if (d < .79) v = .30 + .16 * sin(a * 2. + .6);
    if (d < .72) v = .62 + .22 * sin(a * 2. - .5) + .05 * sin(d * 60.);
    if (length(vec2(x * 1.5, z - .12)) < .3 && d < .7) v = .82;
    if (length(vec2(x * 1.6, z - .26)) < .12) v = .3;
    return vec4(mix(vec3(v), fondo, .15), 1.);
  }
  if (h < 0. || abs(x) > r) return vec4(0.);

  float ang = asin(clamp(x / r, -1., 1.));
  float pend = (radio(h + .02) - radio(h - .02)) / .04;
  vec3 n = normalize(vec3(sin(ang), -pend, cos(ang)));
  float brilloMetal = h < .07 || h > 4.24 ? 1. : 0.;
  vec3 base;

  if (brilloMetal > .5) {
    base = metal(ang / 1.5708, n.y);
  } else {
    float s = (ang + giro) / 3.14159265 + .5;
    vec2 uv = vec2(clamp(s, .002, 2.998) / 3., clamp((h - .07) / 4.17, 0., 1.));
    vec3 tinta = texture2D(etiqueta, uv).rgb;
    tinta *= tinta;
    // Volumen: la luz cae hacia los bordes
    float luz = .30 + .86 * pow(max(0., dot(n, normalize(vec3(-.28, .22, 1.)))), 1.15);
    base = tinta * luz;
    float a = ang / 1.5708;
    float alto = smoothstep(.1, .5, h) * (1. - smoothstep(3.75, 4.15, h));
    base += vec3(1., .98, .94) * (.40 * caja(a, -.60, .055, .05) * alto + .13 * caja(a, -.40, .10, .14) + .16 * caja(a, .66, .07, .08) * alto);
    // Hombro y base recogen la luz de arriba y la sombra de abajo
    base += vec3(1.) * .20 * max(0., n.y) * (.4 + caja(a, -.3, .3, .4));
    base *= 1. - .55 * max(0., -n.y);
    base *= mix(1., .62, 1. - smoothstep(0., .8, h));
    float borde = pow(1. - max(0., n.z), 3.2);
    base = mix(base, fondo * fondo * .85, borde * .5);
    base = sqrt(max(base, 0.));
  }
  return vec4(clamp(base, 0., 1.), 1.);
}
void main(){
  // Encuadre: la lata ocupa el ancho del lienzo con un margen mínimo
  float u = 2.06 / lienzo.x;
  vec4 s = vec4(0.);
  for (int i = 0; i < 4; i++) {
    vec2 d = vec2(i == 0 || i == 3 ? -.125 : .375, i < 2 ? -.375 : .125);
    s += punto(vec2((gl_FragCoord.x + d.x - lienzo.x * .5) * u, (gl_FragCoord.y + d.y) * u - .125));
  }
  gl_FragColor = s * .25;
}`;

// Devuelve pintar(posición, giro extra, color de fondo) o null si el navegador no tiene WebGL.
window.crearLata = function crearLata(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]]) {
    const sh = gl.createShader(tipo);
    gl.shaderSource(sh, codigo);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const [lienzo, giro, fondo] = ['lienzo', 'giro', 'fondo'].map(u);

  const tira = document.createElement('canvas');
  tira.width = ANCHO * SABORES.length;
  tira.height = ALTO;
  const c = tira.getContext('2d');
  SABORES.forEach((s, i) => {
    c.save();
    c.translate(i * ANCHO, 0);
    c.beginPath(); c.rect(0, 0, ANCHO, ALTO); c.clip();
    dibujarEtiqueta(c, s);
    c.restore();
  });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tira);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) {
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  return (pos, extra, [r, g, b]) => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(lienzo, w, h);
    gl.uniform1f(giro, pos * VUELTA + extra);
    gl.uniform3f(fondo, r / 255, g / 255, b / 255);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};
