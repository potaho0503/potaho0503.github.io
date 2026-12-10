"use client";
import {useCallback, useLayoutEffect, useRef, useState} from "react";

export function useSlideMotion(count:number) {
  const stage = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({index:0, from:0, direction:1});
  const move=useCallback((delta:number)=>{
    if (count<2 || !delta) return;
    setPosition(current=>{
      const next=((current.index+delta)%count+count)%count;
      return next===current.index ? current : {index:next,from:current.index,direction:Math.sign(delta)};
    });
  },[count]);
  useLayoutEffect(()=>{
    const root=stage.current;
    if (!root || position.index===position.from || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const incoming=root.children[position.index] as HTMLElement;
    const outgoing=root.children[position.from] as HTMLElement;
    if (!incoming || !outgoing) return;
    function slide(node:HTMLElement, start:string, end:string) {
      const previous=node.getAnimations();
      const initial=previous.length ? getComputedStyle(node).transform : start;
      previous.forEach(animation=>animation.cancel());
      node.animate([{transform:initial,visibility:"visible"},{transform:end,visibility:"visible"}],
        {duration:640,easing:"cubic-bezier(.25,.76,.23,1)"});
    }
    for (const node of Array.from(root.children)) {
      if (node!==incoming && node!==outgoing) node.getAnimations().forEach(animation=>animation.cancel());
    }
    slide(outgoing,"translateX(0)","translateX("+(-position.direction*100)+"%)");
    slide(incoming,"translateX("+(position.direction*100)+"%)","translateX(0)");
  },[position]);
  return {stage,index:position.index,move};
}
