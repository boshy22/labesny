let S,PR,O=[],CU=null,U,tab='home',edit={},q='',lang=ls.get('alang','ar'),light=ls.get('alight',false);
const T=(a,e)=>lang==='en'?e:a;
const field=(n,l,v='',t='text')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}"></label>`;
const upload=(n,v)=>`<label>${T('صورة','Image')} ${v?`<img class="thumb" src="${esc(v)}" alt="">`:''}<input type="file" accept="image/*" name="${n}"></label>`;
const readImg=file=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1000/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/webp',.82));URL.revokeObjectURL(i.src)};i.onerror=rej;i.src=URL.createObjectURL(file)});
const item=(type,i,c)=>`<fieldset data-type="${type}" data-i="${i}">${type==='slides'?field('title','العنوان',c.title)+field('button','نص الزرار',c.button):field('name','اسم القسم',c.name)+`<label>يظهر تحت<select name="group">${['الملابس','الأحذية','الإكسسوارات'].map(g=>`<option ${g===c.group?'selected':''}>${g}</option>`).join('')}</select></label>`}${upload('image',c.image)}<button type="button" data-remove="${type},${i}">حذف</button></fieldset>`;
const live=()=>O.filter(o=>o.status!=='ملغي');
const sum=a=>a.reduce((t,o)=>t+Number(o.total),0);
const num=o=>'#'+String(o.id).slice(0,6).toUpperCase();
const date=d=>new Date(d).toLocaleDateString(T('ar-EG','en-GB'));
const hit=(...v)=>!q||v.join(' ').toLowerCase().includes(q.toLowerCase());
const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.join('')||`<tr><td colspan="${head.length}">${T('لا توجد بيانات لسه','No data yet')}</td></tr>`}</table></div>`;
const orderTable=a=>table([T('رقم الطلب','Order'),T('العميل','Customer'),T('التاريخ','Date'),T('الإجمالي','Total'),T('الحالة','Status')],a.map(o=>`<tr><td>${esc(num(o))}</td><td>${esc(o.name)}</td><td>${date(o.created_at)}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td></tr>`));
function chart(){const v=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return sum(live().filter(o=>new Date(o.created_at).toDateString()===d.toDateString()))}),max=Math.max(...v,1),p=v.map((n,i)=>[i*600/13,175-n/max*160]);
const line=p.map(([x,y],i)=>i?`C${x-23},${p[i-1][1]} ${x-23},${y} ${x},${y}`:`M${x},${y}`).join('');
return`<svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="sales">${[20,60,100,140,175].map(y=>`<path d="M0,${y}H600" stroke="var(--line)"/>`).join('')}<path d="${line}V180H0Z" fill="#fdc12d22"/><path d="${line}" fill="none" stroke="#fdc12d" stroke-width="2"/></svg>`}
function shares(){const n={};for(const o of live())for(const i of o.items){const c=PR.find(p=>p.id===i.id)?.category,g=S.categories.find(x=>x.name===c)?.name||T('أخرى','Other');n[g]=(n[g]||0)+Number(i.qty)}
const all=Object.values(n).reduce((a,b)=>a+b,0);return Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>{const pc=Math.round(v/all*100);return`<div class="row"><span>${esc(k)}</span><span>${pc}%</span></div><div class="bar"><i style="width:${pc}%"></i></div>`}).join('')||`<p><small>${T('هتظهر مع أول طلب','Shows with the first order')}</small></p>`}
function home(){const now=Date.now(),period=(a,b)=>sum(live().filter(o=>{const d=(now-new Date(o.created_at))/864e5;return d>=a&&d<b})),cur=period(0,30),prev=period(30,60),g=prev?Math.round((cur-prev)/prev*100):null;
return`<h2>${T('لوحة التحكم','Dashboard')}</h2><p><small>${T('اليوم','Today')}: ${date(now)}</small></p><br><div class="stats">
<div class="box"><small>${T('المنتجات المباعة','Items sold')}</small><b>${live().reduce((t,o)=>t+o.items.reduce((n,i)=>n+Number(i.qty),0),0)} ${T('قطعة','')}</b></div>
<div class="box"><small>${T('الطلبات الجديدة','New orders')}</small><b>${O.filter(o=>o.status==='قيد التجهيز').length} ${T('طلب','')}</b></div>
<div class="box"><small>${T('إجمالي المبيعات','Total sales')}</small><b>${money(sum(live()))}</b>${g===null?'':`<span class="${g<0?'downv':'up'}" dir="ltr">${g>0?'+':''}${g}%</span>`}</div></div>
<div class="mid"><div class="box"><h3>${T('الأكثر مبيعاً','Best sellers')}</h3>${shares()}</div><div class="box"><h3>${T('ملخص المبيعات (آخر 14 يوم)','Sales, last 14 days')}</h3>${chart()}</div></div>
<div class="box"><h3>${T('آخر الطلبات','Latest orders')}</h3>${orderTable(O.filter(o=>hit(num(o),o.name,o.phone)).slice(0,6))}</div>`}
const actions=o=>{const btn=(s,t,c='')=>`<button class="${c}" data-set="${s}" data-id="${esc(o.id)}">${t}</button>`;
return o.status==='ملغي'?`<div class="row">${badge(o.status)}${btn('قيد التجهيز','↩ إعادة تفعيل الطلب')}</div>`:`<div class="row"><div class="steps">${['قيد التجهيز','تم الشحن','تم التوصيل'].map(s=>btn(s,ST[s][1]+' '+s,s===o.status?'on':'')).join('')}</div>${btn('ملغي','إلغاء الطلب','danger')}</div>`};
const views={home,
orders:()=>O.filter(o=>hit(num(o),o.name,o.phone)).map(o=>`<div class="box"><div class="row"><b>${esc(num(o))} ${esc(o.name)}، ${esc(o.phone)}</b><span>${date(o.created_at)}</span><b>${money(o.total)}</b></div><p>${esc(o.address)}</p><p>${o.items.map(i=>`${esc(i.name)} ${esc(i.size)} × ${+i.qty}`).join('، ')}</p>${actions(o)}</div>`).join('')||`<p>${T('مفيش طلبات لسه.','No orders yet.')}</p>`,
products:()=>`<form class="box cols" id="product"><h2>${edit.id?'تعديل منتج':'إضافة منتج'}</h2>${field('name','الاسم',edit.name)}<label>القسم<select name="category">${S.categories.map(c=>`<option ${c.name===edit.category?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>${field('price','السعر',edit.price,'number')}${field('discount','الخصم %',edit.discount||0,'number')}${field('sizes','المقاسات (مثال M,L,XL)',edit.sizes)}${upload('image',edit.image)}<button class="btn">حفظ المنتج</button></form>
${PR.filter(p=>hit(p.name,p.category)).map(p=>`<div class="box line"><img src="${esc(p.image)}" alt=""><div><h3>${esc(p.name)}</h3><small>${esc(p.category)}: ${money(price(p))}</small></div><button data-edit="${esc(p.id)}">تعديل</button><button class="danger" data-delp="${esc(p.id)}">حذف</button></div>`).join('')}`,
customers:()=>{let list=CU;if(!list){const m={};for(const o of O)m[o.user_id]??={id:o.user_id,name:o.name,phone:o.phone,created_at:o.created_at};list=Object.values(m)}
return`<div class="box"><h2>${T('العملاء','Customers')} (${list.length})</h2>${CU?'':`<p><small>${T('ظاهر هنا اللي عملوا طلبات بس. لعرض كل المسجلين شغّل ملف customers.sql','Only customers with orders. Run customers.sql to list everyone')}</small></p>`}${table([T('الاسم','Name'),T('البريد','Email'),T('الهاتف','Phone'),T('الطلبات','Orders'),T('المشتريات','Spent')],list.filter(c=>hit(c.name,c.email,c.phone)).map(c=>{const a=live().filter(o=>o.user_id===c.id);return`<tr><td>${esc(c.name||'—')}</td><td>${esc(c.email||'—')}</td><td>${esc(c.phone||a[0]?.phone||'—')}</td><td>${a.length}</td><td>${money(sum(a))}</td></tr>`}))}</div>`},
reports:()=>{const m={};for(const o of live())for(const i of o.items){const r=m[i.name]??={q:0,t:0};r.q+=Number(i.qty);r.t+=i.qty*i.price}
return`<div class="box"><div class="row"><h2>${T('مبيعات المنتجات','Product sales')}</h2><button class="btn" id="csv">${T('تنزيل الطلبات CSV','Download orders CSV')}</button></div>${table([T('المنتج','Product'),T('الكمية','Qty'),T('الإيراد','Revenue')],Object.entries(m).sort((a,b)=>b[1].t-a[1].t).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.q}</td><td>${money(v.t)}</td></tr>`))}</div>`},
site:()=>`<form id="site"><div class="box cols"><h2>الهوية والنصوص</h2>${field('primary','اللون الأساسي',S.primary,'color')}${field('dark','اللون الغامق للمتجر',S.dark,'color')}${upload('logo',S.logo)}${[['top1','الشريط العلوي 1'],['top2','الشريط العلوي 2'],['tagline','السطر تحت عنوان البانر'],['whatsapp','رقم واتساب (بكود الدولة 20)'],['delivery','رسوم التوصيل'],['banner','بانر الخصومات'],['bestTitle','عنوان المنتجات'],['p1Title','عرض 1: العنوان'],['p1Sub','عرض 1: الوصف'],['p1Btn','عرض 1: الزرار'],['p2Title','عرض 2: العنوان'],['p2Sub','عرض 2: الوصف'],['p2Btn','عرض 2: الزرار'],['about','حول المتجر'],['footer','الشعار الإنجليزي']].map(([k,l])=>field(k,l,S[k])).join('')}${upload('p1Image',S.p1Image)}</div>
<div class="box"><h2>السلايدر</h2>${S.slides.map((c,i)=>item('slides',i,c)).join('')}<button type="button" data-new="slides">+ شريحة</button></div><div class="box"><h2>الأقسام</h2>${S.categories.map((c,i)=>item('categories',i,c)).join('')}<button type="button" data-new="categories">+ قسم</button></div><button class="btn">حفظ كل التعديلات</button></form>`};
const content=()=>$('main').innerHTML=views[tab]();
function render(){document.body.classList.toggle('light',light);document.documentElement.dir=T('rtl','ltr');document.documentElement.lang=lang;
const tabs=[['home','🏠',T('الرئيسية','Home')],['products','📦',T('المنتجات','Products')],['orders','🛒',T('الطلبات','Orders')],['customers','👥',T('العملاء','Customers')],['reports','📊',T('التقارير','Reports')],['site','⚙️',T('الإعدادات','Settings')]],n=O.filter(o=>o.status==='قيد التجهيز').length;
$('#app').innerHTML=`<div class="shell"><header class="top"><h1><b>لبسني</b>${T('لوحة التحكم','Admin')}</h1><input id="q" value="${esc(q)}" placeholder="${T('بحث سريع...','Quick search...')}" aria-label="search"><a href="index.html" target="_blank"><button class="gold">↗ ${T('زيارة المتجر','Visit store')}</button></a><button id="lang">🌐 ${T('English','العربية')}</button><button id="mode" aria-label="theme">${light?'🌙':'☀️'}</button><button class="btn" id="add">+ ${T('إضافة منتج','Add product')}</button><button data-tab="orders" aria-label="orders">🔔 ${n||''}</button><span class="who">👤 ${esc(U?.name||U?.email||'Admin')}</span></header>
<nav class="side">${tabs.map(([k,i,t])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${i} ${t}</button>`).join('')}<button id="logout">⎋ ${T('تسجيل الخروج','Sign out')}</button></nav><main></main></div>`;content()}
async function load(){[S,PR,O]=await Promise.all([DB.settings(),DB.products(),DB.orders()]);if(sb){const r=await sb.rpc('list_customers');CU=r.error?null:r.data}}
function csv(){const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return`"${v.replace(/"/g,'""')}"`},rows=[['order','date','name','phone','address','total','status'],...O.map(o=>[num(o),o.created_at,o.name,o.phone,o.address,o.total,o.status])],a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv'}));a.download='orders.csv';a.click()}
async function collect(){const f=$('#site');for(const el of f.querySelectorAll('[name]')){const set=el.closest('fieldset'),o=set?S[set.dataset.type][set.dataset.i]:S;if(el.type==='file'){if(el.files[0])o[el.name]=await readImg(el.files[0])}else o[el.name]=el.value}}
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;if(tab==='site'){tab='products';render();$('#q').focus()}else content()}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(b.id==='lang'){lang=T('en','ar');ls.set('alang',lang);render()}
else if(b.id==='mode'){light=!light;ls.set('alight',light);render()}
else if(b.id==='add'){tab='products';edit={};render()}
else if(b.id==='logout'){await DB.logout();location.href='index.html'}
else if(b.id==='csv')csv();
else if(d.tab){tab=d.tab;edit={};await load();render()}
else if(d.set){if(d.set==='ملغي'&&b.textContent==='إلغاء الطلب'){b.textContent='اضغط تاني للتأكيد';return}await DB.setStatus(d.id,d.set);await load();render();toast('تم تحديث الحالة')}
else if(d.edit){edit=PR.find(p=>p.id===d.edit);content();scrollTo(0,0)}
else if(d.delp){if(b.textContent==='حذف'){b.textContent='اضغط للتأكيد';return}await DB.delProduct(d.delp);PR=await DB.products();content()}
else if(d.new){await collect();S[d.new].push({title:'',button:'تسوق الآن',name:'قسم جديد',group:'الملابس',image:''});content()}
else if(d.remove){await collect();const[t,i]=d.remove.split(',');S[t].splice(+i,1);content()}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;
if(f.id==='alogin'){await DB.auth(f.elements.email.value,f.elements.password.value);return location.reload()}
if(f.id==='site'){await collect();await DB.saveSettings(S)}
else{const d=Object.fromEntries(new FormData(f)),file=f.elements.image.files[0],image=file?await readImg(file):edit.image;if(!d.name||!(d.price>0)||!image)return toast('الاسم والسعر والصورة مطلوبين');
await DB.saveProduct({...(edit.id&&{id:edit.id}),name:d.name,category:d.category,price:+d.price,discount:Math.min(90,Math.max(0,+d.discount)),sizes:d.sizes,image,best:!!edit.best});edit={};PR=await DB.products()}
toast('تم الحفظ');content()});
(async()=>{U=await DB.user();if(sb&&!(U&&await DB.isAdmin())){document.body.classList.toggle('light',light);$('#app').innerHTML='<form class="box narrow" id="alogin"><h2>دخول الأدمن</h2><input name="email" type="email" placeholder="البريد" required><input name="password" type="password" placeholder="كلمة المرور" required><button class="btn">دخول</button><a href="index.html">العودة للمتجر</a></form>';return}
await load();render();setInterval(async()=>{if((tab==='home'||tab==='orders')&&!q){await load();render()}},30000)})();
