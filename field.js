// Project a rippling surface into rows of ink dots. Cache each row's trigonometry.
(() => {
  const canvas = id("field");
  const ctx = canvas.getContext("2d");
  if(!ctx) return;
  const labels = ["Neural field","Latent space","Signal flow"];
  const {cos,sin,PI} = Math;
  const tau = PI*2;
  const rows = Array.from({length:480},(_,j)=>{
    const u=tau*j/480;
    return {u,x:cos(u),y:sin(u)};
  });
  const cols = Array.from({length:84},(_,i)=>{
    const v=tau*i/84;
    return {v,x:cos(v),y:sin(v)};
  });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let stopped=motion.matches, mode=0, active=false, frame=0, last=0, phase=0;
  let aimX=0, aimY=0, tiltX=0, tiltY=0;
  function draw(){
    if(!canvas.width) return;
    const w=canvas.width,h=canvas.height;
    const dark=document.documentElement.dataset.theme==="dark";
    // Fit the complete silhouette above the caption, including during transitions.
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    const t=phase, angle=-.49 + .09*sin(t*.6)+tiltX;
    const ca=cos(angle),sa=sin(angle), pitch=.79+tiltY+.1*cos(.6*t);
    const cp=cos(pitch),sp=sin(pitch);
    ctx.clearRect(0,0,w,h);
    const buckets=Array.from({length:16},()=>[]);
    for(const {u,x,y} of rows){
      const a=u*3+t;
      const bend=.32*sin(a+.3)+.09*cos(2*u-t);
      const major=.84+.07*cos(3*u+t+.8);
      const twist=u*2-t;
      const ct=cos(twist),st=sin(twist);
      const thickness=.315+.085*sin(3*u-t+.9);
      for(const {v,x:cx,y:cy} of cols){
        let X,Y,Z;
        if(mode===0){
          const radius=major+thickness*cx;
          X=x*radius;
          Y=y*radius;
          Z=bend+thickness*cy;
        }else if(mode===1){
          const radius=.8+(.48*cx*ct-.16*cy*st);
          X=x*radius;
          Y=y*radius;
          Z=.48*cx*st+.16*cy*ct+.12*sin(a);
        }else{
          X=(u/PI-1)*1.2;
          Y=cy*.43+.3*cos(2*u-t);
          Z=.52*sin(u*1.45+t+v*.8)*sin(u/2)+.13*cx;
        }
        const b=Y*cp+Z*sp;
        const depth=Y*sp-Z*cp;
        const px=X*ca-b*sa;
        const py=X*sa+b*ca;
        if(px<minX) minX=px;
        if(px>maxX) maxX=px;
        if(py<minY) minY=py;
        if(py>maxY) maxY=py;
        const heat=.64*x+.26*cy-.31*y+.2*sin(2*u+v+t);
        const k=Math.max(0,Math.min(7,Math.floor(3.8+heat*5)));
        buckets[k+(depth>0?8:0)].push(px,py);
      }
    }
    const colors=dark?["#dadeda","#bcc6c9","#99847d","#ee8868","#ff7b43","#ff683b","#ff6336","#ff7446"]:
      ["#13191b","#303334","#593229","#96331d","#d83d12","#f04c17","#fd5919","#ff631f"];
    const bottom=h-44*Math.min(2,window.devicePixelRatio||1);
    const scale=Math.min(w*.87/(maxX-minX),bottom*.94/(maxY-minY));
    const shiftX=w*.515-(maxX+minX)*scale/2;
    const shiftY=bottom*.51-(maxY+minY)*scale/2;
    buckets.forEach((points,k)=>{
      const front=k>=8;
      const size=scale*(front?.0069:.0052);
      ctx.fillStyle=colors[k%8];
      ctx.globalAlpha=front?.94:.66;
      for(let j=0;j<points.length;j+=2) ctx.fillRect(shiftX+points[j]*scale,shiftY+points[j+1]*scale,size,size);
    });
    ctx.globalAlpha=1;
  }
  function resize(){
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    draw();
  }
  function tick(now){
    if(now-last>46){
      phase+=Math.min(now-last,90)*.00023;
      last=now;
      tiltX+=(aimX-tiltX)*.12;
      tiltY+=(aimY-tiltY)*.12;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    id("pause").innerHTML=icon(stopped?"Play":"Pause");
    id("pause").title=stopped?"Play animation":"Pause animation";
    id("pause").setAttribute("aria-label",id("pause").title);
    if(active&&!stopped&&!document.hidden) frame=requestAnimationFrame(tick);
  }
  function change(step){
    mode=(mode+step+labels.length)%labels.length;
    id("artTitle").textContent="0"+(mode+1)+" / "+labels[mode];
    canvas.setAttribute("aria-label",labels[mode]+" particle visualization");
    phase=0;
    draw();
  }
  id("next").onclick=()=>change(1);
  id("prev").onclick=()=>change(-1);
  id("pause").onclick=()=>{ stopped=!stopped;sync(); };
  canvas.onpointermove=e=>{
    aimX=(e.offsetX/canvas.clientWidth-.5)*.48;
    aimY=(e.offsetY/canvas.clientHeight-.5)*.6;
  };
  canvas.onpointerleave=()=>{aimX=aimY=0;};
  motion.onchange=()=>{stopped=motion.matches;sync();};
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync();}).observe(canvas);
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("palette",draw);
  resize();
})();
