// Draws what core/gore.blood simulates: droplets as metaballs that melt into each other and into the
// pool, shaded like thick cartoon paint. One extra texture, two passes.
import { COLS } from './core.js';

const VS_DROP = `#version 300 es
in vec2 q; in vec4 a; in vec4 b; uniform float w; out vec2 p; flat out float k; flat out float m;
void main(){ p=q; k=a.w; m=b.w; vec2 u=b.xy, v=vec2(-u.y,u.x); float s=b.z;
 vec2 o=(u*q.y*s + v*q.x/sqrt(s))*a.z*2.1; vec2 c=a.xy+o; gl_Position=vec4(c.x/w*2.-1., 1.-c.y/500., 0,1); }`;
const FS_DROP = `#version 300 es
precision mediump float; in vec2 p; flat in float k; flat in float m; out vec4 o;
void main(){ float d=dot(p,p); if(d>1.) discard; float f=(1.-d)*(1.-d);
 o=vec4(k<.5?f:0., k>.5&&k<1.5?f:0., k>1.5?f:0., m>1.5?f:0.); }`;
const VS_FULL = `#version 300 es
in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0,1); }`;
const FS_FULL = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D t; uniform vec4 pool[${COLS / 4}]; uniform vec2 px; uniform float w, time; uniform vec3 blood, deep, lite;
float surf(float x){ float c=clamp(x*${COLS - 1}.,0.,${COLS - 1}.); int i=int(c); int j=min(i+1,${COLS - 1});
 return mix(pool[i/4][i%4], pool[j/4][j%4], fract(c)); }
float field(vec2 u){ vec4 s=texture(t,u); return s.x+s.y+s.z; }
void main(){
 vec2 c=vec2(uv.x*w,(1.-uv.y)*1000.);
 vec4 s=texture(t,uv);
 float y=surf(uv.x), pd=(c.y-y);
 float pf=smoothstep(-26.,14.,pd);
 float f=s.x+s.y+s.z, all=f+pf;
 float a=smoothstep(.40,.48,all);
 if(a<=0.){ o=vec4(0); return; }
 vec2 e=px*2.2;
 float sl=(surf(uv.x+.006)-surf(uv.x-.006));
 vec2 g=vec2(field(uv+vec2(e.x,0))-field(uv-vec2(e.x,0)), field(uv+vec2(0,e.y))-field(uv-vec2(0,e.y)));
 float band=smoothstep(.95,.5,all);
 vec3 kind=(s.x+pf)*blood + s.y*vec3(.84,.88,.29) + s.z*vec3(1.,.76,.16);
 vec3 col=kind/max(all,.001);
 float lit=dot(normalize(vec3(-g*3.,.9)), normalize(vec3(-.5,.75,.55)));
 col*=mix(.62,1.12,smoothstep(.1,.75,lit));
 // the pool: a bright lip, slow caustic bands, darkness below
 float in_=smoothstep(0.,1.,pf)*step(f,.9);
 float lip=smoothstep(2.,8.,pd)*smoothstep(22.,14.,pd+sl*.4);
 col=mix(col, lite, lip*.75*in_);
 float wob=sin(c.x*.017+time*.7+sin(c.y*.03+time*.4)*1.5)*sin(c.y*.045-time*.3+c.x*.006);
 col=mix(col, blood*1.13, smoothstep(.55,.62,wob)*in_*smoothstep(20.,60.,pd)*.55);
 col=mix(col, deep, smoothstep(10.,330.,pd)*.8*in_);
 // glints and ink
 float spec=smoothstep(.80,.9,lit)*smoothstep(.5,.62,all)*smoothstep(1.5,.7,f)*step(.05,f);
 col=mix(col, vec3(1.,.93,.9), spec*.85);
 float ink=1.-smoothstep(.48,.60,all);
 col=mix(col, vec3(.114,.043,.07), ink*.85);
 float gl=clamp(s.w,0.,1.);
 a*=mix(1.,.93,gl);
 o=vec4(col*a,a);
}`;

export class GoreGL {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl2');
    this.canvas = canvas;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.build(); });
    this.build();
    this.dye([.80, .055, .16]);
  }
  build() {
    const gl = this.gl;
    const prog = (v, f, at) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      }
      at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return p;
    };
    this.pd = prog(VS_DROP, FS_DROP, ['q', 'a', 'b']); this.pf = prog(VS_FULL, FS_FULL, ['q']);
    this.u = {}; for (const n of ['t', 'pool', 'px', 'w', 'time', 'blood', 'deep', 'lite']) this.u[n] = gl.getUniformLocation(this.pf, n);
    this.uw = gl.getUniformLocation(this.pd, 'w');
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vd = gl.createVertexArray(); gl.bindVertexArray(this.vd);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, 900 * 32, gl.DYNAMIC_DRAW);
    for (const [i, o] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }
    this.vf = gl.createVertexArray(); gl.bindVertexArray(this.vf); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture(); this.fb = gl.createFramebuffer(); this.tw = 0;
  }
  dye(c) { this.blood = c; this.deep = c.map(v => v * .32); this.lite = c.map(v => Math.min(1, v * .75 + .32)); }
  resize(w, h) {
    this.canvas.width = w; this.canvas.height = h;
    const gl = this.gl, s = .5; this.tw = Math.max(2, w * s | 0); this.th = Math.max(2, h * s | 0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.tw, this.th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
  }
  draw(o, w, time) {
    if (this.lost || !this.tw) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.tw, this.th); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (o.n) {
      gl.useProgram(this.pd); gl.uniform1f(this.uw, w); gl.bindVertexArray(this.vd);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o.drops);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.n); gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.pf); gl.bindVertexArray(this.vf); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(this.u.t, 0); gl.uniform4fv(this.u.pool, o.pool); gl.uniform2f(this.u.px, 1 / this.tw, 1 / this.th);
    gl.uniform1f(this.u.w, w); gl.uniform1f(this.u.time, time);
    gl.uniform3fv(this.u.blood, this.blood); gl.uniform3fv(this.u.deep, this.deep); gl.uniform3fv(this.u.lite, this.lite);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
