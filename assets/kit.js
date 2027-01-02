(()=>{
const q=(s,e=document)=>e.querySelector(s),all=s=>[...document.querySelectorAll(s)],el=(t,p)=>Object.assign(document.createElement(t),p);
const {root,page,course,lesson}=document.documentElement.dataset,main=q('main');
const url=(c,l)=>`${root}learn/${c}/${l||'index'}.html`,key='done:'+SITE.name;
const link=(href,textContent,className='')=>el('a',{href,textContent,className});
let done=[];try{done=JSON.parse(localStorage.getItem(key))||[]}catch{}

const nav=q('.kn')||document.body.insertBefore(el('nav',{className:'kn'}),document.body.firstChild);
nav.innerHTML=`<a class="brand" href="${root}index.html"><img src="${root}${SITE.logo}" alt="">${SITE.name}</a><button class="menu" aria-label="Menu">☰</button><div class="links">${SITE.nav.map(([n,u,id])=>`<a href="${root}${u}"${id===page?' aria-current="page"':''}>${n}</a>`).join('')}<button class="find">Search <kbd>Ctrl K</kbd></button></div>`;
q('.menu').onclick=()=>q('.links').classList.toggle('open');
if(!q('footer')){const f=el('footer');f.append(...SITE.footer.map(([n,u])=>link(u,n)));document.body.append(f)}

const bars=[];
function progress(c){const bar=el('div',{className:'bar'}),i=el('i'),s=el('small');bar.append(i);bars.push(()=>{const n=c.lessons.filter(([l])=>done.includes(c.id+'/'+l)).length;i.style.width=(c.lessons.length?n/c.lessons.length*100:0)+'%';s.textContent=`${n} of ${c.lessons.length} complete`});return [bar,s]}
const items=c=>c.lessons.map(([l,t])=>{const li=el('li'),a=link(url(c.id,l),t);a.dataset.id=c.id+'/'+l;if(l===lesson)a.setAttribute('aria-current','page');li.append(a);return li});

const tiles=q('.tiles');
if(tiles)COURSES.forEach(c=>{const a=link(url(c.id),'','tile');a.append(el('h2',{textContent:c.title}),el('p',{textContent:c.summary}),el('span',{textContent:`${c.level}, ${c.lessons.length} lessons`}),...progress(c));tiles.append(a)});

const c=COURSES.find(x=>x.id===course);
if(c&&!lesson){const ol=el('ol',{className:'list'});ol.append(...items(c));main.append(...progress(c),ol);if(c.lessons[0])main.append(link(url(c.id,c.lessons[0][0]),'Start course','go'))}
if(c&&lesson){
 const i=c.lessons.findIndex(([l])=>l===lesson),id=c.id+'/'+lesson;
 const wrap=el('div',{className:'tut'}),aside=el('aside'),det=el('details',{open:innerWidth>900}),sum=el('summary'),ol=el('ol'),toc=el('div',{className:'toc'}),read=el('div',{className:'read'});
 sum.append(link(url(c.id),c.title));ol.append(...items(c));det.append(sum,ol);aside.append(det);main.before(wrap);wrap.append(aside,main,toc);document.body.prepend(read);
 all('.tut main h2').forEach((h,n)=>{h.id||='part-'+n;toc.append(link('#'+h.id,h.textContent))});
 addEventListener('scroll',()=>read.style.width=scrollY/(document.body.scrollHeight-innerHeight)*100+'%');
 if(i>=0){
  q('h1',main).after(el('small',{textContent:`Lesson ${i+1} of ${c.lessons.length}, ${Math.max(1,Math.round(main.textContent.split(/\s+/).length/180))} min read`}));
  const btn=el('button'),pn=el('div',{className:'pn'}),label=()=>btn.textContent=done.includes(id)?'Completed ✓ (undo)':'Mark as complete';
  btn.onclick=()=>{done=done.includes(id)?done.filter(x=>x!==id):[...done,id];try{localStorage.setItem(key,JSON.stringify(done))}catch{}label();paint()};label();
  const p=c.lessons[i-1],n=c.lessons[i+1];
  pn.append(link(p?url(c.id,p[0]):url(c.id),'← '+(p?p[1]:'Course overview'),'prev'),link(n?url(c.id,n[0]):root+'learn/index.html',(n?n[1]:'All courses')+' →','next'));
  main.append(btn,pn,el('small',{textContent:'Tip: use the ← and → keys to move between lessons.'}));
 }
}
function paint(){all('a[data-id]').forEach(a=>a.classList.toggle('ok',done.includes(a.dataset.id)));bars.forEach(f=>f())}
paint();

all('.kp pre').forEach(p=>{const code=q('code',p),b=el('button',{textContent:'Copy'});b.onclick=()=>navigator.clipboard.writeText(code.textContent).then(()=>b.textContent='Copied');p.append(b)});

const dlg=el('dialog',{innerHTML:'<input placeholder="Search lesson titles" aria-label="Search lessons"><div></div>'});document.body.append(dlg);
const inp=q('input',dlg),out=q('div',dlg);
const data=COURSES.flatMap(c=>c.lessons.map(([l,t])=>({t:`${t} (${c.title})`,u:url(c.id,l)})));
const find=()=>{out.replaceChildren(...data.filter(d=>d.t.toLowerCase().includes(inp.value.toLowerCase())).slice(0,8).map(d=>link(d.u,d.t)));if(!out.children.length)out.textContent='No lessons match. Try a shorter word.'};
const open=()=>{if(!dlg.open)dlg.showModal();inp.focus();find()};
inp.oninput=find;q('.find').onclick=open;dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();open();return}
 if(dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select,textarea,pre'))return;
 const a=e.key==='ArrowLeft'?q('.prev'):e.key==='ArrowRight'?q('.next'):null;if(a)location=a.href});
})();
// Dark / light switch
(()=>{const R=document.documentElement,b=Object.assign(document.createElement('button'),{className:'theme'});
const show=()=>b.textContent=R.dataset.theme==='light'?'Dark mode':'Light mode';
b.onclick=()=>{R.dataset.theme=R.dataset.theme==='light'?'dark':'light';try{localStorage.theme=R.dataset.theme}catch(e){}show()};
show();document.querySelector('.kn .links').append(b)})();
