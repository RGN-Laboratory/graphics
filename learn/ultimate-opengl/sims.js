(()=>{
const W=600,H=340,$=(t,p={})=>Object.assign(document.createElement(t),p),M=Math;
const X=x=>W/2+x*150,Y=y=>H/2-y*150;
function path(g,p,close,col,fill){g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X(x),Y(y)));if(close)g.closePath();if(fill){g.fillStyle=fill;g.fill()}g.strokeStyle=col||'#fff';g.stroke()}
function dot(g,x,y,c='#fff',r=5){g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r,0,7);g.fill()}
function text(g,s,x,y,c='#fff'){g.fillStyle=c;g.font='14px sans-serif';g.fillText(s,x,y)}
function box(g,x,y,w,h,s,on){g.fillStyle=on?'#fff':'#1a1a1a';g.fillRect(x,y,w,h);g.strokeStyle='#888';g.strokeRect(x,y,w,h);text(g,s,x+8,y+20,on?'#000':'#fff')}
function prims(g,p,m,c){if(m==='GL_POINTS')p.forEach(v=>dot(g,...v,c));else if(m==='GL_LINES')for(let i=0;i+1<p.length;i+=2)path(g,[p[i],p[i+1]],0,c);else for(let i=0;i+2<p.length;i+=3)path(g,p.slice(i,i+3),1,c,c+'99')}
const six=[[-.9,-.9],[.85,-.9],[-.9,.85],[.9,-.85],[.9,.9],[-.85,.9]],MODES=['GL_TRIANGLES','GL_LINES','GL_POINTS'];
const number=(g,p)=>p.forEach(([x,y],i)=>{dot(g,x,y);text(g,i,X(x)+7,Y(y)-6)});
// controls: [name,min,max,value] slider, [name,[options]] list, [label,function] button
function widget(title,ctrls,draw){
 const el=$('div',{className:'sim'}),bar=$('div',{className:'ctl'}),c=$('canvas',{width:W,height:H,ariaLabel:title}),g=c.getContext('2d'),v={};
 let t=0,raf;
 const render=()=>{g.clearRect(0,0,W,H);g.lineWidth=2;draw(g,v,t)};
 const play=()=>{cancelAnimationFrame(raf);const s=performance.now();const f=n=>{t=M.max(0,M.min(1,(n-s)/4000));render();if(t<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
 ctrls.forEach(([n,a,b,d])=>{
  if(typeof a==='function'){const e=$('button',{textContent:n});e.onclick=()=>{a(v,play);render()};return bar.append(e)}
  const list=Array.isArray(a),e=$(list?'select':'input');
  if(list)a.forEach(o=>e.append($('option',{textContent:o})));else Object.assign(e,{type:'range',min:a,max:b,step:(b-a)/100,value:d});
  const set=()=>v[n]=list?e.value:+e.value;set();e.oninput=()=>{set();render()};
  const l=$('label',{textContent:n+' '});l.append(e);bar.append(l)});
 el.append($('b',{textContent:title}),bar,c);render();return el}
const Play=['Play',(v,p)=>p()];
const S={
naming:()=>widget('Function name decoder',[['Function',['glUniform1f','glUniform2f','glUniform3f','glUniform4f','glUniform3i','glUniform3fv']]],(g,v)=>{const m=v.Function.match(/gl(Uniform)(\d)(\w+)/);
 [['gl','library prefix'],[m[1],'command'],[m[2],m[2]+' value(s)'],[m[3],{f:'float',i:'integer',fv:'float array'}[m[3]]]].forEach(([a,b],i)=>{box(g,20+i*143,110,132,34,a,1);text(g,b,28+i*143,170)})}),
cube:()=>widget('2D and 3D explorer with numbered vertices',[['View',['3D cube','2D square']],['Turn',0,6.28,.6],['Tilt',-1.5,1.5,.4],['Move X',-1,1,0]],(g,v)=>{const p=[],flat=v.View[0]==='2';
 for(let i=0;i<(flat?4:8);i++){let x=(i%4==1||i%4==2)?.5:-.5,y=i%4>1?.5:-.5,z=i<4?.5:-.5;if(!flat){[x,z]=[x*M.cos(v.Turn)+z*M.sin(v.Turn),z*M.cos(v.Turn)-x*M.sin(v.Turn)];y=y*M.cos(v.Tilt)-z*M.sin(v.Tilt)}p.push([x+v['Move X'],y])}
 path(g,p.slice(0,4),1);if(!flat){path(g,p.slice(4),1,'#888');for(let i=0;i<4;i++)path(g,[p[i],p[i+4]],0,'#bbb')}number(g,p)}),
upload:()=>widget('CPU to GPU upload',[['Upload Vertex Data',(v,p)=>p()]],(g,v,t)=>{box(g,30,60,190,220,'CPU memory');box(g,380,60,190,220,'GPU buffer (VBO)');
 ['(-0.5, -0.5, 0.0)','(0.5, -0.5, 0.0)','(0.0, 0.5, 0.0)'].forEach((s,i)=>{const k=M.max(0,M.min(1,t*1.6-i*.3));text(g,s,50,120+i*50,'#666');box(g,45+k*350,100+i*50,150,30,s,k===1)})}),
transform:()=>widget('Vertex Transformation Laboratory',[['Move X',-1,1,0],['Move Y',-1,1,0],['Scale',.2,2,1],['Rotate',-3.14,3.14,0]],(g,v)=>{const o=[[-.4,-.35],[.4,-.35],[0,.45]],c=M.cos(v.Rotate),s=M.sin(v.Rotate),p=o.map(([x,y])=>[v.Scale*(x*c-y*s)+v['Move X'],v.Scale*(x*s+y*c)+v['Move Y']]);
 path(g,o,1,'#666');path(g,p,1);number(g,p);p.forEach(([x,y],i)=>text(g,`v${i}: (${x.toFixed(2)}, ${y.toFixed(2)})`,10,20+i*18))}),
subdivide:(title,label)=>{let n=0;return widget(title,[[label,()=>n=M.min(n+1,5)],['Reset',()=>n=0]],g=>{let l=[[[-1,-.9],[1,-.9],[0,.9]]];const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 for(let i=0;i<n;i++)l=l.flatMap(([a,b,c])=>{const d=mid(a,b),e=mid(b,c),f=mid(c,a);return[[a,d,f],[d,b,e],[f,e,c],[d,e,f]]});l.forEach(t=>path(g,t,1));text(g,'Output triangles: '+l.length,10,20)})},
primitives:()=>widget('Points, lines and triangles',[['Mode',MODES]],(g,v)=>{prims(g,six,v.Mode,'#3b82f6');number(g,six)}),
clip:()=>widget('Clipping Laboratory',[['Move X',-2,2,.8],['Move Y',-1,1,0]],(g,v)=>{const tri=[[-.6,-.5],[.7,-.3],[0,.7]].map(([x,y])=>[x+v['Move X'],y+v['Move Y']]);let p=tri;
 [[0,1],[0,-1],[1,1],[1,-1]].forEach(([a,s])=>{const q=[];p.forEach((b,i)=>{const c=p[(i+p.length-1)%p.length],db=1-s*b[a],dc=1-s*c[a];if((db>=0)!==(dc>=0)){const k=dc/(dc-db);q.push([c[0]+k*(b[0]-c[0]),c[1]+k*(b[1]-c[1])])}if(db>=0)q.push(b)});p=q});
 path(g,[[-1,-1],[1,-1],[1,1],[-1,1]],1,'#888');path(g,tri,1,'#666');if(p.length)path(g,p,1,'#fff','#fff6');text(g,p.length?'Vertices after clipping: '+p.length:'Fully clipped',10,20)}),
raster:(title)=>widget(title,[['Pixel size',6,40,16],['Vertex 0',0,360,0],['Vertex 1',0,360,120],['Vertex 2',0,360,240]],(g,v)=>{const a=[100,300],b=[500,300],c=[300,30],s=M.round(v['Pixel size']);
 const col=h=>[0,8,4].map(n=>{const k=(n+h/30)%12;return 255*(.5-.5*M.max(-1,M.min(k-3,9-k,1)))}),C=[0,1,2].map(i=>col(v['Vertex '+i]));let count=0;
 const area=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),A=area(a,b,c);
 for(let x=0;x<W;x+=s)for(let y=0;y<H;y+=s){const p=[x+s/2,y+s/2],w=[area(b,c,p)/A,area(c,a,p)/A,area(a,b,p)/A];if(w.every(n=>n>=0)){count++;g.fillStyle=`rgb(${[0,1,2].map(i=>w.reduce((m,n,j)=>m+n*C[j][i],0))})`;g.fillRect(x,y,s-1,s-1)}}
 g.strokeStyle='#fff';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.closePath();g.stroke();text(g,'Fragments: '+count,10,20)}),
pipeline:()=>widget('Rendering pipeline',[Play,['Step',(v)=>v.n=((v.n??-1)+1)%7]],(g,v,t)=>{const s=['Vertex data','Vertex shader','Primitive assembly','Clipping','Rasterization','Fragment shader','Framebuffer'];
 const k=t>0&&t<1?M.floor(t*7):t===1?6:v.n??0;s.forEach((n,i)=>box(g,15,12+i*46,220,32,n,i===k));
 const p=[[.1,-.6],[1.5,-.6],[.8,.7]];if(k<2)p.forEach(q=>dot(g,...q));else if(k<4)path(g,p,1);else{for(let y=-.55;y<.7;y+=.09){const half=.7*(.7-y)/1.3;for(let x=.8-half;x<.8+half;x+=.09){g.fillStyle=k>4?'#3b82f6':'#888';g.fillRect(X(x),Y(y),11,11)}}}}),
vao:()=>widget('VAO and VBO relationship',[['Show',['VBO data','VAO configuration','Draw call']]],(g,v)=>{const k=v.Show;box(g,30,50,250,230,'VAO: how to read the data',k[1]==='A');box(g,330,50,240,230,'VBO: the data itself',k==='VBO data');
 ['attribute 0: enabled','size: 2 floats','stride: 0, offset: 0'].forEach((s,i)=>text(g,s,45,120+i*30,k[1]==='A'?'#000':'#aaa'));six.forEach((p,i)=>text(g,`v${i}: ${p.join(', ')}`,345,105+i*28,k==='VBO data'?'#000':'#aaa'));
 text(g,k==='Draw call'?'glDrawArrays reads the VBO using the VAO settings':'VAO points to VBO →',30,310)}),
lab:()=>{let info=false;const names=[0,1,2,3,4,5].flatMap(i=>['x','y'].map(a=>a+i));return widget('Two-Triangle Rendering Laboratory',[['Mode',MODES],['Color',['#0000ff','#ff3333','#22cc66','#ffcc00']],...names.map((n,i)=>[n,-1,1,six[i>>1][i%2]]),['Toggle VAO/VBO',()=>info=!info]],(g,v)=>{const p=six.map((_,i)=>[v['x'+i],v['y'+i]]);prims(g,p,v.Mode,v.Color);number(g,p);
 text(g,`Vertices: 6   ${v.Mode.slice(3).toLowerCase()}: ${v.Mode==='GL_POINTS'?6:v.Mode==='GL_LINES'?3:2}`,10,20);if(info){text(g,'VBO stores the 12 floats',10,310);text(g,'VAO remembers how to read them',10,330)}})}
};
const ph=[...document.querySelectorAll('.ph')],by=s=>ph.find(e=>e.querySelector('span').textContent.includes(s));
const box_=(s,make)=>by(s)?.replaceWith(make());
box_('Blog illustration to include',S.naming);box_('3D cube',S.cube);box_('Upload Vertex Data',S.upload);box_('Vertex Transformation',S.transform);
box_('Mesh Subdivision',()=>S.subdivide('Mesh Subdivision Explorer','Subdivide'));box_('Amplify Geometry',()=>S.subdivide('Geometry amplification','Amplify Geometry'));
box_('six numbered',S.primitives);box_('Clipping Lab',S.clip);box_('Rasterization Explorer',()=>S.raster('Rasterization Explorer'));box_('Color Interpolation Studio',()=>S.raster('Color Interpolation Studio'));
// image boxes stay; the simulation goes after the description under each one
[['VAO and VBO rel',S.vao],['Shader execution',S.pipeline],['2D vs 3D',S.cube],['CPU-GPU',S.upload],['Rendering pipeline explorer',S.pipeline],['Rasterization simulator',()=>S.raster('Rasterization simulator')],['color interpolation simulator',()=>S.raster('Vertex color interpolation simulator')]].forEach(([s,f])=>{let e=by(s);if(!e)return;while(e.nextElementSibling?.tagName==='P')e=e.nextElementSibling;e.after(f())});
const h=[...document.querySelectorAll('main h3,main h4')].find(e=>e.textContent.includes('Recommended interactive'));
if(h){let e=h;while(e.nextElementSibling&&/^(P|UL)$/.test(e.nextElementSibling.tagName))e=e.nextElementSibling;e.after(S.lab())}
})();
