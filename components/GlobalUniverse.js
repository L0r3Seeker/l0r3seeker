import { damp, smoothstep, globePose } from '../animations/motionMath.js'
const fragmentSource = `precision highp float;
uniform vec2 size,center;
uniform float R,zoom,turn,dpr;
uniform sampler2D nightMap,dayMap;
const float PI=3.14159265;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float fall(float x){return exp(-min(60.,abs(x)));}
vec2 rotate(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/dpr;
 vec2 wh=size/dpr;
 float k=min(wh.x*1.4,wh.y)/800.;
 vec2 n=(p-center)/R;
 float r=length(n),D=(r-1.)*R;
 float edge=D/k;
 vec3 tint=vec3(.86,.9,.93);
 vec3 bg=vec3(.025,.026,.029);
 float grain=hash(floor(gl_FragCoord.xy));
 vec3 col=bg;
 vec3 globe=bg;
 if(D<1.){
  vec3 N=vec3(n.x,-n.y,sqrt(max(0.,1.-r*r)));
  vec3 v=N;
  v.xy=rotate(v.xy,.31);
  v.yz=rotate(v.yz,mix(-.36,-.32,zoom));
  vec2 uv=vec2(atan(v.x,v.z)*.5/PI+turn,.5-asin(clamp(v.y,-1.,1.))/PI);
  vec3 day=texture2D(dayMap,uv).rgb;
  vec3 city=texture2D(nightMap,uv).rgb;
  float land=smoothstep(-.085,.025,day.g-day.b);
  float lights=max(0.,city.r-.06)*1.3;
  float lit=max(.0,dot(N,normalize(vec3(-.48,.63,.46))));
  float y=dot(day,vec3(.35,.57,.08));
  float grid=335.;
  vec2 lattice=vec2(uv.x*grid,uv.y*grid*.5);
  vec2 unit=fract(lattice)-.5;
  float w=clamp((grid/(R*6.28))*.58/max(.22,N.z),.024,.32);
  float a=length(unit);
  float radius=.055+.13*land+.115*y;
    float dotMask=1.-smoothstep(radius-w*.52,radius+w*.52,a);
    float intens=.37+.63*lit;
    float gridLines=1.-smoothstep(.001,.003+.013*zoom,min(abs(fract(uv.x*36.)-.5),abs(fract(uv.y*18.)-.5)));
    globe=bg*.7+tint*((dotMask*(.28+.72*land)+.11*gridLines+.34*lights)*intens+.035*lit);
    globe+=tint*fall(edge/24.)*.06;
  col=mix(globe,col,smoothstep(-.6,.6,D));
 }
 col+=vec3(.85,.92,1.)*fall(D/.68)*.86;
 col+=(grain-.5)*.015;
 col*=.18+.82*smoothstep(.03,.22,min(p.y,wh.y-p.y)/wh.y);
 gl_FragColor=vec4(col,1.);
}
`
export const GlobalUniverse = () => '<canvas id="world" aria-hidden="true"></canvas>'
export function mountGlobalUniverse() {
  let stopped = false
  const listeners = new AbortController()
  const options = { signal: listeners.signal, passive: true }
  const canvas = document.querySelector('#world'),
    gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  let W,
    H,
    dpr,
    aboutY,
    projectsY,
    endY,
    drawPlanet,
    frame = 0,
    last = 0,
    theta = 0,
    mx = 0,
    px = 0,
    nowZoom = 0,
    nowEnd = 0,
    first = true
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  function measure() {
    W = document.documentElement.clientWidth
    H = innerHeight
    dpr = Math.min(devicePixelRatio, 1.6, 2100 / W)
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
    }
    aboutY = document.querySelector('#about').offsetTop
    projectsY = document.querySelector('#projects').offsetTop
    endY = document.documentElement.scrollHeight - H
    wake()
  }
  function wake() {
    if (!listeners.signal.aborted && !frame && !document.hidden) frame = requestAnimationFrame(render)
  }
  function render(t) {
    frame = 0
    const dt = Math.min(0.05, (t - last) / 1000)
    if (dt < 0.031 && !first && !reduced.matches) {
      wake()
      return
    }
    last = t
    const y = scrollY,
      z = smoothstep(y / aboutY),
      e = smoothstep((y - endY + 0.94 * H) / (0.94 * H))
    const change = (a, b) => (first || reduced.matches ? b : damp(a, b, dt, 0.105))
    nowZoom = change(nowZoom, z)
    nowEnd = change(nowEnd, e)
    const a = nowZoom * (1 - nowEnd)
    px = change(px, mx)
    const { x, cy, radius } = globePose(W, H, a, reduced.matches ? 0 : px)
    if (!reduced.matches && !stopped) theta += dt * (0.0008 + 0.0036 * a)
    const value = { x, cy, radius, a, angle: 0.776 + theta + a * 0.03 + px * 0.0015 }

    const dim =
      smoothstep((y - projectsY + H * 0.95) / (0.91 * H)) * (1 - smoothstep((y - endY + 0.48 * H) / (0.48 * H)))
    canvas.style.opacity = 1 - dim * 0.9
    drawPlanet?.(value)
    document.querySelector('.scroll').style.opacity = 1 - smoothstep(y / (0.25 * H))
    document.querySelector('.lead').style.opacity = 1 - smoothstep(y / (0.55 * H))
    document.querySelector('.bio').style.opacity = smoothstep((y - 0.47 * H) / (0.49 * H))
    document.querySelector('header').classList.toggle('deep', y > H * 0.6)
    first = false
    if (
      (!reduced.matches && !stopped && dim < 0.99) ||
      Math.abs(nowZoom - z) + Math.abs(nowEnd - e) + Math.abs(mx - px) > 0.0001
    )
      wake()
  }
  function shader(type, src) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    return s
  }
  async function setupPlanet() {
    if (!gl) throw Error('Canvas fallback')
    const program = gl.createProgram()
    gl.attachShader(
      program,
      shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'),
    )
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    const loc = (key) => gl.getUniformLocation(program, key)
    const uniforms = Object.fromEntries(
      ['size', 'center', 'dpr', 'turn', 'zoom', 'R'].map((k) => [k, loc(k)]),
    )
    await Promise.all(
      ['nightMap', 'dayMap'].map(async (name, i) => {
        const img = new Image()
        img.src = ['/assets/textures/earth-night.jpg', '/assets/textures/earth-atmos.jpg'][i]
        await img.decode()
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.uniform1i(loc(name), i)
      }),
    )
    drawPlanet = ({ x, cy, radius, a, angle }) => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniforms.size, canvas.width, canvas.height)
      gl.uniform2f(uniforms.center, x, cy)
      gl.uniform1f(uniforms.dpr, dpr)
      gl.uniform1f(uniforms.turn, angle)
      gl.uniform1f(uniforms.R, radius)
      gl.uniform1f(uniforms.zoom, a)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    document.body.dataset.renderer = 'webgl'
    wake()
  }
  async function fallback() {
    const c = document.createElement('canvas')
    canvas.after(c)
    c.style = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none'
    const ctx = c.getContext('2d'),
      map = new Image()
    map.src = '/assets/textures/earth-atmos.jpg'
    await map.decode()
    const buf = document.createElement('canvas')
    buf.width = 512
    buf.height = 256
    const b = buf.getContext('2d')
    b.drawImage(map, 0, 0, 512, 256)
    const pix = b.getImageData(0, 0, 512, 256).data
    drawPlanet = ({ x, cy, radius, angle }) => {
      c.width = W * dpr
      c.height = H * dpr
      ctx.scale(dpr, dpr)
      c.style.opacity = canvas.style.opacity
      const color = '#dadde2'
      ctx.strokeStyle = color
      ctx.fillStyle = '#080b10'
      ctx.shadowColor = color
      ctx.shadowBlur = 25
      ctx.beginPath()
      ctx.arc(x, cy, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.fillStyle = color
      for (let i = 0; i < 156; i++) {
        let lat = (i / 156 - 0.5) * Math.PI
        let count = Math.round(312 * Math.cos(lat))
        for (let j = 0; j < count; j++) {
          const lon = (j / count) * Math.PI * 2
          const z = Math.cos(lon) * Math.cos(lat)
          if (z < 0) continue
          const X = x + radius * Math.sin(lon) * Math.cos(lat),
            Y = cy + radius * Math.sin(lat)
          if (X < 0 || X > W || Y < 0 || Y > H) continue
          const id = (Math.floor((i * 256) / 156) * 512 + Math.floor(((angle + j / count) % 1) * 512)) * 4
          ctx.globalAlpha = (pix[id + 1] - pix[id + 2] > -12 ? 0.78 : 0.13) * (0.35 + 0.65 * z)
          ctx.beginPath()
          ctx.arc(X, Y, Math.min(2.3, radius / 244), 0, 7)
          ctx.fill()
        }
      }
    }
    document.body.dataset.renderer = 'canvas'
    wake()
  }

  addEventListener('scroll', wake, options)
  addEventListener('resize', measure, options)
  addEventListener('viewchange', measure, options)
  addEventListener(
    'motiontoggle',
    (e) => {
      stopped = e.detail
      wake()
    },
    options,
  )
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse' && !stopped && !reduced.matches) {
        mx = e.clientX / W - 0.5
        wake()
      }
    },
    options,
  )
  document.addEventListener('visibilitychange', wake, options)
  reduced.addEventListener('change', wake, options)
  const resize = new ResizeObserver(measure)
  resize.observe(document.body)
  measure()
  setupPlanet().catch(fallback)
  return () => {
    listeners.abort()
    resize.disconnect()
    cancelAnimationFrame(frame)
  }
}
