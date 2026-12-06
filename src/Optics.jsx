import React,{useEffect,useRef} from "react";

// A projected wireframe torus evokes the optics of clinical vision testing.
export default function Optics({paused}) {
  const ref=useRef(null), phase=useRef(0);
  useEffect(()=>{
    const canvas=ref.current, ctx=canvas.getContext("2d");
    if(!ctx) return;
    let frame, last=0, visible=true;
    function draw(){
      const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
      if(!rect.width || !rect.height) return;
      const w=rect.width,h=rect.height,s=Math.min(w*.34,h*.36);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
        canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      for(let i=0;i<120;i++){
        const a=i*Math.PI/60;
        const shade=(Math.sin(a+phase.current)+1)/2;
        ctx.strokeStyle='rgba('+Math.round(109+137*shade)+','+Math.round(200+38*shade)+','+Math.round(190-30*shade)+',.75)';
        ctx.lineWidth=.85;ctx.beginPath();
        for(let j=0;j<=70;j++){
          const b=j*Math.PI/35, twist=.19*Math.sin(3*a+phase.current);
          const r=1+(.39+twist)*Math.cos(b),x=r*Math.cos(a),y=r*Math.sin(a),z=.52*Math.sin(b)+.15*Math.sin(2*a+phase.current);
          const v=y*.55-z*.835;
          const px=w*.5+s*(x*.90-v*.435),py=h*.5+s*(x*.435+v*.90);
          if(!j)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.closePath();ctx.stroke();
      }
    }
    function tick(t){
      if(!visible)return;
      if(t-last>=42){phase.current+=Math.min(t-last,100)*.00019;last=t;draw();}
      frame=requestAnimationFrame(tick);
    }
    const io=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;cancelAnimationFrame(frame);
      if(visible){draw();if(!paused)frame=requestAnimationFrame(tick);}
    });
    io.observe(canvas);const ro=new ResizeObserver(draw);ro.observe(canvas);draw();
    return ()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(frame);};
  },[paused]);
  return <canvas ref={ref} role="img" aria-label="A luminous, slowly shifting wireframe lens"/>;
}
