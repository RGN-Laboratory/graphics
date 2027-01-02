const R=document.documentElement;try{R.dataset.lang=localStorage.lang||'cpp'}catch(e){R.dataset.lang='cpp'}
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const y=b.getBoundingClientRect().top;R.dataset.lang=b.dataset.l;scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});try{localStorage.lang=b.dataset.l}catch(e){}});
