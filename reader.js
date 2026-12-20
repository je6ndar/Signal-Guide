import {getDocument,GlobalWorkerOptions,TextLayer} from './vendor/pdf.min.mjs';
GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';
const $=q=>document.querySelector(q), params=new URLSearchParams(location.search);
const book=params.get('book'),uk=params.get('lang')==='uk',main=$('main'),number=$('input');
document.documentElement.lang=uk?'uk':'en';
const titles=uk?['Попередня','Сторінка','Наступна','Зменшити','Збільшити','Відкрити PDF у браузері']:['Previous','Page','Next','Zoom out','Zoom in','Open original PDF'];
document.querySelectorAll('button,input,a').forEach((el,i)=>el.title=el.ariaLabel=titles[i]);
async function start(){
 const sizes=await fetch('sizes.json').then(r=>r.json());
 if(!Object.hasOwn(sizes,book))throw Error('Unknown document');
 const [count,ratios]=sizes[book], url='pdf/'+book+'.pdf';
 let current=1,width=Math.min(920,main.clientWidth),ratio;
 const slots=[],jobs=new Map();
 document.title=book+' · Signal Guide';
 $('a').href=url;number.max=count;$('header span').textContent='/ '+count;
 // Reserve the entire document before scrolling, including differently sized covers.
 for(let i=1;i<=count;i++){
  const el=document.createElement('section');
  ratio=ratios[i]||ratio;
  el.style.aspectRatio='1 / '+ratio;el.dataset.page=i;slots.push(el);main.append(el);
 }
 main.style.setProperty('--width',width+'px');
 function go(n){
  current=Math.max(1,Math.min(count,Math.round(Number(n)||1)));
  number.value=current;main.scrollTop=slots[current-1].offsetTop;
 }
 function position(){
  const y=main.scrollTop+Math.min(90,main.clientHeight/4);
  while(current<count&&slots[current].offsetTop<=y)current++;
  while(current>1&&slots[current-1].offsetTop>y)current--;
  if(document.activeElement!==number)number.value=current;
 }
 main.onscroll=position;
 $('#prev').onclick=()=>go(current-1);$('#next').onclick=()=>go(current+1);
 number.onchange=()=>go(number.value);number.onkeydown=e=>{if(e.key==='Enter')number.blur()};
 go(params.get('page'));main.focus({preventScroll:true});
 const pdf=await getDocument({url,standardFontDataUrl:'./vendor/standard_fonts/',wasmUrl:'./vendor/wasm/'}).promise;
 if(count!==pdf.numPages)throw Error('Mismatched PDF');
 function clear(el){
  const job=jobs.get(el);jobs.delete(el);job?.task?.cancel();job?.text?.cancel();el.replaceChildren()
 }
 async function draw(el){
  if(jobs.has(el))return;
  const job={};jobs.set(el,job);
  try{
   const page=await pdf.getPage(+el.dataset.page);
   if(jobs.get(el)!==job)return;
   const scale=width/page.getViewport({scale:1}).width,viewport=page.getViewport({scale});
   const canvas=document.createElement('canvas'),dpr=Math.min(devicePixelRatio,2);
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(viewport.height*dpr);
   const layer=document.createElement('div');layer.className='textLayer';
   layer.style.setProperty('--total-scale-factor',scale);el.append(canvas,layer);
   job.task=page.render({canvasContext:canvas.getContext('2d'),viewport,transform:[dpr,0,0,dpr,0,0]});
   await job.task.promise;
   if(jobs.get(el)!==job)return;
   job.text=new TextLayer({textContentSource:page.streamTextContent(),container:layer,viewport});
   await job.text.render()
  }catch(e){if(jobs.has(el)&&jobs.get(el)===job)console.error(e)}
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.isIntersecting?draw(entry.target):clear(entry.target)
 },{root:main,rootMargin:'700px 0px'});
 slots.forEach(el=>observer.observe(el));
 function zoom(w){
  const el=slots[current-1],offset=(main.scrollTop-el.offsetTop)/width;
  width=Math.min(2200,Math.max(240,w));main.style.setProperty('--width',width+'px');
  main.scrollTop=el.offsetTop+offset*width;
  for(const slot of [...jobs.keys()]){clear(slot);draw(slot)}
 }
 $('#more').onclick=()=>zoom(width*1.2);$('#less').onclick=()=>zoom(width/1.2);
 window.onresize=()=>zoom(Math.min(main.clientWidth,920));
}
start().catch(e=>{console.error(e);main.textContent=uk?'Помилка завантаження. Відкрий PDF за посиланням угорі.':'Unable to load. Open the PDF using the link above.'});
