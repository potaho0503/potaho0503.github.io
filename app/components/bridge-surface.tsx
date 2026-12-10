"use client";

import { useEffect, useRef } from "react";

const vertexSource = `#version 300 es
in vec3 position;
in vec3 rgb;
uniform vec3 view;
out vec3 color;
void main() {
  float y = view.x, t = view.y;
  float side = position.x*cos(y)-position.z*sin(y);
  float along = position.x*sin(y)+position.z*cos(y);
  float up = position.y*cos(t)-along*sin(t);
  float depth = position.y*sin(t)+along*cos(t);
  float scale = min(0.94, 1.44/view.z);
  gl_Position = vec4(side*scale, up*scale*view.z, -depth*0.4, 1.0-depth*0.21);
  color = rgb;
}`;
const fragmentSource = `#version 300 es
precision mediump float;
in vec3 color;
out vec4 pixel;
void main() { pixel = vec4(color, 1.0); }`;

type BridgeSurfaceProps = {
  playing: boolean;
  angleDegrees?: number;
  onReady?: (ready: boolean) => void;
};

export function BridgeSurface({playing, angleDegrees, onReady}: BridgeSurfaceProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const playback = useRef<((on: boolean) => void) | null>(null);
  const wantsPlay = useRef(playing);
  const manualAngle = useRef(angleDegrees);
  useEffect(() => {
    wantsPlay.current = playing;
    manualAngle.current = angleDegrees;
    playback.current?.(playing);
  }, [playing, angleDegrees]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {alpha:false, antialias:true, powerPreference:"low-power"});
    if (!gl) {onReady?.(false);return;}
    const controller = new AbortController();
    const buffers: WebGLBuffer[] = [];
    const program = gl.createProgram();
    if (!program) {onReady?.(false);return;}
    let count = 0, frame = 0, previous = 0, elapsed = 0, active = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function render(time: number) {
      if (!gl || !canvas || !count) return;
      if (active && previous) elapsed += Math.min((time-previous)/1000, 0.08);
      previous = active ? time : 0;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      const width = Math.max(1,Math.round(canvas.clientWidth*ratio));
      const height = Math.max(1,Math.round(canvas.clientHeight*ratio));
      if (canvas.width!==width || canvas.height!==height) {canvas.width=width;canvas.height=height;}
      gl.viewport(0,0,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const phase = elapsed * Math.PI / 17;
      const yaw = manualAngle.current ?? (-22 + 46*Math.sin(phase));
      gl.uniform3f(angle, yaw*Math.PI/180, (37+9*Math.sin(phase*2))*Math.PI/180, width/height);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
      canvas.style.opacity="1";
      if (active) frame=requestAnimationFrame(render);
    }
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
      const shader=gl.createShader(type);
      if (!shader) {gl.deleteProgram(program);onReady?.(false);return;}
      gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {gl.deleteProgram(program);onReady?.(false);return;}
    gl.useProgram(program);
    const angle=gl.getUniformLocation(program,"view");
    gl.enable(gl.DEPTH_TEST);gl.clearColor(24/255,28/255,33/255,1);
    function update() {
      active=wantsPlay.current && !reduced.matches;
      cancelAnimationFrame(frame);previous=0;
      if (count) frame=requestAnimationFrame(render);
    }
    playback.current=update;
    const resize=new ResizeObserver(update);resize.observe(canvas);
    reduced.addEventListener("change",update);
    void fetch("/images/research/bridge-surface.bin",{signal:controller.signal}).then(async response => {
      if (!response.ok) throw new Error("Bridge model unavailable");
      const data=await response.arrayBuffer();
      if(controller.signal.aborted)return;
      const [vertices,faces]=new Uint32Array(data,0,2);
      const indexOffset=8+vertices*12, colorOffset=indexOffset+faces*12;
      if (!vertices || !faces || colorOffset+vertices*3!==data.byteLength) throw new Error("Invalid bridge model");
      function attribute(name:string, data:Float32Array<ArrayBuffer>|Uint8Array<ArrayBuffer>, type:number, normalized:boolean) {
        if (!gl || !program) throw new Error("Graphics context unavailable");
        const buffer=gl.createBuffer();if(!buffer) throw new Error("Vertex buffer unavailable");buffers.push(buffer);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
        const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,type,normalized,0,0);
      }
      attribute("position",new Float32Array(data,8,vertices*3),gl.FLOAT,false);
      attribute("rgb",new Uint8Array(data,colorOffset,vertices*3),gl.UNSIGNED_BYTE,true);
      const indices=gl.createBuffer();if(!indices) throw new Error("Index buffer unavailable");buffers.push(indices);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(data,indexOffset,faces*3),gl.STATIC_DRAW);
      count=faces*3;
      update();
      onReady?.(true);
    }).catch(()=>{ if (!controller.signal.aborted) showPoster(); });
    function showPoster() {
      cancelAnimationFrame(frame);
      if (canvas) canvas.style.opacity="0";
      onReady?.(false);
    }
    canvas.addEventListener("webglcontextlost", showPoster);
    return () => {
      canvas.removeEventListener("webglcontextlost", showPoster);
      controller.abort();cancelAnimationFrame(frame);resize.disconnect();reduced.removeEventListener("change",update);
      playback.current=null;buffers.forEach(buffer=>gl.deleteBuffer(buffer));gl.deleteProgram(program);
    };
  }, [onReady]);
  return <canvas ref={ref} aria-hidden="true" style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:0}}/>;
}
