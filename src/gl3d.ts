/**
 * Projects a flat device image into 3D with WebGL: the front face carries the image,
 * and the device's rounded outline is extruded into side walls so it reads as a solid object.
 * All sizes are in logical canvas px; `k` is the output pixel multiplier.
 */

export interface Slab { x: number; y: number; w: number; h: number; r: number; t: number }

/**
 * One solid piece of a device. `quad` is the textured front face (centre-relative, y down),
 * `uv` the part of `tex` it shows, `slab` the outline extruded behind it, and `m` an optional
 * row-major 3x4 transform (y up) that places the piece, e.g. a laptop lid hinged back or a base lying flat.
 */
export interface Part {
  tex: HTMLCanvasElement
  uv: [number, number, number, number]
  quad: { x: number; y: number; w: number; h: number }
  slab: Slab
  edge: string
  m?: number[]
}

export interface Project3D {
  parts: Part[]
  tilt: number // degrees, positive leans the top away
  turn: number // degrees, positive turns the right side away
  spin: number // degrees, clockwise, around the device's own face
  depth: number // 0 = isometric (no perspective), 1 = strong perspective
  k: number
  metal?: number // 0 = matte side walls, 1 = polished metal
}

/** Row-major 3x4 transforms (y up, z toward the viewer). */
export const affine = {
  rotX(deg: number, py = 0, pz = 0): number[] {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
    // T(p) * Rx * T(-p)
    return [1, 0, 0, 0, 0, c, -s, py - (c * py - s * pz), 0, s, c, pz - (s * py + c * pz)]
  },
  then(a: number[], b: number[]): number[] {
    // apply b first, then a
    const o = new Array(12).fill(0)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        let v = 0
        for (let k = 0; k < 3; k++) v += a[i * 4 + k] * b[k * 4 + j]
        if (j === 3) v += a[i * 4 + 3]
        o[i * 4 + j] = v
      }
    }
    return o
  },
  translate(x: number, y: number, z: number): number[] {
    return [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]
  },
}

const VS = `#version 300 es
in vec3 aPos;
in vec2 aUV;
in vec3 aNormal;
uniform mat4 uMVP;
uniform mat3 uRot;
out vec2 vUV;
out float vLight;
out vec3 vN;
void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  vUV = aUV;
  vec3 n = normalize(uRot * aNormal);
  vN = n;
  float d = max(dot(n, normalize(vec3(-0.45, 0.6, 0.65))), 0.0);
  vLight = 0.45 + 0.55 * d;
}`

const FS = `#version 300 es
precision highp float;
in vec2 vUV;
in float vLight;
in vec3 vN;
uniform sampler2D uTex;
uniform int uTextured;
uniform vec3 uColor;
uniform float uMetal;
out vec4 outColor;
void main() {
  if (uTextured == 1) {
    vec4 c = texture(uTex, vUV);
    if (c.a < 0.004) discard;
    outColor = c;
  } else {
    vec3 n = normalize(vN);
    vec3 v = vec3(0.0, 0.0, 1.0);
    // Two lights: a key light up-left and a soft rim from the right, like a studio product shot.
    float s1 = pow(max(dot(n, normalize(normalize(vec3(-0.45, 0.6, 0.65)) + v)), 0.0), 38.0);
    float s2 = pow(max(dot(n, normalize(normalize(vec3(0.7, -0.2, 0.5)) + v)), 0.0), 16.0);
    // Metal reflects a horizon: bright above, dark below, which gives the side walls bands.
    float env = 0.75 + 0.5 * smoothstep(-0.6, 0.6, n.y);
    vec3 matte = uColor * vLight;
    vec3 metal = uColor * (0.35 + 0.55 * vLight) * env + vec3(0.85) * s1 + mix(uColor, vec3(1.0), 0.5) * s2 * 0.45
      + vec3(0.24) * pow(max(n.y, 0.0), 2.0) + vec3(0.05);
    outColor = vec4(mix(matte, metal, uMetal), 1.0);
  }
}`

interface GLState {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  prog: WebGLProgram
  vao: WebGLVertexArrayObject
  buf: WebGLBuffer
  tex: WebGLTexture
  u: { mvp: WebGLUniformLocation; rot: WebGLUniformLocation; textured: WebGLUniformLocation; color: WebGLUniformLocation; metal: WebGLUniformLocation }
}

let state: GLState | null | undefined

function init(): GLState | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true, alpha: true })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link')

  const vao = gl.createVertexArray()!
  const buf = gl.createBuffer()!
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  const stride = 8 * 4
  const attr = (name: string, size: number, offset: number) => {
    const loc = gl.getAttribLocation(prog, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset)
  }
  attr('aPos', 3, 0)
  attr('aUV', 2, 12)
  attr('aNormal', 3, 20)

  const tex = gl.createTexture()!
  return {
    canvas, gl, prog, vao, buf, tex,
    u: {
      mvp: gl.getUniformLocation(prog, 'uMVP')!,
      rot: gl.getUniformLocation(prog, 'uRot')!,
      textured: gl.getUniformLocation(prog, 'uTextured')!,
      color: gl.getUniformLocation(prog, 'uColor')!,
      metal: gl.getUniformLocation(prog, 'uMetal')!,
    },
  }
}

function hexRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  const n = m ? parseInt(m[1], 16) : 0x1c1c1e
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** Rotation (y up, z toward the viewer): tilt * turn * spin, so spin turns the device on its own face. Row-major 3x3. */
export function rotation(tilt: number, turn: number, spin: number) {
  const rad = Math.PI / 180
  const a = turn * rad, b = -tilt * rad, c = -spin * rad
  const Ry = [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]
  const Rx = [1, 0, 0, 0, Math.cos(b), -Math.sin(b), 0, Math.sin(b), Math.cos(b)]
  const Rz = [Math.cos(c), -Math.sin(c), 0, Math.sin(c), Math.cos(c), 0, 0, 0, 1]
  const mul = (p: number[], q: number[]) => {
    const o = new Array(9).fill(0)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let t = 0; t < 3; t++) o[i * 3 + j] += p[i * 3 + t] * q[t * 3 + j]
    return o
  }
  return mul(Rx, mul(Ry, Rz))
}

/** Rounded-rect outline (y up), counter-clockwise, with outward normals per point. */
function outline(cx: number, cy: number, w: number, h: number, r: number) {
  r = Math.max(0.0001, Math.min(r, w / 2, h / 2))
  const hw = w / 2, hh = h / 2
  const corners: [number, number, number][] = [
    [cx + hw - r, cy + hh - r, 0],
    [cx - hw + r, cy + hh - r, 90],
    [cx - hw + r, cy - hh + r, 180],
    [cx + hw - r, cy - hh + r, 270],
  ]
  const pts: { x: number; y: number; nx: number; ny: number }[] = []
  const steps = 14
  for (const [ox, oy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((start + (90 * i) / steps) * Math.PI) / 180
      pts.push({ x: ox + Math.cos(a) * r, y: oy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) })
    }
  }
  return pts
}

interface Built { verts: number[]; sides: number; part: Part }

function buildPart(part: Part): Built {
  const m = part.m ?? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]
  const verts: number[] = []
  const v = (x: number, y: number, z: number, uu: number, vv: number, nx: number, ny: number, nz: number) => {
    verts.push(
      m[0] * x + m[1] * y + m[2] * z + m[3],
      m[4] * x + m[5] * y + m[6] * z + m[7],
      m[8] * x + m[9] * y + m[10] * z + m[11],
      uu, vv,
      m[0] * nx + m[1] * ny + m[2] * nz,
      m[4] * nx + m[5] * ny + m[6] * nz,
      m[8] * nx + m[9] * ny + m[10] * nz,
    )
  }
  const { slab, quad, uv } = part
  const t = slab.t
  if (t > 0) {
    const pts = outline(slab.x + slab.w / 2, -(slab.y + slab.h / 2), slab.w, slab.h, slab.r)
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length]
      const zf = t / 2, zb = -t / 2
      v(p.x, p.y, zf, 0, 0, p.nx, p.ny, 0)
      v(p.x, p.y, zb, 0, 0, p.nx, p.ny, 0)
      v(q.x, q.y, zb, 0, 0, q.nx, q.ny, 0)
      v(p.x, p.y, zf, 0, 0, p.nx, p.ny, 0)
      v(q.x, q.y, zb, 0, 0, q.nx, q.ny, 0)
      v(q.x, q.y, zf, 0, 0, q.nx, q.ny, 0)
    }
  }
  const sides = verts.length / 8
  const x0 = quad.x, x1 = quad.x + quad.w, yt = -quad.y, yb = -(quad.y + quad.h), zf = t / 2 + 0.01
  const [u0, v0, u1, v1] = uv
  v(x0, yt, zf, u0, v0, 0, 0, 1)
  v(x0, yb, zf, u0, v1, 0, 0, 1)
  v(x1, yb, zf, u1, v1, 0, 0, 1)
  v(x0, yt, zf, u0, v0, 0, 0, 1)
  v(x1, yb, zf, u1, v1, 0, 0, 1)
  v(x1, yt, zf, u1, v0, 0, 0, 1)
  return { verts, sides, part }
}

/** Returns the projected device on a square canvas of `size` logical px centred on the device, or null without WebGL. */
export function project3D(o: Project3D): { canvas: HTMLCanvasElement; size: number } | null {
  if (state === undefined) {
    try {
      state = init()
    } catch {
      state = null
    }
  }
  if (!state) return null
  const { gl, canvas, prog, vao, buf, tex, u } = state

  const built = o.parts.map(buildPart)
  let rmax = 1
  for (const b of built) for (let i = 0; i < b.verts.length; i += 8) rmax = Math.max(rmax, Math.hypot(b.verts[i], b.verts[i + 1], b.verts[i + 2]))
  const D = rmax * 2
  const d = (D * 1.5) / Math.max(o.depth, 0.003)
  const size = D * (d / (d - D / 2)) * 1.04
  const px = Math.max(2, Math.ceil(size * o.k))
  if (canvas.width !== px || canvas.height !== px) {
    canvas.width = px
    canvas.height = px
  }

  // clip = P * R * p. Points on z = 0 keep their size; x_ndc = x d / ((d - z) * size / 2).
  const R = rotation(o.tilt, o.turn, o.spin)
  const s2 = (2 * d) / size
  const zs = -d / D
  const mvp = new Float32Array([
    s2 * R[0], s2 * R[3], zs * R[6], -R[6],
    s2 * R[1], s2 * R[4], zs * R[7], -R[7],
    s2 * R[2], s2 * R[5], zs * R[8], -R[8],
    0, 0, 0, d,
  ])
  const rot3 = new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]])

  gl.viewport(0, 0, px, px)
  gl.clearColor(0, 0, 0, 0)
  gl.clearDepth(1)
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.useProgram(prog)
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.uniformMatrix4fv(u.mvp, false, mvp)
  gl.uniformMatrix3fv(u.rot, false, rot3)
  gl.uniform1f(u.metal, o.metal ?? 0)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  const ext = gl.getExtension('EXT_texture_filter_anisotropic')

  let uploaded: HTMLCanvasElement | null = null
  for (const b of built) {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.verts), gl.STREAM_DRAW)
    if (b.sides) {
      gl.uniform1i(u.textured, 0)
      gl.uniform3fv(u.color, hexRgb(b.part.edge))
      gl.drawArrays(gl.TRIANGLES, 0, b.sides)
    }
    if (uploaded !== b.part.tex) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b.part.tex)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      uploaded = b.part.tex
    }
    gl.uniform1i(u.textured, 1)
    gl.drawArrays(gl.TRIANGLES, b.sides, 6)
  }
  return { canvas, size }
}
