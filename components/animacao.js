export function iniciar(){
 const film=document.querySelector('#ignition'), canvas=film.querySelector('canvas'), c=canvas.getContext('2d');
 if(!film.showModal)return;
 const bar=film.querySelector('.meter i'),number=film.querySelector('.meter b');
 const calm=matchMedia('(prefers-reduced-motion: reduce)'), key='cc:abertura:v2';
 let raf,timer,end,origin,W,H,R,dpr;
 const particles=Array.from({length:96},(_,i)=>({a:(i*2.4),speed:.16+(i%7)*.08,t:(i*.618)%1}));
 function size(){
   dpr=Math.min(devicePixelRatio||1,1.6); W=film.clientWidth; H=film.clientHeight;
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);R=film.querySelector('.dream').offsetWidth*.632;
   if(c)c.setTransform(dpr,0,0,dpr,0,0)
 }
 function draw(t,p){
   if(!c)return;
   const x=W*.5,y=H*(H<=490?.41:.46);
   c.clearRect(0,0,W,H); c.save();c.translate(x,y);
   const horizon=R*.295;
   const line=(a,b,u,v,col,w=1)=>{c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
   const glow=(u,v,w,h,alpha)=>{
     c.save();c.translate(u,v);c.scale(w,h);
     let g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,'rgba(255,226,116,'+alpha+')');g.addColorStop(.2,'rgba(255,157,5,'+alpha*.46+')');g.addColorStop(1,'rgba(255,139,0,0)');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   };
   glow(0,horizon,W*.64,R*.65,.105);glow(0,horizon,1.22*R,R*.067,.48);
   const pulse=Math.sin(Math.PI*p);
   for(const star of particles){
     let q=(star.t+t*star.speed*(1+.5*t))%1,
     distance=R*.64+Math.max(W,H)*q*q*.78,
     dx=Math.cos(star.a),dy=Math.sin(star.a)*.67,
     streak=1+q*q*(3+60*Math.pow(t,5));
     line(dx*distance,dy*distance,dx*(distance+streak),dy*(distance+streak),'rgba(255,205,102,'+(Math.sin(q*Math.PI)*.54)+')',1.15)
   }
   for(const side of [-1,1]){
     for(let i=0;i<10;i++){
       const ang=.017+i*i*.0045;
       const spread=(i%3===0?1:-1);
       let g=c.createLinearGradient(0,horizon,x*side,horizon);
       g.addColorStop(0,'#ffd32f00');g.addColorStop(.45,'#ffc2220b');g.addColorStop(1,'#febc2524');
       line(0,horizon,x*side,horizon+spread*ang*x,g);
       let a=(t*(1.3+i*.21)+.34*i)%1,dist=x*(.3+.7*a*a);
       line(dist*side,horizon+spread*ang*dist,(dist+dist*.18)*side,horizon+spread*ang*dist*1.18,'rgba(255,195,50,'+Math.sin(a*Math.PI)*.26+')',i%2?1:1.6)
     }
   }
   const from=-Math.PI*.925,extent=Math.PI*.85;
   const arc=(radius,frac,stroke,w)=>{c.beginPath();c.arc(0,0,radius,from,from+extent*frac);c.strokeStyle=stroke;c.lineWidth=w;c.stroke()};
   c.globalAlpha=Math.min(1,t*6);
   arc(R*1.055,1,'#fff6d012',1);arc(R,1,'#ffe0a120',1.5);arc(R,p,'#ffce26',1.7);
   for(let i=0;i<=80;i++){
      let a=from+extent*i/80,dx=Math.cos(a),dy=Math.sin(a);
      const major=i%10===0,r1=R*(major?.881:.94);
      line(r1*dx,r1*dy,.977*R*dx,.977*R*dy,i/80<=p?(major?'#ffdc51':'#e4a727a0'):'#969b9c49',major?2:1)
   }
   const a=from+extent*p,tx=Math.cos(a)*R,ty=Math.sin(a)*R;
   glow(tx,ty,30,27,.92);glow(tx,ty,115,1.8,.8);
   c.fillStyle='#ffefbc';c.beginPath();c.arc(tx,ty,2.9,0,2*Math.PI);c.fill();
   const u=(Math.min(1,t*2.2)-.5)*R*2.1;
   glow(u,horizon,104,4,1-t);glow(0,horizon,R*.91,1.5,.56+pulse*.3);c.restore()
 }
 function stop(){
   cancelAnimationFrame(raf); clearTimeout(timer);clearTimeout(end);
   removeEventListener('resize',size); if(film.open)film.close();
   film.classList.remove('out')
 }
 function tick(now){
   if(!film.open)return;
   if(!origin)origin=now;
   const t=Math.min(1,(now-origin)/3100),p=1-Math.pow(1-t,1.35);
   draw(t,p);bar.style.transform='scaleX('+p+')';number.textContent=Math.floor(100*p)+'%';
   if(t<1)raf=requestAnimationFrame(tick);
   else {clearTimeout(timer);timer=setTimeout(()=>{film.classList.add('out');end=setTimeout(stop,490)},275);}
 }
 function start(){
   if(film.open)return;
   try{sessionStorage.setItem(key,'1')}catch{}
   origin=0;film.showModal();size();
   timer=setTimeout(stop,5000);
   if(calm.matches){draw(1,1);bar.style.transform='scaleX(1)';number.textContent='100%';end=setTimeout(stop,1800);return}
   addEventListener('resize',size);raf=requestAnimationFrame(tick)
 }
 film.querySelector('button').onclick=stop;
 film.oncancel=e=>{e.preventDefault();stop()};
 const replay=e=>{if(e.target.closest('[data-replay]'))start()};document.addEventListener('click', replay);
 addEventListener('pagehide',stop);addEventListener('hashchange',stop);
 let played=false;try{played=sessionStorage.getItem(key)==='1'}catch{}
 if(!played&&!calm.matches&&!location.hash&&!location.search.includes("3d=1"))raf=requestAnimationFrame(start)
return ()=>{stop(); document.removeEventListener('click',replay); removeEventListener('pagehide',stop); removeEventListener('hashchange',stop); film.oncancel=null; film.querySelector('button').onclick=null}
}
