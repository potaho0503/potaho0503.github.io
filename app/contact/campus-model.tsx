"use client";
import { useEffect, useRef, useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import geometry from "./campus-geometry.json";
import styles from "./tour.module.css";

type Stop = {x:number; y:number; name:string; roof:boolean};
type Camera = {x:number; y:number; angle:number};
type Point = number[];

// Orthographic projection of east/north coordinates (metres) and illustrative building heights.
function draw(canvas:HTMLCanvasElement, camera:Camera, stops:Stop[], index:number) {
  const ctx=canvas.getContext("2d");
  if (!ctx) return;
  const width=canvas.clientWidth, height=canvas.clientHeight;
  if (!width || !height) return;
  const dpr=Math.min(window.devicePixelRatio || 1,2);
  if (canvas.width!==Math.round(width*dpr) || canvas.height!==Math.round(height*dpr)) {
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle="#dce6df";ctx.fillRect(0,0,width,height);
  const scale=Math.max(1.25, Math.min(2.7,width/275,height/145));
  const cos=Math.cos(camera.angle),sin=Math.sin(camera.angle);
  function project(p:Point,z=0):Point {
    const east=p[0]-camera.x, north=p[1]-camera.y;
    return [width/2+scale*(east*cos+north*sin), height*.53+scale*((east*sin-north*cos)*.64-z*.77)];
  }
  function shape(points:Point[],fill?:string,stroke?:string,weight=1) {
    if(!points.length) return;
    ctx!.beginPath();ctx!.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++) ctx!.lineTo(points[i][0],points[i][1]);
    if(fill){ctx!.closePath();ctx!.fillStyle=fill;ctx!.fill();}
    if(stroke){ctx!.strokeStyle=stroke;ctx!.lineWidth=weight;ctx!.stroke();}
  }
  for(const area of geometry.areas) shape(area.points.map(p=>project(p)),area.color);
  ctx.lineCap="round";ctx.lineJoin="round";
  for(const road of geometry.roads) shape(road.points.map(p=>project(p)),undefined,road.walk?"#fcfaf4":"#acbbba",road.width*scale);
  const blocks=geometry.buildings.map(b=>{
    const ground=b.points.map(p=>project(p));
    return {ground,lab:b.lab,depth:Math.max(...ground.map(p=>p[1]))};
  }).sort((a,b)=>a.depth-b.depth);
  for(const block of blocks){
    const base=block.ground;
    if(block.depth<0 || Math.min(...base.map(p=>p[1]))>height+55) continue;
    const top=base.map(([x,y])=>[x,y-scale*.77*(block.lab?13:9)]);
    const faces=base.slice(1).map((b,i)=>({i,depth:(b[1]+base[i][1])/2})).sort((a,b)=>a.depth-b.depth);
    for(const {i} of faces){
      const front=base[i+1][0]<base[i][0];
      shape([base[i],base[i+1],top[i+1],top[i]],block.lab?(front?"#247c80":"#398d90"):(front?"#91a3ad":"#b0bfc1"));
    }
    shape(top,block.lab?"#71b5b2":"#e6eae7","#99aeaf",.75);
  }
  const active=stops[index];
  for(const stop of [...stops.filter(s=>s!==active),active]){
    const [x,y]=project([stop.x,stop.y],stop.roof?13:0);
    const on=stop===active;
    ctx.beginPath();ctx.arc(x,y,on?7:4,0,Math.PI*2);ctx.fillStyle=on?"#056668":"#77918d";ctx.fill();
    ctx.strokeStyle="white";ctx.lineWidth=2;ctx.stroke();
    if(!on) {
      const [activeX,activeY]=project([active.x,active.y],active.roof?13:0);
      if (Math.hypot(x-activeX,y-activeY)>92 && x>65 && x<width-65 && y>34 && y<height-42) {
        ctx.font="500 12px Pretendard, sans-serif";ctx.textAlign="center";ctx.lineWidth=3;
        ctx.strokeStyle="#f5f8f2";ctx.strokeText(stop.name,x,y-11);ctx.fillStyle="#45615b";ctx.fillText(stop.name,x,y-11);
      }
      continue;
    }
    ctx.font="600 14px Pretendard, sans-serif";ctx.textAlign="center";
    const labelWidth=Math.min(width-12,ctx.measureText(stop.name).width+22);
    const labelX=Math.max(labelWidth/2+4,Math.min(width-labelWidth/2-4,x));
    ctx.beginPath();ctx.roundRect(labelX-labelWidth/2,y-43,labelWidth,28,6);ctx.fillStyle="#173f42";ctx.fill();
    ctx.fillStyle="#fff";ctx.fillText(stop.name,labelX,y-24);
  }
}

export function CampusModel({stops,index,english}:{stops:Stop[];index:number;english:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const current=stops[index];
  const camera=useRef<Camera>({x:current.x,y:current.y,angle:Math.PI/6});
  const drag=useRef<{x:number;angle:number}|null>(null);
  const [angle,setAngle]=useState(Math.PI/6);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas) return;
    let frame=0, last=performance.now();
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    function paint(now:number){
      const cameraState=camera.current;
      const ease=reduced?1:1-Math.exp(-Math.min(Math.max(now-last,8),50)/120);
      last=now;
      const dx=current.x-cameraState.x, dy=current.y-cameraState.y, da=angle-cameraState.angle;
      const moving=!reduced && (Math.abs(dx)+Math.abs(dy)>.1 || Math.abs(da)>.001);
      if(moving){cameraState.x+=dx*ease;cameraState.y+=dy*ease;cameraState.angle+=da*ease;}
      else{cameraState.x=current.x;cameraState.y=current.y;cameraState.angle=angle;}
      draw(canvas!,cameraState,stops,index);
      if(moving) frame=requestAnimationFrame(paint);
    }
    function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);}
    const ro=new ResizeObserver(refresh);ro.observe(canvas);refresh();
    return ()=>{cancelAnimationFrame(frame);ro.disconnect();};
  },[current.x,current.y,index,stops,angle]);
  return <><canvas ref={ref} className={styles.model} role="img" aria-label={current.name}
    onPointerDown={e=>{if(e.button!==0) return;drag.current={x:e.clientX,angle};e.currentTarget.setPointerCapture(e.pointerId);}}
    onPointerMove={e=>{if(drag.current)setAngle(drag.current.angle+(e.clientX-drag.current.x)*.009);}}
    onLostPointerCapture={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}/>
    <div className={styles.orbit}><button aria-label={english?"Rotate left":"왼쪽으로 회전"} onClick={()=>setAngle(a=>a-Math.PI/6)}><RotateCcw size={16}/></button>
      <button aria-label={english?"Rotate right":"오른쪽으로 회전"} onClick={()=>setAngle(a=>a+Math.PI/6)}><RotateCw size={16}/></button></div></>;
}
