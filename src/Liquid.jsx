import { useEffect, useRef } from "react";
import { BrandMark } from "./Mark";

// A smooth union of mercury drops. All distances and normals are evaluated
// in object space so the studio reflections remain fixed during rotation.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main(){uv=position;gl_Position=vec4(position,0.,1.);}
`;
const fragment = `
precision highp float;
varying vec2 uv;
uniform vec3 pose;
uniform vec2 light;
uniform float time;
mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float merge(float a,float b,float k){
 float h=max(k-abs(a-b),0.)/k;
 return min(a,b)-.25*k*h*h;
}
float drop(vec3 p,float angle,float stretch,float radius){
 p.xy=spin(angle)*p.xy;
 p.x*=stretch;
 return length(p)-radius;
}
vec3 top,side,bead,base;
float bridge(vec3 p,vec3 end,float radius){
 vec3 v=end-vec3(-.125,-.044,0.);
 vec3 delta=p-vec3(-.125,-.044,0.);
 return length(delta-v*clamp(dot(delta,v)/dot(v,v),0.,1.))-radius+.44*pose.z;
}
float field(vec3 p){
 float burst=pose.z;
 float a=drop(p-base,-.87,.79,.365);
 float b=drop(p-top,-.85,.76,.247);
 float c=drop(p-side,.24,.91,.30);
 float s=merge(a,bridge(p,base,.135),.30);
 s=merge(s,merge(b,bridge(p,top,.068),.27),.165);
 s=merge(s,merge(c,bridge(p,side,.094),.31),.18);
 return min(s,drop(p-bead,-.84,.68,.09));
}
float boxLight(float x,float center,float size,float blur){
 return 1.-smoothstep(size,size+blur,abs(x-center));
}
vec3 studio(vec3 n,vec3 p){
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 r.xz=spin(light.x*.65)*r.xz;
 r.yz=spin(.18+light.y*.6)*r.yz;
 float sky=r.y+.29*r.x+.19*r.z;
 float v=.032+.21*smoothstep(-.48,.67,sky);
 v+=.85*boxLight(dot(r,normalize(vec3(-.53,.81,.32))),1.,.125,.035);
 v+=.78*boxLight(dot(r,normalize(vec3(.8,.58,-.28))),1.,.05,.034);
 v+=.41*boxLight(sky,-.62,.035,.09)*(.55+.45*r.x);
 v+=.79*boxLight(r.x+.33*r.y,-.86,.051,.05)*smoothstep(-.62,.1,r.y);
 v+=.58*boxLight(r.x-.16*r.y,.87,.02,.09)*smoothstep(-.55,.42,r.z);
 v+=.27*boxLight(sky,.79,.13,.17);
 v+=.16*max(0.,-r.z);
 float rim=pow(1.-max(n.z,0.),4.);
 v=mix(v,.92,rim*.84);
 return v*mix(vec3(.83,.90,1.),vec3(1.,.99,.965),smoothstep(.04,.97,v));
}
void main(){
 float pulse=pose.z;
 float wave=sin(time*.95);
 base=vec3(-.49,-.47,.03)+vec3(-.115,-.09,.08)*pulse;
 top=vec3(-.031+.065*wave,.59+.047*cos(time*1.21),.036*wave)+vec3(-.08,.17,-.07)*pulse;
 side=vec3(.506+.057*cos(time),-.087+.064*wave,-.055)+vec3(.18,.022,.02)*pulse;
 bead=vec3(.60+.05*wave,.55+.065*sin(time*1.7),.08);
 vec3 p=vec3(uv*1.21,1.28);
 vec3 dir=vec3(0.,0.,-1.);
 p.xy=spin(-pose.y)*p.xy;
 p.yz=spin(-pose.x)*p.yz;
 dir.yz=spin(-pose.x)*dir.yz;
 float d=1.;
 for(int i=0;i<58;i++){
   d=field(p);
   if(d<.00045||d>2.8)break;
   p+=d*dir;
 }
 if(d>.001)discard;
 vec2 e=vec2(.001,0.);
 vec3 n=normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));
 n.yz=spin(pose.x)*n.yz;
 n.xy=spin(pose.y)*n.xy;
 gl_FragColor=vec4(studio(n,p),1.);
}`;
function renderer(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const pose = gl.getUniformLocation(program, "pose"),
    light = gl.getUniformLocation(program, "light"),
    time = gl.getUniformLocation(program, "time");
  return {
    draw(x, y, gap, lx, ly, t) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(pose, x, y, gap);
      gl.uniform2f(light, lx, ly);
      gl.uniform1f(time, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(vb);
      gl.deleteProgram(program);
    },
  };
}
export default function Liquid() {
  const ref = useRef(null);
  useEffect(() => {
    const button = ref.current,
      canvas = button.querySelector("canvas");
    const gl = canvas.getContext("webgl", {
      antialias: false,
      depth: false,
      alpha: true,
    });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let engine = gl && renderer(gl);
    let x = 0,
      y = 0,
      mx = 0,
      my = 0,
      t = 0,
      turn = 0,
      tilt = 0,
      dest = 0,
      pulse = 0,
      progress = 1,
      spinStart = 0,
      last = 0,
      id = 0,
      visible = false,
      drag = null,
      moved = false,
      open = false;
    function paint() {
      const gap = motion.matches ? Number(open) : pulse;
      const pitch = 0.06 + tilt + 0.08 * my + 0.105 * Math.sin(t * 0.69);
      const roll = turn + 0.1 * mx + 0.09 * Math.sin(t * 0.54);
      if (engine) {
        engine.draw(
          pitch,
          roll,
          gap,
          0.5 * mx + 0.38 * Math.sin(t * 0.79),
          -0.4 * my + 0.14 * Math.sin(t * 0.61),
          t,
        );
        if (!button.dataset.ready) button.dataset.ready = "true";
      } else {
        button.style.setProperty("--turn", -roll + "rad");
        button.style.setProperty("--spread", gap * 2 + "px");
      }
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const f = 1 - Math.exp(-dt * 9);
      mx += (x - mx) * f;
      my += (y - my) * f;
      turn += (dest - turn) * f;
      tilt += ((drag ? drag.tilt : 0) - tilt) * f;
      t += dt;
      if (progress < 1) {
        progress = Math.min(1, progress + dt / 1.45);
        pulse = Math.sin(Math.PI * progress) ** 2;
        dest = spinStart + pulse * 0.29;
      } else pulse *= Math.exp(-dt * 4);
      paint();
      id = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(id);
      if (!visible || document.hidden) return;
      paint();
      last = performance.now();
      if (!motion.matches) id = requestAnimationFrame(frame);
    }
    function resize() {
      const size = Math.max(
        1,
        Math.round(
          button.clientWidth * Math.min(2, Math.max(1.6, devicePixelRatio)),
        ),
      );
      if (canvas.width !== size) canvas.width = canvas.height = size;
      sync();
    }
    function move(e) {
      const r = button.getBoundingClientRect();
      if (!motion.matches) {
        x = (2 * (e.clientX - r.left)) / r.width - 1;
        y = (2 * (e.clientY - r.top)) / r.height - 1;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) moved = true;
      dest = drag.start + (dx * 5) / r.width;
      drag.tilt = (dy * 3) / r.height;
      if (motion.matches) {
        turn = dest;
        tilt = drag.tilt;
        paint();
      }
    }
    function down(e) {
      if (!e.isPrimary || e.button !== 0) return;
      button.setPointerCapture(e.pointerId);
      moved = false;
      if (progress < 1) {
        progress = 1;
        dest = turn;
      }
      drag = { start: turn, x: e.clientX, y: e.clientY, tilt };
    }
    function up() {
      drag = null;
      x = y = 0;
    }
    function activate(e) {
      if (e.detail && moved) return;
      if (motion.matches) {
        open = !open;
        paint();
        return;
      }
      if (progress < 1) return;
      spinStart = dest;
      progress = 0;
    }
    function lost(e) {
      e.preventDefault();
      engine = null;
      delete button.dataset.ready;
    }
    function restore() {
      engine = renderer(gl);
      sync();
    }
    const events = {
      pointerdown: down,
      pointermove: move,
      pointerleave: up,
      lostpointercapture: up,
      click: activate,
    };
    for (const [name, fn] of Object.entries(events))
      button.addEventListener(name, fn);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restore);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(button);
    const ro = new ResizeObserver(resize);
    ro.observe(button);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      engine?.dispose();
      for (const [name, fn] of Object.entries(events))
        button.removeEventListener(name, fn);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return (
    <button
      className="sculpture liquid"
      ref={ref}
      aria-label="Rotate the Hospital World liquid"
      title="Drag to rotate · Click to split and merge the droplets"
    >
      <BrandMark size={320} />
      <canvas aria-hidden="true" />
    </button>
  );
}
