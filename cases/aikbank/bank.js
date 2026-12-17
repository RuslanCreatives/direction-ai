const viewer=document.querySelector('#viewer'), big=document.querySelector('#original');
document.querySelectorAll('.expand').forEach(el=>el.addEventListener('click',()=>{
 const img=el.querySelector('img');
 const report=Boolean(el.closest('#report'));
 viewer.classList.toggle('show-report',report);
 big.classList.toggle('report-zoom',report);
 big.src=img.src;big.alt=img.alt;
 document.querySelector('#photoTitle').textContent=el.dataset.label;
 viewer.showModal();
 const canvas=viewer.querySelector('.canvas');
 canvas.scrollTo(0,0);
 if(report){
   const focus=canvas.querySelector('.report-focus');
   const centerRow=()=>{
     if(!viewer.open || !viewer.classList.contains('show-report'))return;
     const rightEdge=focus.querySelector('.report-rate').getBoundingClientRect().right-canvas.getBoundingClientRect().left;
     const width=canvas.clientWidth;
     const left=width>=rightEdge+16 ? 0 : width>=rightEdge-focus.offsetLeft+28 ? rightEdge+14-width : Math.max(0,focus.offsetLeft-14);
     canvas.scrollTo(left,Math.max(0,focus.offsetTop+focus.offsetHeight/2-canvas.clientHeight/2));
   };
   if(big.complete) centerRow(); else big.addEventListener('load',centerRow,{once:true});
 }
}));
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
document.querySelector('#dismiss').addEventListener('click',()=>viewer.close());

(() => {
  const chapters = [...document.querySelectorAll('.chapter-nav')].map(n =>
    [...n.children].map(link => ({link, target:document.querySelector(link.hash)})));
  let pending = false;
  function refresh(){
    pending = false;
    const line = Math.max(130, Math.min(196, innerHeight * .24));
    for (const chapter of chapters) {
      let active = chapter[0];
      for (const item of chapter) if(item.target.getBoundingClientRect().top <= line) active = item;
      for (const {link} of chapter) {
        if(link===active.link) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
  }
  function schedule(){
    if(!pending) {pending=true;requestAnimationFrame(refresh);}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.addEventListener('toggle',schedule,true);
  document.fonts.ready.then(schedule);
  refresh();
})();
