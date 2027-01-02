// Shows images/photo-NN.jpg in its box. Change a width (px) below to resize; unlisted images are full width.
const WIDTH={1:460,2:600,3:600,4:680,5:620,6:460,7:560,8:720,9:560,10:560,11:620,12:600,13:720,14:680,15:680,16:640,17:680,21:540,32:560,33:640,41:620};
document.querySelectorAll('[data-img]').forEach(box=>{const img=new Image(),w=WIDTH[+box.dataset.img.match(/\d+(?=\.)/)];
img.className='shot';img.alt=box.querySelector('span').textContent;img.title='Click to view full size';
if(w)img.style.maxWidth=w+'px';
img.onclick=()=>open(img.src);img.onload=()=>box.replaceWith(img);img.src=box.dataset.img});
