const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');}));

const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

/* Scroll-scrubbed, responsive 2D exploded-view illustration.
   This is intentionally canvas-based: no WebGL, no 3D engine and no external assets. */
(()=>{
  const section=document.querySelector('.ecosystem-scroll');
  const canvas=document.querySelector('#ecosystem-canvas');
  if(!section||!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});
  const fill=document.querySelector('#ecosystem-progress-fill');
  const readout=document.querySelector('#ecosystem-progress-text');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,dpr=1,progress=0,raf=0;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const polygon=(pts,fillStyle,strokeStyle='rgba(110,226,235,.55)')=>{
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
    ctx.fillStyle=fillStyle;ctx.fill();ctx.strokeStyle=strokeStyle;ctx.lineWidth=1;ctx.stroke();
  };
  const glow=(x,y,r,color)=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(20,35,60,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  };
  const line=(a,b,color='rgba(100,225,230,.5)',w=1)=>{
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  };
  const drawPlate=(cx,cy,rx,ry,depth,accent,kind)=>{
    const top=[[cx-rx,cy],[cx,cy-ry],[cx+rx,cy],[cx,cy+ry]];
    const lower=top.map(([x,y])=>[x,y+depth]);
    polygon([top[3],top[2],lower[2],lower[3]],'rgba(10,23,42,.92)',accent);
    polygon([top[1],top[2],lower[2],lower[1]],'rgba(13,31,53,.9)',accent);
    polygon(top,'rgba(19,42,68,.88)',accent);
    ctx.save();ctx.globalAlpha=.8;
    for(let i=0;i<5;i++){
      const t=(i+1)/6;
      line([mix(cx-rx*.72,cx+rx*.72,t),cy-ry*.58],[mix(cx-rx*.72,cx+rx*.72,t),cy+ry*.58],'rgba(130,210,225,.12)');
    }
    if(kind==='server'){
      for(let i=0;i<4;i++){
        const x=cx-rx*.53+i*rx*.35;
        polygon([[x,cy-ry*.35],[x+rx*.11,cy-ry*.46],[x+rx*.11,cy+ry*.25],[x,cy+ry*.35]],'rgba(7,17,32,.92)','rgba(95,210,225,.42)');
        for(let j=0;j<3;j++){ctx.fillStyle=j===0?'#c7ff4d':'#4de8e1';ctx.globalAlpha=.8;ctx.fillRect(x+rx*.025,cy-ry*.2+j*ry*.19,3,3);}
      }
    }else if(kind==='network'){
      for(let i=0;i<7;i++){
        const x=cx-rx*.58+i*rx*.19,y=cy+Math.sin(i*1.7)*ry*.25;
        glow(x,y,14,'rgba(77,232,225,.16)');ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#4de8e1';ctx.fill();
        if(i)line([cx-rx*.58+(i-1)*rx*.19,cy+Math.sin((i-1)*1.7)*ry*.25],[x,y],'rgba(77,232,225,.5)');
      }
    }else if(kind==='shield'){
      const sx=cx,sy=cy;
      ctx.beginPath();ctx.moveTo(sx,sy-ry*.45);ctx.lineTo(sx+rx*.24,sy-ry*.18);ctx.lineTo(sx+rx*.18,sy+ry*.25);ctx.lineTo(sx,sy+ry*.48);ctx.lineTo(sx-rx*.18,sy+ry*.25);ctx.lineTo(sx-rx*.24,sy-ry*.18);ctx.closePath();
      ctx.strokeStyle='#c7ff4d';ctx.lineWidth=2;ctx.shadowColor='#c7ff4d';ctx.shadowBlur=16;ctx.stroke();ctx.shadowBlur=0;
    }else if(kind==='ai'){
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5-Math.PI/2,x=cx+Math.cos(a)*rx*.32,y=cy+Math.sin(a)*ry*.35;
        line([cx,cy],[x,y],'rgba(199,255,77,.55)',1.2);ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle='#c7ff4d';ctx.fill();
      }
      glow(cx,cy,30,'rgba(199,255,77,.2)');
    }
    ctx.restore();
  };
  const render=(p)=>{
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    const mobile=width<560,cx=width*.5,base=height*(mobile?.56:.53),scale=Math.min(width/620,height/560,1.15);
    const rx=(mobile?width*.34:Math.min(width*.36,230))*scale,ry=rx*.34,depth=18*scale;
    glow(cx,base,rx*1.65,'rgba(43,123,170,.14)');
    const layers=[
      {name:'Integrated Security Systems',offset:0,sep:0,accent:'rgba(89,194,220,.65)',kind:'server',rx:1.00},
      {name:'IT Infrastructure & Cloud',offset:-1,sep:58,accent:'rgba(77,232,225,.8)',kind:'network',rx:.94},
      {name:'Cybersecurity',offset:-2,sep:116,accent:'rgba(199,255,77,.72)',kind:'shield',rx:.88},
      {name:'Managed Security Services',offset:-3,sep:174,accent:'rgba(165,140,255,.8)',kind:'ai',rx:.82},
      {name:'Digital & Emerging Technologies',offset:-4,sep:232,accent:'rgba(89,194,220,.72)',kind:'network',rx:.76},
      {name:'AI & Automation',offset:-5,sep:290,accent:'rgba(199,255,77,.78)',kind:'ai',rx:.70}
    ];
    const spread=clamp(p)*(mobile?.88:1);
    const layerGap=(14+58*spread)*scale;
    layers.forEach((layer,i)=>{
      const separation=layerGap;
      const y=base+layer.offset*separation;
      const localRx=rx*layer.rx;
      const visibility=clamp((height*.94-y)/Math.max(1,height*.18),0,1);
      ctx.save();ctx.globalAlpha=.98;
      drawPlate(cx,y,localRx,ry*layer.rx,depth,layer.accent,layer.kind);
      // Each discipline label is attached to its own layer and travels with it.
      const labelSide=i%2===0?1:-1;
      const labelX=cx+labelSide*(localRx*.72+18*scale);
      const labelY=y+2*scale;
      ctx.globalAlpha=visibility;
      ctx.font='600 '+Math.max(8,Math.min(11,10*scale))+'px Arial';
      ctx.textAlign=labelSide===1?'left':'right';
      ctx.textBaseline='middle';
      ctx.fillStyle='#dceaf7';
      ctx.shadowColor='rgba(15,196,188,.25)';ctx.shadowBlur=8;
      ctx.fillText(layer.name,labelX,labelY,Math.max(75,width*.31));
      ctx.restore();
      if(p>.08){
        const y0=y+ry*layer.rx+depth;
        line([cx-localRx*.65,y0],[cx-localRx*.65,y0+separation*.48],'rgba(133,177,205,.25)',1);
        line([cx+localRx*.65,y0],[cx+localRx*.65,y0+separation*.48],'rgba(133,177,205,.25)',1);
      }
    });
    // Subtle orbital connections become clearer as the stack opens.
    ctx.globalAlpha=.16+.42*p;ctx.setLineDash([3,7]);ctx.strokeStyle='#4de8e1';ctx.beginPath();ctx.ellipse(cx,base-ry*.15,rx*1.24,ry*1.1,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  };
  const resize=()=>{
    const rect=canvas.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);render(progress);
  };
  const update=()=>{
    raf=0;
    const rect=section.getBoundingClientRect(),travel=Math.max(1,section.offsetHeight-window.innerHeight);
    progress=reduced?0:clamp(-rect.top/travel);
    if(fill)fill.style.width=(progress*100)+'%';
    if(readout)readout.textContent=String(Math.round(progress*100)).padStart(2,'0')+' / 100';
    render(progress);
  };
  const requestUpdate=()=>{if(!raf)raf=requestAnimationFrame(update);};
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  window.addEventListener('scroll',requestUpdate,{passive:true});
  window.addEventListener('resize',()=>{resize();requestUpdate()},{passive:true});
  resize();requestUpdate();
})();

/* Scroll-scrub the native six-layer OMNEX sculpture. */
(()=> {
 const hero=document.querySelector('.hero');
 const visual=document.querySelector('.hero-sculpture');
 if(!hero||!visual)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let raf=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const update=()=>{
  raf=0;
  const rect=hero.getBoundingClientRect();
  const travel=Math.max(1,hero.offsetHeight-window.innerHeight*.35);
  const p=reduced?0:clamp(-rect.top/travel);
  visual.style.setProperty('--scroll-progress',p.toFixed(4));
  visual.dataset.scrollProgress=String(Math.round(p*100));
 };
 const request=()=>{if(!raf)raf=requestAnimationFrame(update)};
 window.addEventListener('scroll',request,{passive:true});
 window.addEventListener('resize',request,{passive:true});
 update();
})();

/* Continuous fluid motion with cursor-responsive movement for the original OMNEX ribbon */
(()=>{
 const stage=document.querySelector('.hero-ribbon');
 const art=stage?.querySelector('img');
 if(!stage||!art)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pointerX=0,pointerY=0,targetX=0,targetY=0,scrollP=0,raf=0,last=0;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const animate=(now)=>{
  raf=0;
  if(reduced)return;
  const t=now*.001;
  // Smoothly ease toward the cursor so the artwork feels buoyant rather than rigid.
  pointerX+=(targetX-pointerX)*.085;
  pointerY+=(targetY-pointerY)*.085;
  const waveA=Math.sin(t*1.02),waveB=Math.sin(t*1.58+1.4),waveC=Math.cos(t*.72+.7);
  const hover=Math.hypot(pointerX,pointerY);
  const floatY=waveA*7+waveB*3.2+scrollP*12;
  const floatX=waveC*4.5;
  const rotateZ=waveB*1.05+pointerX*2.8;
  const rotateY=pointerX*7+waveC*1.4;
  const rotateX=-pointerY*5+waveA*1.2;
  const skewX=pointerX*1.15+waveB*.45;
  const scale=1+waveA*.004+hover*.003;
  art.style.transform='perspective(1000px) translate3d('+(floatX+pointerX*7)+'px,'+(floatY+pointerY*5)+'px,0) rotateX('+rotateX+'deg) rotateY('+rotateY+'deg) rotateZ('+rotateZ+'deg) skewX('+skewX+'deg) scale('+scale+')';
  stage.style.setProperty('--ribbon-glow',String(.13+hover*.12+(waveA+1)*.025));
  stage.style.setProperty('--ribbon-flow',String(.5+.5*waveB));
  raf=requestAnimationFrame(animate);
 };
 const request=()=>{if(!raf)raf=requestAnimationFrame(animate)};
 const updatePointer=e=>{
  const r=stage.getBoundingClientRect();
  targetX=clamp(((e.clientX-r.left)/Math.max(1,r.width)-.5)*2,-1,1);
  targetY=clamp(((e.clientY-r.top)/Math.max(1,r.height)-.5)*2,-1,1);
  request();
 };
 stage.addEventListener('pointermove',updatePointer,{passive:true});
 stage.addEventListener('pointerleave',()=>{targetX=0;targetY=0;request()},{passive:true});
 window.addEventListener('scroll',()=>{
  const r=stage.getBoundingClientRect();
  scrollP=clamp((window.innerHeight-r.top)/Math.max(1,window.innerHeight+r.height),0,1);
  request();
 },{passive:true});
 if(!reduced)request();
})();


/* Scroll-driven OMNEX industry showcase */
(()=>{
 const section=document.querySelector('.industry-story');
 const panel=document.querySelector('.industry-detail');
 if(!section||!panel)return;
 const scenes=[
  {eyebrow:'PUBLIC SECTOR',headline:'Building smarter, more secure government.',description:'Connected services, secure infrastructure and intelligent public platforms.',capabilities:['Cybersecurity','Cloud infrastructure','Digital transformation']},
  {eyebrow:'ENERGY & UTILITIES',headline:'Protecting the systems that power progress.',description:'Resilient operational environments, connected assets and intelligent infrastructure monitoring.',capabilities:['OT & network security','Infrastructure resilience','Managed monitoring']},
  {eyebrow:'FINANCIAL SERVICES',headline:'Trust, secured by intelligence.',description:'Secure financial infrastructure, intelligent protection and data resilience.',capabilities:['Cybersecurity','Cloud infrastructure','Data protection']},
  {eyebrow:'ENTERPRISE',headline:'Connecting technology with business ambition.',description:'Integrated platforms, modern infrastructure and automation that help organisations work smarter.',capabilities:['Enterprise platforms','Cloud & connectivity','AI & automation']},
  {eyebrow:'CRITICAL INFRASTRUCTURE',headline:'Keeping critical operations connected and protected.',description:'Integrated security and resilient digital infrastructure for essential facilities and networks.',capabilities:['Integrated security','Network resilience','Operational monitoring']}
 ];
 const eyebrow=document.getElementById('industry-eyebrow');
 const headline=document.getElementById('industry-headline');
 const description=document.getElementById('industry-description');
 const capabilities=document.getElementById('industry-capabilities');
 const visual=document.getElementById('industry-visual');
 const nav=[...document.querySelectorAll('#industry-row [data-industry]')];
 const visualArt=[
  '<svg class="industry-icon government-icon" viewBox="0 0 220 160" role="presentation"><path class="visual-shape" d="M35 61 L110 22 L185 61 Z M43 68 H177 M48 119 H172 M38 130 H182"/><g class="visual-links"><path d="M57 69 V117 M83 69 V117 M110 69 V117 M137 69 V117 M163 69 V117"/></g><g class="visual-nodes"><circle cx="110" cy="22" r="4"/><circle cx="35" cy="61" r="3"/><circle cx="185" cy="61" r="3"/></g><path class="visual-detail" d="M28 139 H192"/></svg>',
  '<svg class="industry-icon energy-icon" viewBox="0 0 220 160" role="presentation"><path class="visual-shape" d="M120 15 L68 86 H105 L91 145 L155 66 H117 Z"/><g class="visual-orbit"><circle cx="110" cy="80" r="66"/><circle cx="110" cy="80" r="48"/></g><g class="visual-nodes"><circle cx="110" cy="14" r="4"/><circle cx="176" cy="80" r="4"/><circle cx="110" cy="146" r="4"/><circle cx="44" cy="80" r="4"/></g><path class="visual-links" d="M110 14 V34 M176 80 H154 M110 146 V126 M44 80 H66"/></svg>',
  '<svg class="industry-icon finance-icon" viewBox="0 0 220 160" role="presentation"><path class="visual-shape" d="M110 18 L159 38 V82 Q159 119 110 143 Q61 119 61 82 V38 Z"/><circle class="visual-orbit" cx="110" cy="80" r="43"/><path class="visual-links" d="M84 97 V81 M103 97 V65 M122 97 V52 M141 97 V39 M80 101 H147"/><path class="visual-detail" d="M91 48 L104 35 L117 42 L137 23"/></svg>',
  '<svg class="industry-icon enterprise-icon" viewBox="0 0 220 160" role="presentation"><path class="visual-shape" d="M37 135 V62 L78 43 V135 M78 135 V27 L126 45 V135 M126 135 V56 L181 35 V135 Z"/><g class="visual-links"><path d="M51 80 H64 M51 98 H64 M92 60 H111 M92 80 H111 M92 100 H111 M143 74 H164 M143 94 H164"/></g><g class="visual-nodes"><circle cx="57" cy="116" r="3"/><circle cx="102" cy="116" r="3"/><circle cx="154" cy="116" r="3"/></g><path class="visual-detail" d="M28 137 H192"/></svg>',
  '<svg class="industry-icon critical-icon" viewBox="0 0 220 160" role="presentation"><path class="visual-shape" d="M110 16 L165 37 V82 Q165 119 110 146 Q55 119 55 82 V37 Z"/><g class="visual-orbit"><circle cx="110" cy="81" r="37"/></g><path class="visual-links" d="M110 44 V118 M73 81 H147 M84 55 L136 107 M136 55 L84 107"/><g class="visual-nodes"><circle cx="110" cy="44" r="4"/><circle cx="147" cy="81" r="4"/><circle cx="110" cy="118" r="4"/><circle cx="73" cy="81" r="4"/></g><circle class="visual-core" cx="110" cy="81" r="8"/></svg>'
 ];;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let active=-1,raf=0;
 const flowDot=document.createElement('i');
 flowDot.className='industry-flow-dot';
 flowDot.setAttribute('aria-hidden','true');
 const flowTrail=document.createElement('i');
 flowTrail.className='industry-flow-trail';
 flowTrail.setAttribute('aria-hidden','true');
 const row=document.getElementById('industry-row');
 if(row){row.append(flowTrail,flowDot);}
 const render=()=>{
  raf=0;
  const rect=section.getBoundingClientRect();
  const total=Math.max(1,section.offsetHeight-window.innerHeight);
  const progress=Math.max(0,Math.min(1,-rect.top/total));
  const scenePosition=progress*4;
  const index=Math.min(4,Math.floor(scenePosition));
  if(row&&nav.length){
   const first=nav[0],last=nav[nav.length-1];
   const start=first.offsetLeft+first.offsetWidth/2;
   const end=last.offsetLeft+last.offsetWidth/2;
   const x=start+(end-start)*(scenePosition/4);
   flowDot.style.left=x+'px';
   flowTrail.style.left=start+'px';
   flowTrail.style.width=Math.max(0,x-start)+'px';
   flowDot.style.opacity='1';
  }
  if(index===active)return;
  active=index;
  const scene=scenes[index];
  panel.classList.remove('is-changing');
  void panel.offsetWidth;
  eyebrow.textContent=scene.eyebrow;
  headline.textContent=scene.headline;
  description.textContent=scene.description;
  capabilities.replaceChildren(...scene.capabilities.map(label=>{const tag=document.createElement('span');tag.textContent=label;return tag;}));
  visual.dataset.scene=String(index);
  visual.innerHTML=visualArt[index];
  visual.style.setProperty('--scene-hue',String(index*18));
  panel.classList.add('is-changing');
  nav.forEach((item,i)=>{item.classList.toggle('active',i===index);item.setAttribute('aria-current',i===index?'step':'false')});
 };
 const request=()=>{if(!raf)raf=requestAnimationFrame(render)};
 window.addEventListener('scroll',request,{passive:true});
 window.addEventListener('resize',request,{passive:true});
 nav.forEach(item=>item.addEventListener('click',()=>{
  const index=Number(item.dataset.industry);
  const start=section.getBoundingClientRect().top+window.scrollY;
  const travel=Math.max(1,section.offsetHeight-window.innerHeight);
  window.scrollTo({top:start+travel*((index+.08)/5),behavior:reduced?'auto':'smooth'});
 }));
 render();
})();