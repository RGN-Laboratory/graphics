(()=>{
const $=(t,p={})=>Object.assign(document.createElement(t),p),M=Math;
function panel(id,cvs){const r=document.getElementById(id),bar=$('div',{className:'ctl'}),view=$('div',{className:'views'}),out=$('pre',{className:'out'});view.append(...cvs);r.className='sim proj';r.append(bar,view,out);return {r,bar,out}}
const canvas=(w,h,l)=>$('canvas',{width:w,height:h,ariaLabel:l});
function input(bar,name,type,value,on,extra={}){const e=$(type==='select'?'select':'input');if(type==='select')extra.o.forEach(o=>e.append($('option',{textContent:o})));else Object.assign(e,{type},extra);e[type==='checkbox'?'checked':'value']=value;e.oninput=on;const l=$('label',{textContent:name+' '});l.append(e);bar.append(l);return e}
const button=(bar,t,f)=>bar.append($('button',{textContent:t,onclick:f}));
const edge=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
// CPU rasterizer: sample each pixel centre, return barycentric weights when covered
function raster(p,n,fn){const area=edge(p[0],p[1],...p[2]);if(!area)return;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const w=[1,2,0].map(i=>edge(p[i],p[(i+1)%3],x+.5,y+.5)/area);if(w.every(v=>v>=0))fn(x,y,w)}}
const mix=(c,w)=>[0,1,2].map(k=>M.round(c[0][k]*w[0]+c[1][k]*w[1]+c[2][k]*w[2]));
const RGB=[[255,60,90],[50,230,120],[60,130,255]];
const live=(el,fn)=>{let on=false;new IntersectionObserver(e=>on=e[0].isIntersecting).observe(el);let last=0;const f=t=>{if(on)fn(M.min(.05,(t-last)/1000));last=t;requestAnimationFrame(f)};requestAnimationFrame(f)};

// Project 1: pipeline visualizer
{const c=canvas(640,380,'Triangle moving through the rendering pipeline'),g=c.getContext('2d'),P=panel('p1',[c]);
const names=['Vertex data','Buffer transfer','Vertex shader','Clipping','Rasterization','Fragment shading','Framebuffer'];
const note=['Three vertices wait in CPU memory.','glBufferData copies them to GPU memory.','The shader runs once per vertex and rotates it.','Parts outside the view are cut away.','The shape becomes a grid of fragments.','Each fragment gets a colour.','The finished pixels are ready to display.'];
let t=0,run=!matchMedia('(prefers-reduced-motion:reduce)').matches;
button(P.bar,'Play / pause',()=>run=!run);button(P.bar,'Next stage',()=>{run=false;t=(M.floor(t)+1)%7+.99;draw()});
const on={};['Vertex shader','Clipping','Fragment shading'].forEach(n=>on[n]=input(P.bar,n,'checkbox',true,()=>draw()));
const V=[[-.6,-.7],[1.35,-.35],[-.1,.8]];
function clip(poly){for(const [k,s] of [[0,1],[0,-1],[1,1],[1,-1]]){const o=[];poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],da=1-s*a[k],db=1-s*b[k];if(da>=0)o.push(a);if(da*db<0){const u=da/(da-db);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}});poly=o}return poly}
function draw(){const s=M.floor(t),f=t-s;g.fillStyle='#05060a';g.fillRect(0,0,640,380);g.font='12px sans-serif';
 names.forEach((n,i)=>{g.fillStyle=i===s?'#fff':'#1b1e29';g.fillRect(6+i*90,8,88,30);g.fillStyle=i===s?'#000':'#aaa';g.fillText(n,10+i*90,27)});
 const a=on['Vertex shader'].checked&&s>=2?(s===2?f:1)*.5:0,v=V.map(([x,y])=>[x*M.cos(a)-y*M.sin(a),x*M.sin(a)+y*M.cos(a)]);
 const S=([x,y])=>[430+x*120,215-y*120];
 g.strokeStyle='#556';g.strokeRect(310,95,240,240);g.fillStyle='#889';g.fillText('Screen (-1 to 1)',312,88);g.fillText('CPU memory',20,70);g.fillText('GPU buffer',165,70);
 V.forEach((p,i)=>{const move=s===0?0:s===1?M.max(0,M.min(1,f*1.6-i*.3)):1;g.fillStyle=`rgb(${RGB[i]})`;g.fillText(`v${i}  ${p.join(', ')}`,20+145*move,100+i*26)});
 let poly=on.Clipping.checked&&s>=3?clip(v):v;
 const path=q=>{g.beginPath();q.forEach((p,i)=>g[i?'lineTo':'moveTo'](...S(p)));g.closePath()};
 if(s<4){path(poly);g.strokeStyle='#fff';g.stroke()}
 else{const n=24,show=s===4?f:1;for(let i=1;i+1<poly.length;i++){const tri=[poly[0],poly[i],poly[i+1]].map(([x,y])=>[(x+1.5)*n/2,(y+1.5)*n/2]);
   raster(tri,n*1.5|0,(x,y)=>{const px=(x+.5)/n*2-1.5,py=(y+.5)/n*2-1.5;if(y>show*n*1.5||on.Clipping.checked&&(M.abs(px)>1||M.abs(py)>1))return;
    const area=edge(v[0],v[1],...v[2]),w=[1,2,0].map(j=>edge(v[j],v[(j+1)%3],px,py)/area);
    g.fillStyle=s>=5&&on['Fragment shading'].checked&&(s>5||y<=f*n*1.5)?`rgb(${mix(RGB,w)})`:'#777';g.fillRect(...S([px-1/n,py+1/n]),9,9)})}}
 v.forEach((p,i)=>{g.fillStyle=`rgb(${RGB[i]})`;g.beginPath();g.arc(...S(p),5,0,7);g.fill()});
 P.out.textContent=`Stage ${s+1}: ${names[s]}. ${note[s]}`}
live(c,d=>{if(run){t=(t+d*.6)%7;draw()}});draw()}

// Project 2: geometry lab
{const c=canvas(640,380,'3D geometry, drag to rotate'),g=c.getContext('2d'),P=panel('p2',[c]);
let V,F,rx=.5,ry=.6,down;
function make(k){if(k==='Cube'){V=[...Array(8)].map((_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);F=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]].flatMap(([a,b,c,d])=>[[a,b,c],[a,c,d]])}
 else if(k==='Pyramid'){V=[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,1,0]];F=[[0,1,2],[0,2,3],[0,4,1],[1,4,2],[2,4,3],[3,4,0]]}
 else if(k==='Sphere'){const R=8,S=12;V=[];F=[];for(let i=0;i<=R;i++)for(let j=0;j<S;j++){const a=i/R*M.PI,b=j/S*2*M.PI;V.push([M.sin(a)*M.cos(b)*1.2,M.cos(a)*1.2,M.sin(a)*M.sin(b)*1.2])}
  for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;if(i)F.push([a,b,a+S]);if(i<R-1)F.push([b,b+S,a+S])}}
 else{V=[[-1,-1,0],[1,-1,0],[0,1,0]];F=[[0,1,2]]}}
const shape=input(P.bar,'Shape','select','Cube',()=>{make(shape.value);list();draw()},{o:['Cube','Pyramid','Sphere','Triangle']});
const mode=input(P.bar,'Draw as','select','Solid',()=>draw(),{o:['Solid','Wireframe','Points']});
const s={};[['Zoom',.4,2,1],['Move X',-2,2,0],['Move Y',-1.5,1.5,0]].forEach(([n,min,max,v])=>s[n]=input(P.bar,n,'range',v,()=>draw(),{min,max,step:.05}));
const spin=input(P.bar,'Spin','checkbox',!matchMedia('(prefers-reduced-motion:reduce)').matches,()=>{});
const pick=input(P.bar,'Vertex','select','',()=>list(false),{o:[]}),xyz=['x','y','z'].map((n,k)=>input(P.bar,n,'number',0,e=>{V[pick.value][k]=+e.target.value||0;draw()},{step:.1}));
function list(fill=true){if(fill)pick.replaceChildren(...V.map((_,i)=>$('option',{textContent:i})));xyz.forEach((e,k)=>e.value=+V[pick.value][k].toFixed(2));draw()}
function draw(){g.fillStyle='#05060a';g.fillRect(0,0,640,380);
 const Q=V.map(([x,y,z])=>{const a=x*M.cos(ry)+z*M.sin(ry),b=z*M.cos(ry)-x*M.sin(ry),cy=y*M.cos(rx)-b*M.sin(rx),cz=y*M.sin(rx)+b*M.cos(rx),k=420*s.Zoom.value/M.max(1,5-cz);return [320+(a+ +s['Move X'].value)*k,190-(cy+ +s['Move Y'].value)*k,cz]});
 F.map(f=>[f,f.reduce((a,i)=>a+Q[i][2],0)]).sort((a,b)=>a[1]-b[1]).forEach(([f],n)=>{if(mode.value==='Points')return;g.beginPath();f.forEach((i,j)=>g[j?'lineTo':'moveTo'](Q[i][0],Q[i][1]));g.closePath();
  if(mode.value==='Solid'){const d=f.reduce((a,i)=>a+Q[i][2],0)/3;g.fillStyle=`hsl(${215+d*45} 85% ${45+d*14}%)`;g.fill()}g.strokeStyle=mode.value==='Solid'?'#0008':'#7df';g.stroke()});
 Q.forEach(([x,y],i)=>{const sel=i===+pick.value;if(mode.value!=='Points'&&!sel)return;g.fillStyle=sel?'#ffd23f':'#fff';g.beginPath();g.arc(x,y,sel?6:3,0,7);g.fill()});
 P.out.textContent=`${V.length} vertices, ${F.length} triangles\n`+V.map((v,i)=>`v${i} (${v.map(n=>n.toFixed(2)).join(', ')})`).join('\n')}
c.style.touchAction='none';c.onpointerdown=e=>{down=e;spin.checked=false;c.setPointerCapture(e.pointerId)};c.onpointerup=()=>down=null;
c.onpointermove=e=>{if(!down)return;ry+=(e.clientX-down.clientX)*.01;rx+=(e.clientY-down.clientY)*.01;down=e;draw()};
make('Cube');list();live(c,d=>{if(spin.checked){ry+=d*.7;draw()}})}

// Project 3: CPU vs GPU rasterizer
{const cpu=canvas(32,32,'CPU rasterizer'),gpu=canvas(32,32,'GPU rendering'),g=cpu.getContext('2d'),P=panel('p3',[cpu,gpu]);
const gl=gpu.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});let U;
if(gl){const pr=gl.createProgram();for(const [k,src] of [[gl.VERTEX_SHADER,'attribute vec2 p;attribute vec3 c;varying vec3 v;void main(){v=c;gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1);}']]){const h=gl.createShader(k);gl.shaderSource(h,src);gl.compileShader(h);gl.attachShader(pr,h)}
 gl.bindAttribLocation(pr,0,'p');gl.bindAttribLocation(pr,1,'c');gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,8)}
const size=input(P.bar,'Triangle size','range',.85,()=>draw(),{min:.1,max:1,step:.01}),res=input(P.bar,'Pixels per side','range',32,()=>draw(),{min:8,max:96,step:8});
const col=['#ff3c5a','#32e678','#3c82ff'].map((v,i)=>input(P.bar,'Colour '+(i+1),'color',v,()=>draw()));
const flat=input(P.bar,'Flat colour','checkbox',false,()=>draw()),cov=input(P.bar,'Show pixel coverage','checkbox',false,()=>draw());
function draw(){const n=+res.value,k=+size.value,ndc=[[-k,-k*.8],[k,-k*.55],[-k*.15,k]];cpu.width=cpu.height=gpu.width=gpu.height=n;
 let C=col.map(e=>[1,3,5].map(i=>parseInt(e.value.slice(i,i+2),16)));if(flat.checked)C=[C[2],C[2],C[2]];
 const img=g.createImageData(n,n),hit=[];raster(ndc.map(([x,y])=>[(x+1)*n/2,(y+1)*n/2]),n,(x,y,w)=>{const rgb=cov.checked?[255,210,63]:mix(C,w);img.data.set([...rgb,255],((n-1-y)*n+x)*4);hit.push([x,y,rgb])});g.putImageData(img,0,0);
 let msg=`Left: CPU. Right: GPU. ${hit.length} of ${n*n} pixels covered (fragments).`;
 if(gl){gl.viewport(0,0,n,n);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ndc.flatMap((p,i)=>[...p,...(cov.checked?[255,210,63]:C[i]).map(v=>v/255)])),gl.STATIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,3);
  const px=new Uint8Array(n*n*4);gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);const set=new Set(hit.map(([x,y])=>y*n+x));let diff=0;for(let i=0;i<n*n;i++)if(set.has(i)!==px[i*4+3]>0)diff++;
  msg+=` Coverage differs on ${diff} pixels.`}else msg+=' WebGL is not available, so only the CPU view is drawn.';
 P.out.textContent=msg}
draw()}
})();
