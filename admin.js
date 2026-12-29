let S,PR,tab='products',edit={};
const field=(n,l,v='',t='text')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}"></label>`;
const upload=(n,v)=>`<label>صورة ${v?`<img class="thumb" src="${esc(v)}" alt="">`:''}<input type="file" accept="image/*" name="${n}"></label>`;
const readImg=file=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1000/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/webp',.82));URL.revokeObjectURL(i.src)};i.onerror=rej;i.src=URL.createObjectURL(file)});
const item=(type,i,c)=>`<fieldset data-type="${type}" data-i="${i}">${type==='slides'?field('title','العنوان',c.title)+field('button','نص الزرار',c.button):field('name','اسم القسم',c.name)+`<label>يظهر تحت<select name="group">${['الملابس','الأحذية','الإكسسوارات'].map(g=>`<option ${g===c.group?'selected':''}>${g}</option>`).join('')}</select></label>`}${upload('image',c.image)}<button type="button" data-remove="${type},${i}">حذف</button></fieldset>`;
const actions=o=>{const btn=(s,t,c='')=>`<button class="${c}" data-set="${s}" data-id="${esc(o.id)}">${t}</button>`;
return o.status==='ملغي'?`<div class="row">${btn('قيد التجهيز','↩ إعادة تفعيل الطلب')}</div>`:`<div class="row"><div class="steps">${['قيد التجهيز','تم الشحن','تم التوصيل'].map(s=>btn(s,ST[s][1]+' '+s,s===o.status?'on':'')).join('')}</div>${btn('ملغي','إلغاء الطلب','danger')}</div>`};
async function render(){$('#nav').innerHTML=`<b>لوحة التحكم</b><nav>${[['products','المنتجات'],['orders','الطلبات'],['site','تعديل الموقع']].map(([k,t])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${t}</button>`).join('')}</nav><a href="index.html">عرض المتجر</a>`;
let v;
if(tab==='products')v=`<form class="box cols" id="product"><h2>${edit.id?'تعديل منتج':'إضافة منتج'}</h2>${field('name','الاسم',edit.name)}<label>القسم<select name="category">${S.categories.map(c=>`<option ${c.name===edit.category?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>${field('price','السعر',edit.price,'number')}${field('discount','الخصم %',edit.discount||0,'number')}${field('sizes','المقاسات (مثال M,L,XL)',edit.sizes)}${upload('image',edit.image)}<button class="btn">حفظ المنتج</button></form>
${PR.map(p=>`<div class="box line"><img src="${esc(p.image)}" alt=""><div><h3>${esc(p.name)}</h3>${esc(p.category)}: ${money(price(p))}</div><button data-edit="${esc(p.id)}">تعديل</button><button data-delp="${esc(p.id)}">حذف</button></div>`).join('')}`;
else if(tab==='orders')v=(await DB.orders()).map(o=>`<div class="box"><div class="row"><b>${esc(o.name)}، ${esc(o.phone)}</b><b>${money(o.total)}</b>${badge(o.status)}</div><p>${esc(o.address)}</p><p>${o.items.map(i=>`${esc(i.name)} ${esc(i.size)} × ${+i.qty}`).join('، ')}</p>${actions(o)}</div>`).join('')||'<p>مفيش طلبات لسه.</p>';
else v=`<form id="site"><div class="box cols"><h2>الهوية والنصوص</h2>${field('primary','اللون الأساسي',S.primary,'color')}${field('dark','اللون الغامق',S.dark,'color')}${upload('logo',S.logo)}${field('top1','الشريط العلوي 1',S.top1)}${field('top2','الشريط العلوي 2',S.top2)}${field('tagline','السطر تحت عنوان البانر',S.tagline)}${field('whatsapp','رقم واتساب (بكود الدولة 20)',S.whatsapp)}${field('p1Title','عرض 1: العنوان',S.p1Title)}${field('p1Sub','عرض 1: الوصف',S.p1Sub)}${field('p1Btn','عرض 1: الزرار',S.p1Btn)}${field('p2Title','عرض 2: العنوان',S.p2Title)}${field('p2Sub','عرض 2: الوصف',S.p2Sub)}${field('p2Btn','عرض 2: الزرار',S.p2Btn)}${upload('p1Image',S.p1Image)}${field('delivery','رسوم التوصيل',S.delivery,'number')}${field('banner','بانر الخصومات',S.banner)}${field('bestTitle','عنوان المنتجات',S.bestTitle)}${field('about','حول المتجر',S.about)}${field('footer','الشعار الإنجليزي',S.footer)}</div>
<div class="box"><h2>السلايدر</h2>${S.slides.map((c,i)=>item('slides',i,c)).join('')}<button type="button" data-new="slides">+ شريحة</button></div><div class="box"><h2>الأقسام</h2>${S.categories.map((c,i)=>item('categories',i,c)).join('')}<button type="button" data-new="categories">+ قسم</button></div><button class="btn">حفظ كل التعديلات</button></form>`;
$('#app').innerHTML=v}
async function collect(){const f=$('#site');for(const el of f.querySelectorAll('[name]')){const set=el.closest('fieldset'),o=set?S[set.dataset.type][set.dataset.i]:S;if(el.type==='file'){if(el.files[0])o[el.name]=await readImg(el.files[0])}else o[el.name]=el.value}}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.set){if(d.set==='ملغي'&&b.textContent==='إلغاء الطلب'){b.textContent='اضغط تاني للتأكيد';return}await DB.setStatus(d.id,d.set);toast('تم تحديث الحالة')}
else if(d.tab){tab=d.tab;edit={};S=await DB.settings()}
else if(d.edit){edit=PR.find(p=>p.id===d.edit);scrollTo(0,0)}
else if(d.delp){if(b.textContent==='حذف'){b.textContent='اضغط للتأكيد';return}await DB.delProduct(d.delp);PR=await DB.products()}
else if(d.new){await collect();S[d.new].push({title:'',button:'تسوق الآن',name:'قسم جديد',group:'الملابس',image:''})}
else if(d.remove){await collect();const[t,i]=d.remove.split(',');S[t].splice(+i,1)}
else return;render()});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;
if(f.id==='alogin'){await DB.auth(f.email.value,f.password.value);return location.reload()}
if(f.id==='site'){await collect();await DB.saveSettings(S);theme(S)}
else{const d=Object.fromEntries(new FormData(f)),file=f.elements.image.files[0],image=file?await readImg(file):edit.image;if(!d.name||!(d.price>0)||!image)return toast('الاسم والسعر والصورة مطلوبين');
await DB.saveProduct({...(edit.id&&{id:edit.id}),name:d.name,category:d.category,price:+d.price,discount:Math.min(90,Math.max(0,+d.discount)),sizes:d.sizes,image,best:!!d.best});edit={};PR=await DB.products()}
toast('تم الحفظ');render()});
(async()=>{if(!await DB.isAdmin()){$('#app').innerHTML='<form class="box narrow" id="alogin"><h2>دخول الأدمن</h2><input name="email" type="email" placeholder="البريد" required><input name="password" type="password" placeholder="كلمة المرور" required><button class="btn">دخول</button></form>';return}
[S,PR]=await Promise.all([DB.settings(),DB.products()]);theme(S);render()})();
