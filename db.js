const C=window.CONFIG, sb=C.SUPABASE_URL?supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{auth:{flowType:'pkce'}}):null;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'EGP '+Number(n).toLocaleString('en');
const price=p=>Math.round(p.price*(1-(p.discount||0)/100));
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',2500)};
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{toast('مساحة المتصفح اتملت')}}};
const ok=r=>{if(r.error){toast(r.error.message);throw r.error}return r.data};
const DEF_SETTINGS={primary:'#fdc12d',dark:'#181615',logo:'logo.jpg',delivery:40,top1:'أفضل دعم متميز على مدار الساعة',top2:'دفع آمن وموثوق',tagline:'كل اللي نفسك تلبسه .. في مكان واحد',whatsapp:'',
 p1Title:'أحدث صيحات الموضة',p1Sub:'من أرقى الماركات',p1Btn:'اكتشف المزيد',p1Image:'rack.jpg',p2Title:'عروض حصرية',p2Sub:'لفترة محدودة فقط',p2Btn:'تسوق الآن',
 slides:[{title:'استعد لإطلالة أفضل مع لبسني',button:'تسوق الآن',image:'hero.jpg'}],
 categories:[{name:'الهوديز',group:'الملابس',image:'brown.jpg'},{name:'التيشيرتات',group:'الملابس',image:'tee.jpg'},{name:'الأحذية',group:'الأحذية',image:'shoe.jpg'},{name:'الإكسسوارات',group:'الإكسسوارات',image:'bag.jpg'}],
 banner:'خصومات تصل إلى 50%',bestTitle:'كل المنتجات',about:'لبسني: كل اللي نفسك تلبسه .. في مكان واحد',footer:'Dress Better, Live Brighter'};
const P=(id,name,category,pr,discount,img,sizes='')=>({id,name,category,price:pr,discount,image:`${img}.jpg`,sizes,best:true});
const DEF_PRODUCTS=[P('1','هودي كاجوال','الهوديز',600,20,'hoodie','M,L,XL'),P('2','تيشيرت قطن','التيشيرتات',300,15,'tshirt','M,L,XL'),P('3','حذاء رياضي','الأحذية',1000,25,'shoe','41,42,43,44')];
const DB={
 async settings(){const v=sb?ok(await sb.from('settings').select('data').eq('id',1).maybeSingle())?.data:ls.get('settings');const s={...DEF_SETTINGS,...v};if(s.bestTitle.includes('مبيع'))s.bestTitle=DEF_SETTINGS.bestTitle;const NEW={'hero.jpg':'hero2.jpg','brown.jpg':'c1.jpg','tee.jpg':'c2.jpg','shoe.jpg':'c3.jpg','bag.jpg':'c4.jpg'};for(const x of[...s.slides,...s.categories])x.image=NEW[x.image]||x.image;return s},
 async saveSettings(data){sb?ok(await sb.from('settings').upsert({id:1,data})):ls.set('settings',data)},
 async products(){return sb?ok(await sb.from('products').select('*').order('created_at',{ascending:false})):ls.get('products',DEF_PRODUCTS)},
 async saveProduct(p){p.id=p.id||crypto.randomUUID();if(sb)return ok(await sb.from('products').upsert(p));const a=await this.products(),i=a.findIndex(x=>x.id===p.id);i<0?a.unshift(p):a[i]=p;ls.set('products',a)},
 async delProduct(id){sb?ok(await sb.from('products').delete().eq('id',id)):ls.set('products',(await this.products()).filter(p=>p.id!==id))},
 async user(){if(!sb)return ls.get('user');const u=(await sb.auth.getUser()).data.user;return u&&{id:u.id,email:u.email,...u.user_metadata}},
 async auth(email,password,signup){if(!sb){ls.set('user',{id:email,email});return}ok(await sb.auth[signup?'signUp':'signInWithPassword']({email,password}))},
 async logout(){sb?await sb.auth.signOut():ls.set('user',null)},
 async updateUser(d){sb?ok(await sb.auth.updateUser({data:d})):ls.set('user',{...ls.get('user'),...d})},
 async isAdmin(){return !sb||!!ok(await sb.rpc('is_admin'))},
 async orders(mine){if(!sb){const a=ls.get('orders',[]);return mine?a.filter(o=>o.user_id===ls.get('user')?.id):a}let q=sb.from('orders').select('*').order('created_at',{ascending:false});if(mine)q=q.eq('user_id',(await this.user()).id);return ok(await q)},
 async addOrder(o){if(sb)return ok(await sb.from('orders').insert(o));ls.set('products',(await this.products()).map(p=>{const n=o.items.filter(i=>i.id===p.id).reduce((t,i)=>t+i.qty,0);if(p.stock!=null&&n>p.stock){toast('الكمية غير متوفرة');throw Error('stock')}return p.stock==null?p:{...p,stock:p.stock-n}}));ls.set('orders',[{...o,id:crypto.randomUUID(),status:'قيد التجهيز',created_at:new Date().toISOString()},...ls.get('orders',[])])},
 async setStatus(id,status){sb?ok(await sb.from('orders').update({status}).eq('id',id)):ls.set('orders',ls.get('orders',[]).map(o=>o.id===id?{...o,status}:o))}
};
const ST={'قيد التجهيز':['wait','⏳'],'تم الشحن':['ship','🚚'],'تم التوصيل':['done','✅'],'ملغي':['off','✖']};
const badge=s=>`<span class="status ${ST[s]?.[0]||''}">${ST[s]?.[1]||''} ${esc(s)}</span>`;
const theme=s=>{document.documentElement.style.setProperty('--y',s.primary);document.documentElement.style.setProperty('--k',s.dark)};
