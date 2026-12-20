const $=q=>document.querySelector(q);
let lang=localStorage.getItem('language')==='uk'?'uk':'en';
const tr=(en,uk)=>lang==='en'?en:uk;
const t=value=>Array.isArray(value)?tr(...value):value;
// Other reading copies remain private to the local working directory.
const localLibrary=location.protocol==='file:' || (['127.0.0.1','localhost'].includes(location.hostname) && location.port==='8073');
const publishedPDFs=new Set(['wireless-technology','wave-polarization','cheng']);
function availablePDF(key){
 const pdf=pdfFiles[key];
 return pdf&&(localLibrary||publishedPDFs.has(pdf.file))?pdf:null;
}
if(!localLibrary){
 sources['blade-pdf'][2]='https://github.com/je6ndar/bladerf-fmcw-radar/blob/master/docs/fmcw-formulas.pdf';
 for(const key of Object.keys(sources))if(key.startsWith('@'))sources[key][2]=sources.h[2];
}
const deeperHeading=['Further reading','Для поглиблення'];
for(const [,items] of groups){
 for(const [id,,sections] of items){
  if(advanced[id])sections.push([deeperHeading,...advanced[id]]);
  if(!localLibrary){
   for(let j=sections.length-1;j>=0;j--){
    const [heading,...ids]=sections[j];
    const visible=ids.filter(key=>sources[key][2]||availablePDF(key));
    if(ids.length&&!visible.length)sections.splice(j,1);
    else sections[j]=[heading,...visible];
   }
  }
 }
}
// Build the catalog from the source registry so new references appear automatically.
// Page-specific citations share a single book or course-notes entry.
const librarySections=[
 [['Books','Книги']],
 [['Course notes','Конспекти']],
 [['Online textbooks','Онлайн-підручники']],
 [['Videos','Відео']],
 [['Interactive labs','Інтерактивні роботи']],
 [['Projects and code','Проєкти та код']],
 [['Articles and courses','Статті та курси']],
 [['Channels','Канали']]
];
const libraryRoots={holton:'h',cheng:'cheng','wireless-technology':'wt','wave-polarization':'em'};
const libraryKeys=new Set();
for(const key of Object.keys(sources)){
 const root=sources[key][2].startsWith('https://pysdr.org/')?'pysdr':libraryRoots[pdfFiles[key]?.file]||key;
 if(libraryKeys.has(root))continue;
 libraryKeys.add(root);
 const url=sources[root][2];
 const category=['s','h','cheng','van','li'].includes(root)?0:
  ['wt','em'].includes(root)?1:
  url.includes('pysdr.org')?2:
  ['bruner','space','iain-channel'].includes(root)?7:
  root==='arr'||url.includes('youtu')?3:
  url.includes('gnuradioworld.com')?4:
  url.includes('github.com')||url.startsWith('#')||root==='blade-pdf'?5:6;
 librarySections[category].push(root);
}
const library=groups.flatMap(([,items])=>items).find(([id])=>id==='books');
library[2]=librarySections.filter(section=>section.length>1);
const pages=groups.flatMap(([group,items])=>items.map(p=>[...p,group]));
const redirects={receivers:'sdr/2',lines:'gain',analog:'modulation',antennas:'propagation',rfnoise:'noise'};
function polarization(){
 const alt=tr('Electric field vectors for linear, circular and elliptical polarization','Вектори електричного поля за лінійної, колової та еліптичної поляризації');
 return `<p>${tr('At a fixed point in space, the tip of the electric field vector traces a path over time. A straight line means linear polarization, a circle means circular polarization, and an ellipse means elliptical polarization.','У фіксованій точці простору кінець вектора електричного поля з часом описує певну траєкторію. Пряма відповідає лінійній поляризації, коло — коловій, а еліпс — еліптичній.')}</p>
${localLibrary?` <figure class="polar"><a href="polarization.png" target="_blank" rel="noopener"><img src="polarization.png" width="1440" height="540" alt="${alt}"></a>
 <figcaption>${tr('Electromagnetics notes · Figure 42','Конспект з електромагнетизму · Рис. 42')}</figcaption></figure>`:''}
 <p>${tr('For a linearly polarized wave, rotating a matched linear receiving antenna by 45° halves the received power. At 90°, an ideal antenna receives no power from that wave. Reflections can change the polarization, so a real receiver may still pick up a signal.','Для лінійно поляризованої хвилі поворот узгодженої з нею лінійної приймальної антени на 45° зменшує прийняту потужність удвічі. За повороту на 90° ідеальна антена не приймає потужності від цієї хвилі. Відбиття можуть змінити поляризацію, тому на практиці сигнал іноді залишається.')}</p>`
}
const labels={Essential:['Essentials','База'],Applied:['Applied topics','Практика'],Advanced:['Advanced topics','Поглиблено']};
const nav=$('nav'),input=$('input'),folded=new Set();
let selected='',active;
function closeMenu(){document.body.classList.remove('open')}
function badge(id){
 const level=levels[id];
 return level?`<span class="dot ${level}" title="${level}" role="img" aria-label="${level}"></span>`:'';
}
function menu(){
 const query=input.value.toLowerCase().trim();
 nav.innerHTML='<div class="chooser">'+['',...Object.keys(labels)].map(k=>`<button title="${t(labels[k])||tr('All topics','Усі теми')}" data-level="${k}" aria-pressed="${selected===k}">${k?'<span class="dot '+k+'"></span>':''}${k||tr('All','Усі')}</button>`).join('')+'</div><small>'+(query?tr('Results','Результати'):tr('Contents','Зміст'))+'</small>';
 for(const [title,items] of groups){
  const hits=items.filter(([id,name,parts])=>(!selected||levels[id]===selected||!levels[id])&&
   [title,name,...parts.flatMap(([h,...ids])=>[h,...ids.map(k=>[k,...sources[k].slice(0,2)])])].flat(Infinity).join(' ').toLowerCase().includes(query));
  if(hits.length)nav.insertAdjacentHTML('beforeend',`<details ${query||!folded.has(t(title))?'open':''}><summary>${t(title)}</summary>${hits.map(([id,n])=>`<a href="#${id}" class="${id===active?'active':''}">${badge(id)}${t(n)}</a>`).join('')}</details>`)
 }
 if(!nav.querySelector('a'))nav.insertAdjacentHTML('beforeend','<p>'+tr('No matches','Збігів немає')+'</p>');
}
nav.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(button){
  selected=button.dataset.level;menu();nav.scrollTop=0;updateFooter();
  if(selected&&!input.value&&levels[active]!==selected)location.hash=pages.find(([id])=>levels[id]===selected)[0];
 }
 const heading=e.target.closest('summary');
 if(heading)folded[heading.parentNode.open?'add':'delete'](heading.textContent)
});
function updateFooter(){
 const path=pages.filter(([id])=>!selected||levels[id]===selected);
 const i=path.findIndex(([id])=>id===active);
 $('footer').innerHTML=i<0?`<a href="#${path[0][0]}">${tr('Start','Почати маршрут')} ${selected} →</a>`:
 [i-1,i+1].map(j=>path[j]?`<a href="#${path[j][0]}">${j<i?'← ':''}${t(path[j][1])}${j>i?' →':''}</a>`:j===path.length&&selected?'<a href="#books">'+tr('Library','Бібліотека')+' →</a>':'<span></span>').join('');
}
function pdfURL(file,page){
 return location.protocol==='file:'||!page?'pdf/'+file+'.pdf'+(page?'#page='+page:''):`reader.html?book=${file}&page=${page}&lang=${lang}`;
}
function radarPreview(index){
 if(index===0)return `<p>${tr('Run the simulation without a radio. Extract the ZIP or clone the GitHub repository, then follow the README.','Для симуляції радіо не потрібне. Розпакуй ZIP або клонуй репозиторій GitHub та відкрий README.')}</p>`;
 const [image,caption]=[
  null,
  ['01-hardware',tr('bladeRF transceiver with separate transmit and receive antennas','Трансивер bladeRF з окремими передавальною та приймальною антенами')],
  ['02-dsp',tr('Dechirping, range FFT and Doppler FFT','Змішування з опорним сигналом, FFT за дальністю й доплерівською частотою')],
  ['replay',tr('Simulation only. Input: 500 m and 30 m/s. FFT peak: 501.9 m and 30.34 m/s.','Симуляція. Задані 500 м і 30 м/с. Пік FFT на 501,9 м і 30,34 м/с.')]
 ][index];
 const src='projects/fmcw/'+image+'.png';
 return `<figure class="polar"><a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${caption}"></a><figcaption>${caption}</figcaption></figure>`
}
function source(k){
 const [title,sub,external]=sources[k],video=k==='arr'||external.includes('youtu');
 const pdf=availablePDF(k),page=pdf?.page||pdf?.pages?.[active];
 const url=pdf?pdfURL(pdf.file,page):external;
 if(!url)return `<div class="source unavailable"><div><strong>${t(title)}</strong><em>${t(sub)} · ${tr('PDF not published on this site','PDF не опубліковано на цьому сайті')}</em></div></div>`;
 const label=pdf&&k==='van'?tr('PDF · Part 1 of 2 · ','PDF · Частина 1 з 2 · '):pdf&&!t(sub).endsWith('PDF')?'PDF · ':'';
 const second=pdf&&k==='van'?`<a class="source" href="pdf/van-trees-2.pdf" target="_blank" rel="noopener noreferrer">Optimum Array Processing · ${tr('Part 2 of 2','Частина 2 з 2')}<em>PDF · ${tr('Chapter 7 onwards','Від глави 7')}</em><b>↗</b></a>`:'';
 const action=url.startsWith('#')?'':/\.(zip|bundle)$/.test(url)?'download':'target="_blank" rel="noopener noreferrer"';
 return `<a class="source" href="${url}" ${action}><i><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="${video?'M6 4L20 12 6 20Z':'M12 6Q8 3 2 5V20Q8 18 12 21Q16 3 22 5V20Q16 18 12 21V6'}"/></svg></i><div><strong>${t(title)}</strong><em>${label}${t(sub)}</em></div><b>${action==='download'?'↓':action?'↗':'→'}</b></a>${second}`
}
function highlight(){
 const titles=[...document.querySelectorAll('h2')];
 const i=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2?titles.length-1:Math.max(0,titles.findLastIndex(t=>t.getBoundingClientRect().top<135));
 document.querySelectorAll('aside a').forEach((a,j)=>a.classList.toggle('current',j===i))
}
function render(){
 const hash=location.hash.slice(1);
 const [slug,part]=(Object.hasOwn(redirects,hash.split('/')[0])?redirects[hash.split('/')[0]]:hash).split('/');
 const [id,title,sections,group]=pages.find(p=>p[0]===slug)||pages[0];
 if(selected&&levels[id]&&levels[id]!==selected)selected='';
 folded.delete(t(group));
 active=id;document.title=t(title)+' — Signal Guide';input.value='';menu();closeMenu();
 $('main').innerHTML=`<article><div class="crumb"><a href="#sdr">Signal Guide</a><span>›</span>${t(group)}</div>${levels[id]?'<div class="level">'+badge(id)+levels[id]+'</div>':''}<h1>${t(title)}</h1>
 ${id==='books'?'<p class="lead">'+tr('All resources in the guide, grouped by type. Books and course notes are listed once; topic pages link to the relevant sections.','Усі ресурси путівника за типами. Книги й конспекти наведено по одному разу; сторінки тем містять посилання на потрібні розділи.')+'</p>':''}
 ${id==='sdr'?'<figure><a href="rtl-sdr.png" target="_blank"><img src="rtl-sdr.png" width="459" height="435" alt="'+tr('RTL-SDR tuner, ADC and digital I/Q paths','Тюнер RTL-SDR, АЦП і цифрові гілки I/Q')+'"></a></figure>':''}
 ${sections.map(([h,...ids],j)=>`<h2 id="part${j}">${t(h)}${h===deeperHeading?'<span class="deep"><span class="dot Advanced"></span>Advanced</span>':''}</h2>${id==='polarization'&&j===0?polarization():''}${id==='bladerf'?radarPreview(j):''}${ids.map(source).join('')}`).join('')}
 <footer></footer></article>`;
 updateFooter();
 $('aside').innerHTML='<small>'+tr('On this page','На цій сторінці')+'</small>'+sections.map(([h],j)=>`<a href="#${id}/${j}">${t(h)}</a>`).join('');
 const section=document.getElementById('part'+part);
 if(section)section.scrollIntoView();else window.scrollTo(0,0);
 highlight();const sel=$('nav .active');if(sel&&(sel.getBoundingClientRect().bottom>innerHeight||sel.getBoundingClientRect().top<155))nav.scrollTop=sel.offsetTop-150
}
function language(){
 document.documentElement.lang=lang;
 $('header [href="#labs"]').textContent=tr('Projects','Проєкти');
 $('header [href="#channels"]').textContent=tr('Channels','Канали');
 $('header .books').textContent=tr('Library','Бібліотека');
 $('#toggle').ariaLabel=tr('Contents','Зміст');
 nav.ariaLabel=tr('Sections','Розділи');
 input.ariaLabel=input.placeholder=tr('Search topics and sources','Пошук тем і джерел');
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 folded.clear();render()
}
$('.langs').onclick=e=>{
 if(!e.target.dataset.lang)return;
 const pos=scrollY;
 lang=e.target.dataset.lang;localStorage.setItem('language',lang);language();scrollTo(0,pos);
};
input.oninput=()=>{menu();nav.scrollTop=0;document.body.classList.add('open')};
input.onfocus=()=>document.body.classList.add('open');
document.onkeydown=e=>{
 if(e.key==='/'&&document.activeElement!==input){e.preventDefault();input.focus()}
 if(e.key==='Escape'){input.value='';input.blur();menu();closeMenu()}
 if(e.key==='Enter'&&document.activeElement===input)nav.querySelector('a')?.click()
};
$('#toggle').onclick=()=>document.body.classList.toggle('open');
$('main').onclick=closeMenu;
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&a.hash===location.hash){e.preventDefault();render()}
});
window.onhashchange=render;window.onscroll=highlight;language();
