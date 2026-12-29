const EN={"الرئيسية": "Home", "الملابس": "Clothing", "الأحذية": "Shoes", "الإكسسوارات": "Accessories", "العروض": "Offers", "الهودي": "Hoodies", "الهوديز": "Hoodies", "التيشيرتات": "T-shirts", "السلة": "Cart", "المفضلة": "Wishlist", "حسابي": "Account", "ابحث عن منتج": "Search products", "بحث": "Search", "أفضل دعم متميز على مدار الساعة": "24/7 premium support", "دفع آمن وموثوق": "Secure payment", "استعد لإطلالة أفضل مع لبسني": "Get ready for a better look with Labesni", "كل اللي نفسك تلبسه .. في مكان واحد": "Everything you want to wear, in one place", "تسوق الآن": "Shop now", "خصومات تصل إلى": "Discounts up to", "استغل العرض": "Grab the offer", "أحدث صيحات الموضة": "Latest fashion trends", "من أرقى الماركات": "From top brands", "اكتشف المزيد": "Discover more", "عروض حصرية": "Exclusive offers", "لفترة محدودة فقط": "Limited time only", "كل المنتجات": "All products", "عرض الكل": "View all", "المقاس": "Size", "هودي كاجوال": "Casual hoodie", "تيشيرت قطن": "Cotton T-shirt", "حذاء رياضي": "Sneakers", "مرحباً بعودتك!": "Welcome back!", "حساب جديد": "New account", "البريد الإلكتروني": "Email", "كلمة المرور": "Password", "تذكرني": "Remember me", "نسيت كلمة المرور؟": "Forgot password?", "تسجيل الدخول": "Sign in", "إنشاء الحساب": "Create account", "المتابعة باستخدام Google": "Continue with Google", "ليس لديك حساب؟": "No account?", "سجل الآن": "Sign up", "عندك حساب؟ سجل دخول": "Have an account? Sign in", "دخول الأدمن": "Admin login", "لا تقلق، سنساعدك في استعادة كلمة المرور": "Don't worry, we'll help you recover your password", "إعادة تعيين كلمة المرور": "Reset password", "كلمة المرور الجديدة": "New password", "إرسال الرابط": "Send link", "العودة إلى تسجيل الدخول": "Back to sign in", "حفظ": "Save", "سلة التسوق": "Shopping cart", "متابعة التسوق": "Continue shopping", "السلة فاضية": "Your cart is empty", "ابدأ التسوق": "Start shopping", "المجموع الفرعي": "Subtotal", "رسوم التوصيل": "Delivery", "المجموع الكلي": "Total", "الاسم": "Name", "رقم الهاتف": "Phone", "العنوان": "Address", "الدفع عند الاستلام": "Cash on delivery", "إتمام الشراء": "Checkout", "الملف الشخصي": "Profile", "الأمان والخصوصية": "Security", "الإشعارات": "Notifications", "العناوين": "Addresses", "طرق الدفع": "Payment", "طلباتي": "My orders", "حول التطبيق": "About", "تسجيل الخروج": "Sign out", "حفظ التغييرات": "Save changes", "تفاصيل الطلب": "Order details", "قيد التجهيز": "Preparing", "تم الشحن": "Shipped", "تم التوصيل": "Delivered", "ملغي": "Cancelled", "اتضاف للسلة": "Added to cart", "تم الحفظ": "Saved", "طلبك وصلنا": "Order received", "أضف للسلة": "Add to cart", "المواصفات": "Details", "سجل دخول الأول": "Please sign in first", "مفيش منتجات هنا لسه.": "No products yet.", "نتائج البحث": "Search results"};
let lang=ls.get('lang','ar'),dark=ls.get('dark',null);
const tr=t=>{if(lang!=='en')return t;const c=t.replace(/^[^\p{L}]+|[^\p{L}!?؟.]+$/gu,''),v=EN[c]||EN[c.replace(/\.+$/,'')];return v?t.replace(c,()=>v):t};
function localize(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){let v=tr(n.nodeValue);if(lang==='en')v=v.replace(/←/g,'→');if(v!==n.nodeValue)n.nodeValue=v}el.querySelectorAll('[placeholder]').forEach(i=>i.placeholder=tr(i.placeholder))}
function look(){const h=document.documentElement;h.lang=lang;h.dir=lang==='en'?'ltr':'rtl';document.body.classList.toggle('dark',dark)}
new MutationObserver(()=>localize($('#toast'))).observe($('#toast'),{childList:true});
let S,PR,U,slide=0;
let cart=ls.get('cart',[]),wish=ls.get('wish',[]);
const go=h=>location.hash===h?render():location.hash=h;
// أرقام عربي أو إنجليزي، ولو الرقم مصري من غير كود الدولة بنضيف 20
const waNumber=v=>String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'').replace(/^00/,'').replace(/^0(?=1\d{9}$)/,'20');
const count=()=>cart.reduce((n,i)=>n+i.qty,0);
function nav(r){document.body.className='store';$('#nav').innerHTML=`<div class="top"><button id="lang">🌐 ${lang==='en'?'العربية':'English'}</button><button id="mode" aria-label="الوضع الغامق أو الفاتح">${dark?'☀️':'🌙'}</button><span>🎧 ${esc(S.top1)}</span><span>🛡️ ${esc(S.top2)}</span></div><div class="bar"><a href="#home" class="logo"><img src="${esc(S.logo)}" alt="لبسني"></a><nav>${[['home','الرئيسية'],['cat/الملابس','الملابس'],['cat/الأحذية','الأحذية'],['cat/الإكسسوارات','الإكسسوارات'],['offers','العروض']].map(([h,t])=>`<a href="#${h}" class="${r===h?'on':''}">${t}</a>`).join('')}</nav>
<input id="q" placeholder="🔍 ابحث عن منتج..." aria-label="بحث"><div class="icons"><a href="#cart">🛒 السلة<sup>${count()}</sup></a><a href="#wish">♡ المفضلة</a><a href="#${U?'settings':'login'}">👤 حسابي</a></div></div>`;
$('#q').onchange=e=>go('#search/'+e.target.value)}
const card=p=>`<article class="card" data-item>${p.discount?`<span class="tag">-${+p.discount}%</span>`:''}<button class="heart" data-wish="${esc(p.id)}" aria-label="مفضلة">${wish.includes(p.id)?'♥':'♡'}</button><a href="#product/${esc(p.id)}"><img src="${esc(p.image)}" alt=""><h3>${esc(p.name)}</h3></a>${p.sizes?`<select aria-label="المقاس">${p.sizes.split(',').map(s=>`<option>${esc(s.trim())}</option>`).join('')}</select>`:''}<div class="row"><span><b>${money(price(p))}</b> ${p.discount?`<s>${money(p.price)}</s>`:''}</span>${p.stock===0?'<span class="tag static">نفد</span>':`<button class="btn" data-add="${esc(p.id)}" aria-label="أضف للسلة">🛒</button>`}</div></article>`;
const grid=(t,a)=>`<div class="row"><h2>${t}</h2><a href="#all">عرض الكل ←</a></div><div class="grid">${a.map(card).join('')||'<p>مفيش منتجات هنا لسه.</p>'}</div>`;
const pics=p=>[p.image,...(p.images||[])].filter(Boolean);
function productView(id){const p=PR.find(p=>p.id===id);if(!p)return'<div class="box"><p>المنتج مش موجود.</p><a class="btn" href="#all">كل المنتجات</a></div>';
const a=pics(p);
return`<div class="product box" data-item><div class="gallery"><button class="main-pic" data-zoom="${esc(p.id)}" aria-label="تكبير الصورة"><img src="${esc(a[0])}" alt="${esc(p.name)}" data-k="0"><span>🔍</span></button>${a.length>1?`<div class="thumbs">${a.map((u,i)=>`<button class="${i?'':'on'}" data-thumb="${i}" data-src="${esc(u)}" aria-label="صورة ${i+1}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>`:''}</div>
<div class="info"><h1>${esc(p.name)}</h1><a href="#cat/${esc(p.category)}">${esc(p.category)}</a><p class="price"><b>${money(price(p))}</b> ${p.discount?`<s>${money(p.price)}</s> <span class="tag static">-${+p.discount}%</span>`:''}</p>
${p.sizes?`<label>المقاس<select>${p.sizes.split(',').map(s=>`<option>${esc(s.trim())}</option>`).join('')}</select></label>`:''}
<div class="actions">${p.stock===0?'<span class="tag static">نفد</span>':`<button class="btn" data-add="${esc(p.id)}">🛒 أضف للسلة</button>`}<button data-wish="${esc(p.id)}" aria-label="مفضلة">${wish.includes(p.id)?'♥':'♡'}</button></div>
${p.description?`<h3>المواصفات</h3><p class="desc">${esc(p.description)}</p>`:''}</div></div>`}
function zoom(list,k){const d=document.createElement('dialog');d.className='lightbox';
d.innerHTML=`<button data-close aria-label="إغلاق">✕</button>${list.length>1?'<button data-step="1" aria-label="التالي">‹</button><button data-step="-1" aria-label="السابق">›</button>':''}<div class="stage"><img src="${esc(list[k])}" alt=""></div>`;
const stage=d.querySelector('.stage'),img=stage.querySelector('img');
const show=n=>{k=(n+list.length)%list.length;img.src=list[k];stage.classList.remove('zoomed')};
d.onclick=e=>{const b=e.target.closest('button');if(b){if('close'in b.dataset)d.close();else show(k+ +b.dataset.step)}
else if(e.target===img){const r=img.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
if(stage.classList.toggle('zoomed'))stage.scrollTo(x*stage.scrollWidth-stage.clientWidth/2,y*stage.scrollHeight-stage.clientHeight/2)}
else d.close()};
d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
function home(){const n=slide%S.slides.length,s=S.slides[n]||{};
const promo=(cls,t,sub,btn,h,img)=>`<a class="promo ${cls}" href="#${h}">${img?`<img src="${esc(img)}" alt="">`:'<span class="big">🏷️</span>'}<div><h2>${esc(t)}</h2><p>${esc(sub)}</p><span class="pill">${esc(btn)} ←</span></div></a>`;
return`<section class="hero"><div><h1>${esc(tr(s.title||'')).replace('أفضل','<em>أفضل</em>').replace('لبسني','<em>لبسني</em>')}</h1><p>${esc(S.tagline)}</p><a class="btn" href="#all">${esc(s.button)} ←</a></div><img src="${esc(s.image)}" alt="">${S.slides.length>1?`<button class="prev" data-slide="-1">‹</button><button class="next" data-slide="1">›</button><span class="dots">${S.slides.map((_,i)=>i===n?'●':'○').join(' ')}</span>`:''}</section>
<div class="cats">${S.categories.map(c=>{const t=c.name==='التيشيرتات'?'الملابس':c.name;return`<a href="#cat/${esc(t)}"><img src="${esc(c.image)}" alt=""><b>${esc(t)}</b><i>›</i></a>`}).join('')}<a class="sale" href="#offers"><div>${esc(S.banner)}<span class="pill">استغل العرض ←</span></div><img src="gift.jpg" alt=""></a></div>
<div class="promos">${promo('dk',S.p1Title,S.p1Sub,S.p1Btn,'all',S.p1Image)}${promo('yl',S.p2Title,S.p2Sub,S.p2Btn,'offers')}</div>${grid('🔥 '+esc(S.bestTitle),PR)}<button id="chat" aria-label="تواصل معنا">💬</button>`}
const input=(n,ph,t='text',v='')=>`<input name="${n}" type="${t}" placeholder="${ph}" aria-label="${ph}" value="${esc(v)}" required>`;
const authBox=(side,body)=>`<div class="auth"><aside><a class="admin-link" href="admin.html" title="دخول الأدمن" aria-label="دخول الأدمن">⚙️</a><img src="${esc(S.logo)}" alt=""><p>${side}</p><i>${esc(S.footer)}</i></aside><section>${body}</section></div>`;
const login=up=>authBox('كل اللي نفسك تلبسه .. في مكان واحد',`<h2>${up?'حساب جديد':'مرحباً بعودتك!'}</h2><form id="${up?'signup':'login'}">${input('email','البريد الإلكتروني','email')}${input('password','كلمة المرور','password')}${up?'':'<div class="row"><label><input type="checkbox" name="rem" checked> تذكرني</label><a href="#reset">نسيت كلمة المرور؟</a></div>'}<button class="btn">${up?'إنشاء الحساب':'تسجيل الدخول'}</button></form><button class="btn ghost" id="google">المتابعة باستخدام Google</button><p>${up?'<a href="#login">عندك حساب؟ سجل دخول</a>':'ليس لديك حساب؟ <a href="#signup">سجل الآن</a>'}</p>`);
const reset=n=>authBox('🔒<br>لا تقلق، سنساعدك في استعادة كلمة المرور',`<h2>إعادة تعيين كلمة المرور</h2><form id="${n?'newpass':'reset'}">${n?input('password','كلمة المرور الجديدة','password'):input('email','البريد الإلكتروني','email')}<button class="btn">${n?'حفظ':'إرسال الرابط'}</button></form><a href="#login">العودة إلى تسجيل الدخول</a>`);
function cartView(){const lines=cart.map((i,n)=>({...i,n,p:PR.find(p=>p.id===i.id)})).filter(i=>i.p),sub=lines.reduce((t,i)=>t+price(i.p)*i.qty,0);
if(!lines.length)return'<div class="box"><h2>السلة فاضية</h2><a class="btn" href="#all">ابدأ التسوق</a></div>';
return`<div class="row"><h2>🛒 سلة التسوق</h2><a href="#all">متابعة التسوق ←</a></div><div class="two"><div>${lines.map(i=>`<div class="box line"><img src="${esc(i.p.image)}" alt=""><div><h3>${esc(i.p.name)} ${esc(i.size)}</h3><b>${money(price(i.p))}</b></div><span><button data-qty="${i.n},1">+</button> ${i.qty} <button data-qty="${i.n},-1">−</button></span><button data-del="${i.n}" aria-label="حذف">🗑</button></div>`).join('')}</div>
<form class="box" id="checkout"><p class="row">المجموع الفرعي<span>${money(sub)}</span></p><p class="row">رسوم التوصيل<span>${money(S.delivery)}</span></p><h3 class="row">المجموع الكلي<span>${money(sub+ +S.delivery)}</span></h3>${input('name','الاسم','text',U?.name)}${input('phone','رقم الهاتف','tel',U?.phone)}${input('address','العنوان','text',U?.address)}<p>الدفع عند الاستلام</p><button class="btn">إتمام الشراء ←</button></form></div>`}
const side=r=>`<aside class="menu">${[['settings','الملف الشخصي'],['security','الأمان والخصوصية'],['notifications','الإشعارات'],['address','العناوين'],['payment','طرق الدفع'],['orders','طلباتي'],['about','حول التطبيق']].map(([h,t])=>`<a class="${r===h?'on':''}" href="#${h}">${t}</a>`).join('')}<button id="logout">تسجيل الخروج</button></aside>`;
const save='<button class="btn">حفظ التغييرات</button>';
async function account(r){let b;
if(r==='orders'){b='<h2>طلباتي</h2>'+((await DB.orders(true)).map(o=>`<div class="box"><div class="row"><span>${new Date(o.created_at).toLocaleDateString('ar-EG')}</span>${badge(o.status)}<b>${money(o.total)}</b></div><details><summary>تفاصيل الطلب</summary>${o.items.map(i=>`<p>${esc(i.name)} ${esc(i.size)} × ${+i.qty}</p>`).join('')}<p>${esc(o.address)}</p></details></div>`).join('')||'<p>لسه معملتش طلبات.</p>')}
else if(r==='security')b=`<h2>الأمان والخصوصية</h2><form id="newpass">${input('password','كلمة المرور الجديدة','password')}${save}</form>`;
else if(r==='notifications')b=`<h2>الإشعارات</h2><form id="profile"><label><input type="checkbox" name="notify" ${U.notify?'checked':''}> أرسلوا لي العروض بالبريد</label>${save}</form>`;
else if(r==='address')b=`<h2>العناوين</h2><form id="profile">${input('address','العنوان','text',U.address)}${save}</form>`;
else if(r==='payment')b='<h2>طرق الدفع</h2><p>المتاح حالياً: الدفع عند الاستلام.</p>';
else if(r==='about')b=`<h2>حول التطبيق</h2><p>${esc(S.about)}</p><p>${[S.phone,S.email,S.storeAddress].filter(Boolean).map(esc).join('<br>')}</p>`;
else b=`<h2>الملف الشخصي</h2><p>${esc(U.email)}</p><form id="profile">${input('name','الاسم','text',U.name)}${input('phone','رقم الهاتف','tel',U.phone)}${save}</form>`;
return`<div class="account">${side(r)}<section class="box">${b}</section></div>`}
async function render(){const h=decodeURIComponent(location.hash.slice(1))||'home',[r,a='']=h.split('/');nav(h);let v;
if(['settings','security','notifications','address','payment','orders','about'].includes(r))v=U?await account(r):login();
else if(r==='login'||r==='signup')v=login(r==='signup');
else if(r==='reset'||r==='newpass')v=reset(r==='newpass');
else if(r==='product')v=productView(a);
else if(r==='cart')v=cartView();
else if(r==='cat')v=grid(esc(a),PR.filter(p=>p.category===a||S.categories.some(c=>c.group===a&&c.name===p.category)));
else if(r==='offers')v=grid('العروض',PR.filter(p=>p.discount>0));
else if(r==='wish')v=grid('المفضلة',PR.filter(p=>wish.includes(p.id)));
else if(r==='search')v=grid('نتائج البحث',PR.filter(p=>p.name.includes(a)));
else if(r==='all')v=grid('كل المنتجات',PR);
else v=home();
$('#app').innerHTML=v;look();localize($('#app'));localize($('#nav'))}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.thumb){const m=$('.main-pic img');m.src=d.src;m.dataset.k=d.thumb;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));return}
if(d.zoom)return zoom(pics(PR.find(p=>p.id===d.zoom)),+b.querySelector('img').dataset.k);
if(d.add){const size=b.closest('[data-item]').querySelector('select')?.value||'',x=cart.find(i=>i.id===d.add&&i.size===size);x?x.qty++:cart.push({id:d.add,size,qty:1});toast('اتضاف للسلة');if(b.closest('.product')){ls.set('cart',cart);nav(decodeURIComponent(location.hash.slice(1)));localize($('#nav'));return}}
else if(d.wish)wish=wish.includes(d.wish)?wish.filter(i=>i!==d.wish):[...wish,d.wish];
else if(d.qty){const[n,q]=d.qty.split(',').map(Number);cart[n].qty=Math.max(1,cart[n].qty+q)}
else if(d.del)cart.splice(+d.del,1);
else if(d.slide)slide=(slide+ +d.slide+S.slides.length)%S.slides.length;
else if(b.id==='logout'){await DB.logout();U=null;return go('#home')}
else if(b.id==='lang'){lang=lang==='en'?'ar':'en';ls.set('lang',lang)}
else if(b.id==='mode'){dark=!dark;ls.set('dark',dark)}
else if(b.id==='chat'){const n=waNumber(S.whatsapp||S.phone);return n?window.open('https://wa.me/'+n):toast('رقم الواتساب لسه ما اتضافش')}
else if(b.id==='google')return sb?sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}):toast('محتاج ربط Supabase');
else return;
ls.set('cart',cart);ls.set('wish',wish);render()});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
if(f.id==='login'||f.id==='signup'){await DB.auth(d.email,d.password,f.id==='signup');if(f.id==='login')ls.set('forget',!d.rem);sessionStorage.setItem('alive',1);U=await DB.user();if(!U)return toast('فعّل حسابك من رسالة البريد');go('#home')}
else if(f.id==='reset'){if(!sb)return toast('محتاج ربط Supabase');ok(await sb.auth.resetPasswordForEmail(d.email,{redirectTo:location.origin+location.pathname+'?recover=1'}));toast('بعتنالك الرابط')}
else if(f.id==='newpass'){if(sb)ok(await sb.auth.updateUser({password:d.password}));toast('تم تغيير كلمة المرور');go('#home')}
else if(f.id==='profile'){if(f.elements.notify)d.notify=!!d.notify;await DB.updateUser(d);U=await DB.user();toast('تم الحفظ')}
else if(f.id==='checkout'){if(!U){toast('سجل دخول الأول');return go('#login')}
const items=cart.map(i=>{const p=PR.find(p=>p.id===i.id);return p&&{...i,name:p.name,price:price(p)}}).filter(Boolean);
await DB.addOrder({user_id:U.id,...d,items,total:items.reduce((t,i)=>t+i.price*i.qty,+S.delivery)});PR=await DB.products();cart=[];ls.set('cart',cart);toast('طلبك وصلنا');go('#orders')}});
(async()=>{if(ls.get('forget')&&!sessionStorage.getItem('alive'))await DB.logout();[S,PR,U]=await Promise.all([DB.settings(),DB.products(),DB.user()]);theme(S);dark??=!!S.darkDefault;
if(location.search.includes('recover')){history.replaceState(null,'',location.pathname+'#newpass')}addEventListener('hashchange',()=>{scrollTo(0,0);render()});render()})();
