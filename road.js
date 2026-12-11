/* "В дорозі": weather, phrases, currency, contacts. Shared by index, apple and material pages.
   Each page styles it through --r-* variables. Works offline with the last saved data. */
{
const root=document.getElementById('road');
if(root){
const st={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`#road .r-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}
#road .r-card{background:var(--r-card);color:var(--r-ink);border:var(--r-border,0);border-radius:var(--r-radius,24px);padding:20px;box-shadow:var(--r-sh,none)}
#road .r-card h3{margin:0 0 12px;font-size:20px}
#road .r-wide{grid-column:1/-1}
#road .r-meta{font-size:13px;color:var(--r-mute);margin-top:10px}
#road .r-wx{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px}
#road .r-day{background:var(--r-soft);border-radius:18px;padding:14px;display:grid;grid-template-columns:44px minmax(0,1fr);gap:4px 12px;align-items:center}
#road .r-day svg{grid-row:span 3;width:44px;height:44px}
#road .r-day b{font-size:16px}
#road .r-day span{font-size:13px;color:var(--r-mute)}
#road .r-day .r-t{font-size:20px;font-weight:800;color:var(--r-ink);white-space:nowrap}
#road .r-day.now{outline:2px solid var(--r-accent)}
#road .r-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
#road .r-tabs button{min-height:44px;padding:0 16px;border-radius:999px;border:2px solid var(--r-line);background:transparent;color:var(--r-ink);font:inherit;font-weight:700;cursor:pointer;margin:0}
#road .r-tabs button[aria-selected=true]{background:var(--r-accent);border-color:var(--r-accent);color:var(--r-on-accent,#fff)}
#road table{width:100%;border-collapse:collapse;font-size:15px}
#road td{padding:9px 6px;border-bottom:1px solid var(--r-line);vertical-align:top}
#road tr:last-child td{border-bottom:0}
#road td:first-child{color:var(--r-mute);width:32%}
#road td b{display:block}
#road td i{font-style:normal;color:var(--r-accent);font-weight:700}
#road .r-rates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:14px}
#road .r-rate{background:var(--r-soft);border-radius:16px;padding:12px 4px;text-align:center}
#road .r-rate b{display:block;font-size:clamp(15px,4.4vw,20px);white-space:nowrap}
#road .r-rate span{font-size:13px;color:var(--r-mute)}
#road .r-conv{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#road input,#road select{font:inherit;font-size:16px;min-height:44px;padding:0 12px;border-radius:12px;border:2px solid var(--r-line);background:var(--r-soft);color:var(--r-ink)}
#road input[type=number]{width:8em}
#road .r-out{font-size:22px;font-weight:800;white-space:nowrap}
#road .r-sos{display:flex;align-items:center;gap:14px;background:#e5243b;color:#fff;border-radius:18px;padding:14px 16px;margin-bottom:12px;text-decoration:none}
#road .r-sos b{flex:none;font-size:34px;line-height:1}
#road .r-sos span{font-size:14px;line-height:1.35}
#road .r-field{display:grid;gap:4px;margin-bottom:10px;font-size:14px;color:var(--r-mute)}
#road .r-field input{width:100%}
#road .r-hotel{padding:8px 0;border-bottom:1px solid var(--r-line);font-size:15px}
#road .r-hotel:last-child{border-bottom:0}
#road .r-hotel a{font-weight:700;color:var(--r-accent)}
#road .r-off{display:none;background:var(--r-soft);border-radius:14px;padding:10px 14px;margin-bottom:14px;font-weight:700;font-size:15px}
#road.offline .r-off{display:block}`;
const sty=document.createElement('style');sty.textContent=css;document.head.appendChild(sty);

/* weather */
const places=[
 {n:'Будапешт',d:'2026-12-11',lat:47.4979,lon:19.0402},
 {n:'Братислава',d:'2026-12-11',lat:48.1486,lon:17.1077,note:'ночівля'},
 {n:'Відень',d:'2026-12-12',lat:48.2082,lon:16.3738},
 {n:'Прага',d:'2026-12-13',lat:50.0755,lon:14.4378},
 {n:'Львів',d:'2026-12-14',lat:49.8397,lon:24.0297}
];
const wIcon=c=>{const sun='<circle cx="22" cy="22" r="9" fill="#ffc93c"/>',cloud='<path d="M12 34h22a7 7 0 0 0 0-14 10 10 0 0 0-19-2A8 8 0 0 0 12 34Z" fill="#cfd8e8" stroke="#9aa8c2" stroke-width="1.5"/>';
 if(c===0)return sun;if(c<=2)return '<circle cx="16" cy="16" r="8" fill="#ffc93c"/>'+cloud;if(c<=3)return cloud;if(c<=48)return cloud+'<path d="M8 40h28M12 44h20" stroke="#9aa8c2" stroke-width="2.5" stroke-linecap="round"/>';
 if(c>=71&&c<=77||c===85||c===86)return cloud+'<g fill="#7fb8ff"><circle cx="16" cy="40" r="2.5"/><circle cx="24" cy="43" r="2.5"/><circle cx="32" cy="40" r="2.5"/></g>';
 return cloud+'<path d="M16 37l-2 6M24 37l-2 6M32 37l-2 6" stroke="#3d8bff" stroke-width="2.5" stroke-linecap="round"/>'};
const wText=c=>c===0?'ясно':c<=2?'мінлива хмарність':c<=3?'хмарно':c<=48?'туман':c<=57?'мряка':c<=67?'дощ':c<=77?'сніг':c<=82?'зливи':c<=86?'снігопад':'гроза';
const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const drawWx=data=>{const box=root.querySelector('#rWx');
 if(!data){box.innerHTML='<p class="r-meta">Прогноз з\'явиться, коли сторінку відкрити з інтернетом хоча б раз.</p>';return}
 box.innerHTML=places.map((p,i)=>{const w=data.w[i];if(!w)return '';const k=w.time.indexOf(p.d);if(k<0)return '';const c=w.code[k];
  return `<div class="r-day${p.d===today?' now':''}"><svg viewBox="0 0 44 48" aria-hidden="true">${wIcon(c)}</svg><b>${p.n}${p.note?' ('+p.note+')':''}</b><span class="r-t">${Math.round(w.max[k])}° / ${Math.round(w.min[k])}°</span><span>${p.d.slice(8,10)}.12 · ${wText(c)}${w.pp[k]!=null?' · опади '+w.pp[k]+'%':''}</span></div>`}).join('');
 root.querySelector('#rWxT').textContent='Оновлено: '+new Date(data.t).toLocaleString('uk-UA',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})};
const loadWx=async()=>{let cached=st.get('wt-wx',null);drawWx(cached);
 try{const q='latitude='+places.map(p=>p.lat).join(',')+'&longitude='+places.map(p=>p.lon).join(',')+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FBerlin&start_date=2026-12-10&end_date=2026-12-14';
  const r=await fetch('https://api.open-meteo.com/v1/forecast?'+q);if(!r.ok)throw 0;let j=await r.json();if(!Array.isArray(j))j=[j];
  const data={t:Date.now(),w:j.map(x=>({time:x.daily.time,code:x.daily.weather_code,max:x.daily.temperature_2m_max,min:x.daily.temperature_2m_min,pp:x.daily.precipitation_probability_max||[]}))};
  st.set('wt-wx',data);drawWx(data)}catch(e){}};

/* phrases */
const phr={
 hu:{n:'Угорська',w:'Будапешт',l:[['Привіт','Szia','сія'],['Дякую','Köszönöm','кесенем'],['Будь ласка','Kérem','керем'],['Так / ні','Igen / Nem','іґен / нем'],['До побачення','Viszlát','вісла:т'],['Смачного','Jó étvágyat','йо ейтва:дьот'],['Скільки коштує?','Mennyibe kerül?','меньїбе керюль?'],['Де туалет?','Hol van a mosdó?','гол вон о мошдо?'],['Веселого Різдва!','Boldog karácsonyt!','болдоґ карачоньт!']]},
 de:{n:'Німецька',w:'Відень',l:[['Привіт','Servus / Grüß Gott','сервус / ґрюс ґот'],['Дякую','Danke','данке'],['Будь ласка','Bitte','бітте'],['Так / ні','Ja / Nein','я / найн'],['До побачення','Auf Wiedersehen','ауф ві:дерзеен'],['Смачного','Guten Appetit','ґу:тен апетіт'],['Скільки коштує?','Wie viel kostet das?','ві філь костет дас?'],['Де туалет?','Wo ist die Toilette?','во іст ді туалете?'],['Веселого Різдва!','Frohe Weihnachten!','фро:е вайнахтен!']]},
 cs:{n:'Чеська',w:'Прага',l:[['Привіт','Ahoj','агой'],['Дякую','Děkuji','дєкуї'],['Будь ласка','Prosím','просі:м'],['Так / ні','Ano / Ne','ано / не'],['До побачення','Na shledanou','на схледаноу'],['Смачного','Dobrou chuť','доброу хуть'],['Скільки коштує?','Kolik to stojí?','колік то стої:?'],['Де туалет?','Kde je toaleta?','ґде є тоалета?'],['Веселого Різдва!','Veselé Vánoce!','веселе ва:ноце!']]}
};
let lang=st.get('wt-lang',(today>='2026-12-13')?'cs':(today==='2026-12-12'?'de':'hu'));if(!phr[lang])lang='hu';
const drawPh=()=>{root.querySelectorAll('.r-tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.l===lang));
 root.querySelector('#rPh').innerHTML='<tbody>'+phr[lang].l.map(x=>`<tr><td>${x[0]}</td><td><b>${x[1]}</b><i>${x[2]}</i></td></tr>`).join('')+'</tbody>'};

/* currency */
const cur=[['EUR','євро','Австрія'],['HUF','форинт','Угорщина'],['CZK','крона','Чехія']];
let rates=st.get('wt-rates',null);
const drawRates=()=>{const box=root.querySelector('#rRates');
 if(!rates){box.innerHTML=cur.map(c=>`<div class="r-rate"><b>?</b><span>1 ${c[0]}</span></div>`).join('');root.querySelector('#rRT').textContent='Курси з\'являться, коли сторінку відкрити з інтернетом.';conv();return}
 box.innerHTML=cur.map(c=>{const v=1/rates.r[c[0]];return `<div class="r-rate"><b>${(c[0]==='HUF'?v*100:v).toFixed(2)} ₴</b><span>${c[0]==='HUF'?'100':'1'} ${c[0]} · ${c[1]}</span></div>`}).join('');
 root.querySelector('#rRT').textContent='Ринковий курс, оновлено '+new Date(rates.t).toLocaleString('uk-UA',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'. В обмінниках буде трохи гірше.';conv()};
const conv=()=>{const a=parseFloat(root.querySelector('#rAmt').value)||0,c=root.querySelector('#rCur').value,o=root.querySelector('#rOut');
 o.textContent=rates?'≈ '+Math.round(a/rates.r[c]).toLocaleString('uk-UA')+' ₴':'немає курсу'};
const loadRates=async()=>{drawRates();try{const r=await fetch('https://open.er-api.com/v6/latest/UAH');if(!r.ok)throw 0;const j=await r.json();if(j.result!=='success')throw 0;
 rates={t:Date.now(),r:{EUR:j.rates.EUR,HUF:j.rates.HUF,CZK:j.rates.CZK}};st.set('wt-rates',rates);drawRates()}catch(e){}};

/* contacts */
const fields=[['guide','Керівник групи (гід)'],['mom1','Мама Саші'],['mom2','Тітка Іра'],['bus','Номер автобуса / місце в салоні']];
let ct=st.get('wt-contacts',{});
const hotels=[['Будапешт','Danubius Hotel Hungaria City Center 4*','Rákóczi út 90, 1074 Budapest'],['Братислава (ночівля)','Hotel Modena 3*','Vlčie hrdlo 1/A, Bratislava'],['Прага','Hotel Oáza Praha 3*','Jeremenkova 1835/106, Praha']];

root.innerHTML=`<div class="r-off">Ви офлайн: показую збережені дані.</div>
<div class="r-grid">
<div class="r-card r-wide"><h3>Погода в дні подорожі</h3><div class="r-wx" id="rWx"></div><p class="r-meta" id="rWxT"></p></div>
<div class="r-card"><h3>Чарівні слова</h3><div class="r-tabs" role="tablist">${Object.entries(phr).map(([k,v])=>`<button type="button" role="tab" id="rTab-${k}" data-l="${k}">${v.n} · ${v.w}</button>`).join('')}</div><table id="rPh"></table><p class="r-meta">Двокрапка означає довгий звук.</p></div>
<div class="r-card"><h3>Гроші</h3><div class="r-rates" id="rRates"></div><div class="r-conv"><input type="number" id="rAmt" inputmode="decimal" min="0" value="10" aria-label="Сума"><select id="rCur" aria-label="Валюта">${cur.map(c=>`<option value="${c[0]}">${c[0]} · ${c[2]}</option>`).join('')}</select><span class="r-out" id="rOut"></span></div><p class="r-meta" id="rRT"></p><p class="r-meta">Угорщина: форинти або картка. Австрія: євро. Чехія: крони або картка, євро беруть не всюди.</p></div>
<div class="r-card"><h3>Контакти</h3><a class="r-sos" href="tel:112"><b>112</b><span>Єдиний номер екстреної допомоги в Угорщині, Словаччині, Австрії та Чехії. Безкоштовно з будь-якого телефону.</span></a>
${fields.map(f=>`<label class="r-field">${f[1]}<input type="tel" id="rC-${f[0]}" data-k="${f[0]}" placeholder="впишіть номер" value="${esc(ct[f[0]]||'')}" autocomplete="off"></label>`).join('')}
<p class="r-meta">Номери зберігаються лише на цьому телефоні.</p></div>
<div class="r-card"><h3>Наші готелі</h3>${hotels.map(h=>`<div class="r-hotel"><b>${h[0]}:</b> ${h[1]}<br>${h[2]}<br><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h[1].replace(/ \d\*$/,'')+', '+h[2])}" target="_blank" rel="noopener">Відкрити на карті</a></div>`).join('')}<p class="r-meta">Покажіть адресу таксисту, якщо загубились.</p></div>
</div>`;
root.querySelector('.r-tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lang=b.dataset.l;st.set('wt-lang',lang);drawPh()});
root.querySelector('#rAmt').addEventListener('input',conv);root.querySelector('#rCur').addEventListener('change',conv);
root.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;ct[k]=e.target.value;st.set('wt-contacts',ct)});
const net=()=>root.classList.toggle('offline',!navigator.onLine);window.addEventListener('online',()=>{net();loadWx();loadRates()});window.addEventListener('offline',net);net();
drawPh();loadWx();loadRates();
}
/* offline: service worker */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
 window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})});
 const hadCtl=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||!hadCtl)return;reloaded=true;if(sessionStorage.getItem('wt-sw')!=='v3'){try{sessionStorage.setItem('wt-sw','v3')}catch(e){}location.reload()}});
}
}
