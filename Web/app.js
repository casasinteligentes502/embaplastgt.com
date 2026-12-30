const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const modal=$('dialog'),panel=$('#body'),cards=$$('article'),find=$('#search'),names=cards.map(c=>c.querySelector('strong').textContent);
function read(key,d){try{return JSON.parse(localStorage.getItem('emb-'+key))??d}catch{return d}}
function save(key,v){try{localStorage.setItem('emb-'+key,JSON.stringify(v))}catch{}}
let cart=read("lines2",[]),note=read('note',''),category=0,limit=8;
function theme(dark){document.documentElement.classList.toggle('dark',dark);$('#theme').setAttribute('aria-pressed',dark);if(dark)$('#theme').innerHTML='☀';else $('#theme').innerHTML=moon;save('dark',dark)}
const moon=$('#theme').innerHTML;theme(read('dark',false));$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'));
$('#menu').onclick=()=> $('nav').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('nav').classList.remove('open')});
$('#lang').onclick=function(){this.hash=location.hash};
function active(){let a=$$('nav a'),cur=a.filter(x=>$(x.hash).getBoundingClientRect().top<150).pop()||a[0];if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)cur=a.at(-1);a.forEach(x=>x.classList.toggle('active',x===cur))}
addEventListener('scroll',active,{passive:true});active();
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function render(){
 const q=norm(find.value.trim());let n=0;
 cards.forEach(c=>{let fit=q?norm(c.textContent+' '+labels[c.dataset.cat]).includes(q):category<0||+c.dataset.cat===category;c.hidden=!fit||++n>limit});
 $('#group').textContent=q?t('Resultados','Results'):labels[category]||t('Todos los productos','All products');
 $('#more').hidden=n<=limit;$('#empty').hidden=!!n;
 $$("#catalogo .category").forEach((c,i)=>c.classList.toggle('selected',!q&&category===i));
}
function filterCat(i){drop(false);category=i;find.value='';limit=8;render();$('#results').scrollIntoView()}
find.oninput=()=>{limit=8;render()};$('#more').onclick=()=>{limit+=8;render()};render();
function show(html){panel.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function drop(open){$('#drop').hidden=!open;$('#mega').setAttribute('aria-expanded',open);if(open)$('nav').classList.remove('open')}
$('#mega').onclick=()=>drop($('#drop').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('#mega'))drop(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')drop(false)});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let current=0,paused=reduce,clock;
function play(){clearTimeout(clock);$('#pause').textContent=paused?'▶':'Ⅱ';$('#pause').setAttribute('aria-label',paused?t('Reproducir','Play'):t('Pausar','Pause'));if(!paused)clock=setTimeout(()=>{if(!document.hidden&&!modal.open&&scrollY<480)slide((current+1)%5);else play()},8500)}
function slide(i){
 current=i;let h=$('#hero'),src='img/'+['cinema','industry1','c1','industry2','c3'][i]+'.webp';
 if(h.getAttribute('src')!==src){let next=h.cloneNode();next.src=src;next.alt=labels[i];next.className='';next.removeAttribute('id');next.onload=()=>{if(i!==current||!h.isConnected)return;h.removeAttribute('id');next.id='hero';next.className='enter';h.after(next);setTimeout(()=>h.remove(),900)}}
 $('#scene').textContent=labels[i];$$('#dots button').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});play()
}
$('#scene').onclick=()=>filterCat(current);$('#pause').onclick=()=>{paused=!paused;play()};slide(0);
if(!reduce&&window.IntersectionObserver){const watcher=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('waiting');watcher.unobserve(e.target)}}));$$('.sectors button,.eco>*,.about>*,#contacto>*').forEach(el=>{el.classList.add('waiting');watcher.observe(el)})}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const specs=i=>cards[i].querySelector('span').textContent,photo=i=>cards[i].querySelector('img').getAttribute('src');
let customer=read('buyer',''),tel=read('phone','');
const fieldNames=[t('Medida o presentación','Size or format'),t('Color','Color'),t('Calibre o espesor','Gauge or thickness'),t('Unidad de compra','Order unit')];
function detail(i,k=-1){
 const line=cart[k]||{qty:1,opts:[]},parts=specs(i).split(' · '),color=parts.find(x=>/negra|negro|azul|transparente|black|blue|clear/i.test(x)),gauge=parts.find(x=>/calibre|gauge|µm/i.test(x));
 const choices=[parts[0].split(/, | \/ /),color?color.split(/, | o | or /):[],gauge?gauge.replace(/calibre |gauge /i,'').split(' / '):[],t(['Unidades','Rollos','Paquetes','Cajas'],['Units','Rolls','Packs','Boxes'])];
 show(`<form id="product"><div class="label">${labels[cards[i].dataset.cat]}</div><h3>${esc(names[i])}</h3>
 <button type="button" class="zoom" aria-label="${t('Ampliar imagen','Enlarge photo')}" onclick="this.classList.toggle('large')"><img class="detail" src="${photo(i)}" alt="${esc(names[i])}"><span>＋</span></button>
 <p class="spec">${parts.map(esc).join(' · ')}</p>
 <div class="fields">${fieldNames.map((f,j)=>`<label>${f}<input name="v${j}" list="list${j}" value="${esc(line.opts[j])}" maxlength="72" placeholder="${t('Opcional','Optional')}"><datalist id="list${j}">${choices[j].map(x=>'<option value="'+esc(x)+'"></option>').join('')}</datalist></label>`).join('')}</div>
 <small>${t('Escribe tus preferencias. Confirmaremos las opciones disponibles.','Enter your preferences. We will confirm available options.')}</small>
 <label>${t('Cantidad','Quantity')}<input type="number" name="qty" min="1" required max="999999" value="${line.qty}"></label>
 <button class="btn">${k<0?t('Agregar a cotización','Add to quote'):t('Guardar cambios','Save changes')}</button></form>`);
 $('#product').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);let opts=fieldNames.map((_,j)=>fd.get('v'+j).trim());cart[k<0?cart.length:k]={i,opts,qty:Number(fd.get('qty'))};update();quote()}
}
function update(){save('lines2',cart);$('#count').textContent=cart.length||''}update();
function removeItem(k){cart.splice(k,1);update();quote()}
function qty(el,k){cart[k].qty=Math.min(999999,Math.max(1,Math.floor(Number(el.value)||1)));update()}
function options(x){return x.opts.map((v,j)=>v?fieldNames[j]+': '+v:'').filter(Boolean).join(' · ')}
function message(){return [t('Hola, Embaplast. Quisiera consultar precios y disponibilidad.','Hello Embaplast, please confirm prices and availability.'),customer,tel,...cart.map(x=>x.qty+' × '+names[x.i]+' '+options(x)),note].filter(Boolean).join('\n')}
function mail(){return 'mailto:'+contact.email+'?subject='+encodeURIComponent(t('Solicitud de cotización','Quote request'))+'&body='+encodeURIComponent(message())}
function chat(){window.open('https://wa.me/'+contact.whatsapp+'?text='+encodeURIComponent(message()),'_blank','noopener')}
function quote(){
 const rows=cart.map((x,k)=>`<div class="item"><button class="edit" onclick="detail(${x.i},${k})"><strong>${esc(names[x.i])}</strong><small>${esc(options(x))}</small>${t('Editar','Edit')}</button><input aria-label="${t('Cantidad','Quantity')}" type="number" min="1" max="999999" value="${x.qty}" oninput="qty(this,${k})" onchange="this.value=cart[${k}].qty"><button aria-label="${t('Quitar','Remove')}" onclick="removeItem(${k})">×</button></div>`).join('');
 show(`<h3>${t('Mi cotización','My quote')}</h3>${rows}<button class="add" onclick="modal.close();document.querySelector('#catalogo').scrollIntoView()">＋ ${t('Elegir productos','Choose products')}</button>
 <div class="fields"><label>${t('Nombre o empresa','Name or business')}<input id="buyer" maxlength="75" value="${esc(customer)}"></label><label>${t('Teléfono','Phone')}<input id="phone" type="tel" maxlength="25" value="${esc(tel)}"></label></div>
 <label>${t('Comentarios','Comments')}<textarea rows="2" maxlength="600">${esc(note)}</textarea></label>
 <button class="btn green" onclick="chat()">${waIcon} ${t('Cotizar por WhatsApp','Quote via WhatsApp')}</button>
 <button class="btn light" onclick="location.href=mail()">${t('Cotizar por correo','Request by email')}</button>
 <button class="btn light" id="printPDF">${t('Descargar solicitud PDF','Download request PDF')}</button><small>${t('La solicitud no incluye precios. Embaplast confirmará disponibilidad y precios.','This request does not include prices. Embaplast will confirm price and availability.')}</small>`);
 $('#buyer').oninput=e=>save('buyer',customer=e.target.value);$('#phone').oninput=e=>save('phone',tel=e.target.value);$('textarea').oninput=e=>save('note',note=e.target.value);
 $('#printPDF').onclick=()=>{if(!cart.length&&!note.trim()){ $('textarea').placeholder=t('Agrega productos o escribe tu consulta aquí','Add products or type your request here');$('textarea').focus();return}
 requestPDF(t,customer,tel,note,cart.map(x=>[x.qty,names[x.i],options(x)]))}
}
function social(name){if(contact[name])window.open(contact[name],'_blank','noopener');else show('<h3>'+name+'</h3><p>'+t('Perfil oficial pendiente de confirmación.','Official profile pending confirmation.')+'</p><button class="btn green" onclick="chat()">WhatsApp</button>')}
