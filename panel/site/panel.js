
'use strict'
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)]
const q=new URLSearchParams(location.search), atlas=q.get('tasarim')==='atlas',en=q.get('lang')==='en',tr=(a,b)=>en?b:a
document.documentElement.lang=en?'en':'tr'
const home='?tasarim=vapur'+(en?'&lang=en':''),mapLink='?tasarim=atlas'+(en?'&lang=en':'')
const repo='https://github.com/OaRist/istanbul-mobilite-veri-platformu',personal='https://www.linkedin.com/in/ermanergec'
const ns=new Intl.NumberFormat(tr('tr-TR','en-GB'),{maximumFractionDigits:1}),fmt=n=>n==null?'—':ns.format(n),hh=h=>String(h%24).padStart(2,'0'),time=h=>hh(h)+tr('.00',':00')
const last=h=>time(h)+'–'+time(h+1),total=a=>a.reduce((v,w)=>v+w,0),peak=a=>a.indexOf(Math.max(...a)),low=a=>a.indexOf(Math.min(...a))
const esc=a=>String(a??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const normalize=a=>a.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const {sehir:city,hatlar:routes,istasyonlar:stations,kopruler:bridges,hat_detay:detail,istasyon_gunluk:stationDaily}=db
const days=tr(['Hafta içi','Cumartesi','Pazar'],['Weekdays','Saturday','Sunday']),week=[days[0],tr('Hafta sonu','Weekend')]
const speed=tr('km/sa','km/h'),passes=tr('geçiş','entries'),trips=tr('yolculuk','trips'),period=tr('Ocak – Mart 2024','Jan – Mar 2024')
let anim=null,lineDay=0,lineHour=18,current,selectedStop,day=nParam("gun",3),hour=nParam("saat",24,18),bridgeDay=day,bridgeHour=hour,selectedBridge=0
const icons={
  bus:'<rect x="3" y="3" width="18" height="16" rx="4"/><path d="M4 12h16M7 19v2m10-2v2M8 7h8M7 15.7h1m8 0h1"/>',
  rail:'<rect x="4" y="2" width="16" height="16" rx="5"/><path d="M4 11h16M12 3v8M7 15h1m8 0h1M8 18l-3 4m11-4 3 4M7 20h10"/>',
  ferry:'<path d="M3 20q2-2 4 0t5 0 5 0 4 0M6 17 3 12l9-3 9 3-3 5M6 10V5h12v5m-8-5V2h4v3M12 9v8"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.1"/><path d="m16 16 5 5"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .9C5.8.9.8 6 .8 12.2c0 5 3.2 9.2 7.6 10.7.6.1.8-.2.8-.5v-2.1c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.3 1 .1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.3-5.1-5.6 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.5.1-3 0 0 .9-.3 3.1 1.1a11 11 0 0 1 5.6 0c2.1-1.4 3.1-1.1 3.1-1.1.6 1.5.2 2.7.1 3 .7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.3-5.1 5.6.4.4.8 1 .8 2.1v3.1c0 .3.2.6.8.5a11.3 11.3 0 0 0 7.6-10.8C23.2 6 18.2.9 12 .9Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
  play:'<path d="M7 4.4q0-1 1-.5l12 7.4q1 .7 0 1.4L8 20.1q-1 .5-1-.5z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  download:'<path d="M4 15v5h16v-5M12 3v12M7 10l5 5 5-5"/>',dots:'<circle cx="6" cy="17" r="3"/><circle cx="18" cy="7" r="3"/><path d="M9 17c4.5 0 1.5-10 6-10"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',fit:'<path d="M4 10V4h6M14 4h6v6m0 4v6h-6M4 14v6h6"/>',
  target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  data:'<ellipse cx="12" cy="5" rx="8.5" ry="3"/><path d="M3.5 5v14c0 4 17 4 17 0V5M3.5 12c0 4 17 4 17 0"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>'
}
const icon=(name,s=20)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" width="${s}" height="${s}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
function logo(){return `<a class="brand" href="${home}" aria-label="${tr('İstanbul Mobilite Veri Platformu','Istanbul Mobility Data Platform')}">
  <svg width="48" height="48" viewBox="0 0 52 52" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3.6">
  <path d="M4 32V19m0 5Q11 23 13 10v23m0-18q5 13 13 13t13-13m0 18V10q2 13 9 14m0-5v13M4 32h44" stroke-linejoin="round"/>
  <path d="M5 39q5-4 10 0t10 0 10 0 11 0" stroke-width="3.1"/><circle cx="26" cy="14" r="6.8" stroke="none" fill="var(--hot)"/></svg>
  <span>${tr('İstanbul Mobilite','Istanbul Mobility')}<small>${tr('Veri Platformu','Data Platform')}</small></span></a>`}
const links=[[home,tr('Şehir','City')],[home+'#hatlar',tr('Hatlar','Lines')],[home+'#kopruler',tr('Köprüler','Bridges')],[mapLink,tr('Trafik atlası','Traffic atlas')],[home+'#veri',tr('Veri','Data')],[home+'#proje',tr('Proje ve eğitim','Project & course')]]
const ext='target="_blank" rel="noopener"'
function header(){return `<a class="skip" href="#icerik">${tr('İçeriğe geç','Skip to content')}</a><header><div class="wrap mast">${logo()}
    <nav id="nav" aria-label="${tr('Ana menü','Main menu')}">${links.map(([url,label],i)=>`<a data-clock href="${!atlas&&url.includes("#")?url.slice(url.indexOf("#")):url}"${i===(atlas?3:0)?' aria-current="page"':''}>${label}</a>`).join('')}</nav>
    <div class="utilities"><div class="lang">${['TR','EN'].map((l,i)=>`<a data-locale="${l}" lang="${l.toLowerCase()}" aria-label="${i?'English':'Türkçe'}" ${!!i===en?'aria-current="true"':''}>${l}</a>`).join('<span>/</span>')}</div>
    <a href="${repo}" ${ext} class="git" aria-label="GitHub">${icon('github',22)}</a>
    <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="${tr('Menü','Menu')}">${icon('menu',25)}</button></div></div></header>`}
const typeText=h=>en?({Otobüs:'Bus',Metrobüs:'Metrobus',Vapur:'Ferry',Füniküler:'Funicular',Tramvay:'Tram',Teleferik:'Cable car',Tren:'Train'}[h]||h):h
const lineName=h=>typeText(h.a)
const routeColor=h=>({M2:'#08805b',M4:'#b33469',M5:'#794292',T1:'#2058a3',METROBUS:'#a3421e',MARMARAY:'#026780','500T':'#613c83'}[h.k]||({Otobüs:'#8e4430',Vapur:'#007a96',Tramvay:'#305da1',Metro:'#46518d'}[h.t]||'#316070'))
const label=h=>`<span class="badge" style="--route:${routeColor(h)}">${esc(lineName(h))}</span>`,route=k=>routes.find(h=>h.k===k)
function finder(id){
  const text=tr('Hat veya istasyon ara','Search for a line or station')
  return `<div class="search-area"><div class="finder">${icon('search',23)}<input id="${id}" role="combobox" type="search" aria-label="${text}" aria-expanded="false" aria-controls="${id}-options" aria-autocomplete="list" placeholder="${text}" autocomplete="off" spellcheck="false"><kbd>/</kbd>
    <div id="${id}-options" role="listbox" hidden></div></div>${id==='quick-search'?`<div class="quick">${['M2','MARMARAY','METROBUS','T1','500T'].map(k=>`<button data-line="${k}">${label(route(k))}</button>`).join('')}</div>`:''}</div>`
}
const choices=(id,opts,sel,aria)=>`<div class="choices" id="${id}" role="group" aria-label="${aria}">${opts.map((n,i)=>`<button data-choice="${i}" aria-pressed="${i===sel}">${n}</button>`).join('')}</div>`
function bindChoice(id,fn){$('#'+id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=Number(b.dataset.choice);$$('#'+id+' button').forEach((t,i)=>t.setAttribute('aria-pressed',k===i));fn(k)}}
const playBut=id=>`<button id="${id}" class="play" aria-label="${tr('Günü oynat','Play through the day')}">${icon('play',24)}</button>`
function togglePlay(el,go){const is=anim?.el===el;stopPlay();if(is)return;el.innerHTML=icon('pause',22);el.setAttribute('aria-label',tr('Duraklat','Pause'));anim={el,timer:setInterval(go,1150)}}
function stopPlay(){if(anim){clearInterval(anim.timer);anim.el.innerHTML=icon('play',24);anim.el.setAttribute('aria-label',tr('Günü oynat','Play through the day'));anim=null}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()})
function bars(el,series,sel,unit,fn,lock=0){
    const top=Math.max(lock,...series,1)
    el.innerHTML=series.map((v,i)=>`<button data-hour="${i}" aria-label="${last(i)}, ${v==null?tr('Veri yok','No data'):fmt(v)+' '+unit}" aria-pressed="${sel===i}" style="--val:${Math.max(0,(v||0)*100/top)}%;--min:${v?2:0}px" title="${last(i)} · ${fmt(v)} ${unit}"><i></i><small>${hh(i)}</small></button>`).join('')
    const pick=i=>{stopPlay();fn(i)}
    el.onclick=e=>{let t=e.target.closest('button');if(t)pick(+t.dataset.hour)}
    el.onkeydown=e=>{let di=({'ArrowLeft':-1,'ArrowRight':1})[e.key];if(di){e.preventDefault();let i=(+e.target.dataset.hour+di+24)%24;pick(i);el.children[i].focus()}}
}
function pickBar(el,h){Array.from(el.children).forEach((c,i)=>{c.setAttribute('aria-pressed',i===h);c.tabIndex=i===h?0:-1})}
const citySeries=['Hafta içi','Cumartesi','Pazar'].map(k=>city.saatlik[k]),cityCap=Math.max(...citySeries.flat())
function railway(){return `<section id="hatlar" class="wrap section">
  <div class="title-flex"><div><div class="eyebrow">${tr('904 hat · 272 istasyon','904 lines · 272 stations')}<span> / </span>${period}</div><h2>${tr('Hatlar ve istasyonlar','Lines and stations')}</h2></div>${finder('line-search')}</div>
  <div class="line-layout"><div class="line-list"><h3>${tr('En çok kullanılan hatlar','Busiest lines')}</h3><p class="meta">${tr('Hafta içi günlük ortalama','Average trips per weekday')}</p>
  ${city.hatlar.map(h=>`<button class="line-item" data-line="${esc(h.hat)}">${label(route(h.hat))}<span>${fmt(h.gunluk)}</span></button>`).join('')}</div><div id="line-detail"></div></div>
  <div class="fine">${tr('Metrodan inip vapura bindiğinizde kartınızı iki kez okutursunuz. Bu tabloda da iki yolculuk görünür. Ortalamalara resmi tatiller, yarıyıl tatili ve Ramazan dahil değil.','Take the metro and then a ferry, and you tap your card twice. That counts as two trips here. The averages exclude public holidays, the school winter break and Ramadan.')}</div></section>`}
const allSearch=[]
for(const h of routes){
  allSearch.push({h,s:null,key:normalize(h.k),full:normalize([h.k,h.a,h.g,h.t,typeText(h.t)].join(' '))})
  for(const s of (stations[h.k]||[]))allSearch.push({h,s,key:normalize(s.a),full:normalize(s.a+" "+h.k)})
}
function initFinder(input){
    const list=$('#'+input.id+'-options')
    let hits=[],active=-1
    const hide=()=>{input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');list.hidden=true}
    const mark=i=>{active=i;[...list.children].forEach((it,j)=>it.setAttribute('aria-selected',j===i));input.setAttribute('aria-activedescendant',list.id+i);list.children[i]?.scrollIntoView({block:'nearest'})}
    function show(){
      let t=normalize(input.value),tokens=t.split(' ')
      let rank=r=>r.key===t?0:r.key.startsWith(t)?1:r.s?2:r.full.startsWith(t)?3:4
      hits=t?allSearch.filter(x=>tokens.every(tok=>x.full.includes(tok))).sort((a,b)=>rank(a)-rank(b)):allSearch.filter(r=>!r.s).slice(0,8)
      active=-1;input.removeAttribute('aria-activedescendant')
      list.innerHTML=hits.length?hits.map(({h,s},i)=>`<div role="option" id="${list.id+i}" data-i="${i}" aria-selected="false">${label(h)}<span>${s?`<b>${esc(s.a)}</b> · ${tr('İstasyon','Station')}<br>`:''}${esc(h.g)}</span></div>`).join(''):`<p>${tr('Bu adla kayıtlı bir hat veya istasyon yok. Hat kodunu da deneyebilirsiniz.','No line or station matches that name. Try a line code.')}</p>`
      list.hidden=false;input.setAttribute('aria-expanded','true');list.scrollTop=0
    }
    function choose(i){if(!hits[i])return;const {h,s}=hits[i];input.value='';hide();input.blur();selectLine(h,s,true)}
    input.oninput=input.onfocus=show
    input.onclick=()=>{if(list.hidden)show()}
    input.onblur=()=>setTimeout(()=>{if(document.activeElement!==input)hide()},145)
    input.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();hide()}
      if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(list.hidden)show();if(hits.length)mark((active<0?(e.key==='ArrowDown'?0:hits.length-1):active+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length)}
      if(e.key==='Enter'&&!list.hidden){e.preventDefault();choose(Math.max(0,active))}
    }
    list.onmousedown=e=>e.preventDefault()
    list.onclick=e=>{let item=e.target.closest('[data-i]');if(item)choose(+item.dataset.i)}
}
function linePick(i){
   lineHour=i
   if(new URL(location.href).searchParams.has('hat')) shareParams({hatgun:lineDay,hatsaat:lineHour})
   const v=(selectedStop||detail[current.k]).s[lineDay][i]
   $('#line-value').innerHTML=`<strong>${fmt(v)}</strong> ${selectedStop?passes:trips} <span>·</span> ${last(i)}`
   pickBar($('#line-chart'),i)
}
function lineDraw(){
  const series=(selectedStop||detail[current.k]).s, a=series[lineDay], unit=selectedStop?passes:trips
  let busy=peak(a),quiet=null
  for(let i=7;i<20;i++)if(a[i]>0&&a[i+1]>0&&(quiet==null||a[i]+a[i+1]<a[quiet]+a[quiet+1]))quiet=i
  const note=quiet===null?'':tr(`07.00 ile 21.00 arasına bakarsak en sakin iki saat <b>${time(quiet)}–${time(quiet+2)}</b>.`,`Between 07:00 and 21:00, the quietest two hours are <b>${time(quiet)}–${time(quiet+2)}</b>.`)
  $('#line-insight').innerHTML=total(a)<20?tr('Bu saatleri karşılaştırmak için yeterli kayıt yok.','There aren’t enough trips to compare hours.'):tr(`En yoğun saat <b>${last(busy)}</b>. `,`The busiest hour is <b>${last(busy)}</b>. `)+note
  bars($('#line-chart'),a,lineHour,unit,linePick,Math.max(...series.flat()))
  linePick(lineHour)
}
function selectLine(h,s=null,jump=false,manual=true){
  if(!h)return
  current=h;selectedStop=s;lineDay=manual?(s?Math.min(day,1):day):nParam('hatgun',s?2:3,s?Math.min(day,1):day);lineHour=manual?hour:nParam('hatsaat',24,hour)
  if(manual){
    stopPlay()
    let u=new URL(location.href);u.searchParams.set('hat',h.k);u.searchParams.delete('istasyon');u.searchParams.set('hatgun',lineDay);u.searchParams.set('hatsaat',lineHour)
    if(s)u.searchParams.set('istasyon',s.a)
    u.hash='hatlar';history.replaceState(null,'',u);langLinks()
  }
  $$('.line-list [data-line]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.line===h.k))
  const p=$('#line-detail'),rail=stations[h.k]
  p.innerHTML=`<div class="line-title">${label(h)}<h3>${esc(h.g)}</h3></div>
    <div class="line-tools">${rail?`<label class="drop"><select id="station" aria-label="${tr('İstasyon','Station')}"><option value="">${tr('Tüm hat','Entire line')}</option>${rail.map((it,i)=>`<option value="${i}" ${it===s?'selected':''}>${esc(it.a)}</option>`).join('')}</select></label>`:`<span class="meta">${esc(typeText(h.t))} · ${esc(h.k)}</span>`}${choices('line-day',s?week:days,lineDay,tr('Hat için gün seçin','Line day type'))}</div>
    <p id="line-insight"></p><div id="line-value" class="readout"></div><div class="bars" id="line-chart"></div>
    <div class="chart-end"><span class="meta">${tr('Saatlik ortalama','Hourly average')} · ${period}</span><button class="link" id="line-csv">${icon('download',17)}${tr('Günlük veriler','Daily data')} (CSV)</button></div>`
  if(rail)$('#station').onchange=e=>{selectLine(h,rail[e.target.value]||null);$('#station').focus({preventScroll:true})}
  bindChoice('line-day',i=>{lineDay=i;lineDraw()});lineDraw()
  if(jump){$('#hatlar').scrollIntoView({block:'start'});p.tabIndex=-1;p.focus({preventScroll:true})}
  $('#line-csv').onclick=()=>{
    const vals=s?stationDaily[h.k][s.a]:detail[h.k].g
    csv(`${h.k}${s?'-'+normalize(s.a):''}-2024`,[tr('Tarih','Date'),tr('Hat','Line'),tr('Güzergah','Route'),tr('İstasyon','Station'),s?passes:trips],city.gunler.map((g,i)=>[g.gun,h.k,h.g,s?s.a:'',vals[i]]))
  }
}
const bridgeName=b=>en?(b.ad.replace('15 Temmuz Şehitler','15 July Martyrs').replace('Köprüsü','Bridge')):b.ad
function bridgesView(){
  return `<section id="kopruler" class="section wrap">
    <div class="title-flex"><div><div class="eyebrow">${tr('Karayolu','Road traffic')}<span> / </span>2024</div><h2>${tr('Köprülerde trafik','Bridge traffic')}</h2></div>${choices('bridge-day',days,bridgeDay,tr('Köprüler için gün seçin','Bridge day type'))}</div>
    <div class="bridge-hint"><span>${tr('Saatlere göre ortanca hız','Median speed by hour')} · ${speed}</span><div class="key">${tr('Yavaş','Slow')} <i></i> ${tr('Hızlı','Fast')}</div></div>
    <div id="matrix"></div><div id="bridge-value"></div>
    <p class="fine">${tr('Her kutu bir saati gösteriyor. Beş köprü için toplam 26 ölçüm noktası kullandım. Köprüye bir kilometreden daha uzak noktaları ve resmi tatilleri hesaba katmadım.','Each square covers one hour. The 26 monitoring points are all within a kilometre of a bridge. Public holidays are excluded.')}</p>
  </section>`
}
function matrixPick(j,h){
  bridgeHour=h;selectedBridge=j
  $$('#matrix .heatrow').forEach((row,k)=>{
    row.classList.toggle('selected',j===k)
    $$('[data-cell]',row).forEach((b,i)=>{b.setAttribute('aria-pressed',i===h&&k===j);b.tabIndex=i===h&&k===j?0:-1;b.classList.toggle('col',i===h)})
    $('.result',row).textContent=bridges[k].hiz[bridgeDay][h]+' '+speed
  })
  const b=bridges[j],v=b.hiz[bridgeDay]
  $('#bridge-value').innerHTML=`<div><b>${bridgeName(b)}</b> <span>·</span> ${last(h)} <span>·</span> <strong>${v[h]} ${speed}</strong></div><div>${tr('En yavaş','Slowest')} <b>${time(low(v))}</b> <span>·</span> ${tr('En hızlı','Fastest')} <b>${time(peak(v))}</b></div>`
}
function matrixDraw(){
  const heat=$('#matrix')
  heat.innerHTML=bridges.map((b,j)=>`<div class="heatrow"><button class="bridge-title" data-bridge="${j}">${bridgeName(b)}</button><div class="cells">${b.hiz[bridgeDay].map((v,i)=>`<button data-cell="${j},${i}" title="${time(i)} · ${v} ${speed}" aria-label="${bridgeName(b)}, ${time(i)}, ${v} ${speed}" style="--heat:${Math.round(Math.min(1,Math.max(0,(v-15)/82))*100)}%"></button>`).join('')}</div><b class="result"></b></div>`).join('')+`<div class="hours">${Array.from({length:24},(_,i)=>`<span>${hh(i)}</span>`).join('')}</div>`
  heat.onclick=e=>{let btn=e.target.closest('button');if(!btn)return;if(btn.hasAttribute('data-cell'))matrixPick(...btn.dataset.cell.split(',').map(Number));else matrixPick(+btn.dataset.bridge,bridgeHour)}
  heat.onkeydown=e=>{
    const delta=({ArrowRight:[0,1],ArrowLeft:[0,-1],ArrowUp:[-1,0],ArrowDown:[1,0]})[e.key]
    if(!delta||!e.target.hasAttribute('data-cell'))return
    e.preventDefault();matrixPick((selectedBridge+delta[0]+5)%5,(bridgeHour+delta[1]+24)%24);$('[data-cell="'+selectedBridge+','+bridgeHour+'"]').focus()
  };matrixPick(selectedBridge,bridgeHour)
}

async function jsonFile(name){const r=await fetch((name.startsWith('harita')?'veri/':'assets/')+name);if(!r.ok)throw Error(name);return r.json()}
function csv(name,titles,rows){
  const clean=x=>{let s=String(x??'');if(typeof x==='string'&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
  const table=[titles,...rows].map(r=>r.map(clean).join(en?',':';')).join('\r\n'),a=document.createElement('a')
  a.download=name.replace(/[^\p{L}\d-]/gu,'-')+'.csv';a.href=URL.createObjectURL(new Blob(['\uFEFF',table],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const sets=[
  [tr('Günlük yolculuklar','Daily trips'),period,city.gunler.length,()=>csv('istanbul-2024-gunler',[tr('Tarih','Date'),tr('Yolculuk','Trips')],city.gunler.map(d=>[d.gun,d.yolculuk]))],
  [tr('Hatlara göre yolculuk sayısı','Trips by line'),period,routes.length,()=>csv('istanbul-2024-hatlar',tr(['Kod','Hat','Güzergah','Tür','Yolculuk'],['Code','Line','Route','Mode','Trips']),routes.map(h=>[h.k,lineName(h),h.g,typeText(h.t),h.y]))],
  [tr('Köprülerin çevresinde trafik hızı','Traffic speed near bridges'),'2024',bridges.length*24*3,()=>csv('istanbul-2024-kopruler',tr(['Köprü','Gün','Saat','Hız (km/sa)'],['Bridge','Day','Hour','Speed (km/h)']),bridges.flatMap(b=>b.hiz.flatMap((arr,d)=>arr.map((v,i)=>[bridgeName(b),days[d],time(i),v]))))],
  [tr('Trafik ölçüm noktaları','Traffic monitoring points'),'2024',city.toplam.trafik_noktasi,async()=>{const m=await jsonFile('harita.json');csv('istanbul-2024-noktalar',tr(['Enlem','Boylam'],['Latitude','Longitude']),m.nokta)}]
]
function dataView(){return `<section id="veri" class="section wrap split">
  <div><div class="eyebrow">${tr('İBB Açık Veri','İBB Open Data')}</div><h2>${tr('Veri setleri','Datasets')}</h2>
  <p>${tr('2024’ün ilk üç ayında İstanbul’da toplu taşımayla 644.870.949 yolculuk yapıldı. Hat ve istasyon tabloları bu üç ayı, trafik ölçümleri ise yılın tamamını kapsıyor.','Istanbul recorded 644,870,949 public transport trips in the first three months of 2024. Line and station figures cover those three months. Road traffic figures cover the full year.')}</p>
  <a class="link" href="veri.html" ${ext}>${icon('data',18)}${tr('Verileri filtrele ve indir','Filter and download the data (in Turkish)')}</a></div>
  <div>${sets.map(([t,d,n],i)=>`<button data-download="${i}" class="file-row"><span><b>${t}</b><small>${d} · ${fmt(n)} ${tr('satır','rows')}</small></span><span>CSV ${icon('download',19)}</span></button>`).join('')}<p id="download-error" role="status"></p></div></section>`}
function about(){return `<section class="project" id="proje"><div class="wrap">
  <div class="about-top"><div class="about-intro"><div class="eyebrow"><i></i>${tr('Bitirme projesi','Capstone project')}</div>
  <h2>Tech Istanbul <br>Data Engineering Bootcamp</h2>
  <p>${tr('Bu siteyi katılımcılara bitirme projesi örneği olarak hazırladım.','I built this site to give the class a working example for their capstone projects.')}</p>
  <p>${tr('Gece raporu her seferinde sorunsuz çalışıyordu. Sonra toplamları karşılaştıran testi çalıştırdım. Rapordaki sayı kaynak dosyadakiyle tutmadı. Meğer yolculuk sayısı yerine yolcu sayısını toplamışım.','I once added up passengers instead of trips in the nightly report. The report ran every night without an error. I only spotted the wrong column when I ran a test that compared the total with the source file.')}</p>
  </div>
  <div class="project-art">
    <div class="rails"><img class="streetcar" src="assets/tram.webp" width="1942" height="809" alt="" loading="lazy"></div>
    <section id="ben-kimim" class="author" aria-labelledby="author-title">
      <a class="author-mark" href="https://oarist.com/" ${ext} aria-label="OaRist">
       <img src="assets/oarist.png" alt="OaRist" loading="lazy" width="512" height="512">
      </a>
      <div><h3 id="author-title">${tr('Ben kimim?','About me')}</h3>
       <p>${tr('Ben <strong>Erman Ergeç</strong>. OaRist’te yapay zeka ve veri mühendisliği eğitimleri veriyorum.','I’m <strong>Erman Ergeç</strong>. I teach AI and data engineering at OaRist.')}</p>
       <a href="https://oarist.com/" ${ext} class="author-domain">oarist.com</a>
      </div>
    </section>
  </div>
  </div>
  <div class="audit"><div><h3>${tr('Aynı günü iki kez sayarsak ne olur?','What if we count a day twice?')}</h3>
  <p>${tr('Eğitimde kullandığımız dosyaya üç günün kayıtlarını bilerek ikinci kez ekledik. İBB’nin yayımladığı dosyalarda bu tekrarlar yok.','To try it out, we copied three days of records into the training dataset a second time. Those duplicates aren’t in the original city files.')}</p>
  <p>${tr('“Tekrarları ayıkla” seçeneğini kapatınca toplam 22.606.378 yolculuk artıyor. Bu hatayı yakalayan test, rapor yayımlanmadan önce çalışan 17 testten biri.','Turn off “Remove duplicates” and 22,606,378 extra trips appear. This is why all 17 tests have to pass before the report goes out.')}</p></div>
  <div class="proof"><p>${tr('Eğitim dosyasındaki toplam','Total in the training file')} <strong>${fmt(667477327)}</strong></p>
  <label><input id="audit-switch" type="checkbox" role="switch" checked> ${tr('Tekrarları ayıkla','Remove duplicates')}</label>
  <output id="audit-result"></output><div id="audit-state" role="status"></div></div></div>
  <div class="refs"><a class="action" href="${repo}" ${ext}>${icon('github',20)}${tr('GitHub · Proje kodu','GitHub · Project code')}</a>
  <a class="link" href="${bootcamp}" ${ext}>${icon('dots',20)}${tr('Tech Istanbul eğitim şablonu','Tech Istanbul starter project')}</a>
  <a class="link" href="#mimari">${icon('data',18)}${tr('Veri mimarisi','Data architecture')}</a>
  </div></div>
</section>`}
function footer(){return `<footer><div class="wrap"><div class="topline">${logo()}
  <div><a href="https://oarist.com/" ${ext}>OaRist</a><a href="${personal}" ${ext}>LinkedIn</a><a href="${repo}" ${ext}>GitHub</a></div></div>
  <div class="foot"><span>${tr('Kaynak','Source')} · <a ${ext} href="https://data.ibb.gov.tr/">${tr('İBB Açık Veri Portalı','İBB Open Data Portal')}</a> · ${tr('İBB Açık Veri Lisansı','İBB Open Data Licence')}</span><span>${tr('Tüm ölçümler 2024’e ait.','All readings are from 2024.')}</span></div></div></footer>`}
function langLinks(){
  $$('[data-locale]').forEach(el=>{
    let u=new URL(location.href)
    if(el.dataset.locale==='EN')u.searchParams.set('lang','en')
    else u.searchParams.delete('lang')
    el.href=u.href
  })
}
document.title=(atlas?tr('Trafik atlası','Traffic atlas'):tr('İstanbul’un 24 saati','24 hours in Istanbul'))+' · '+tr('İstanbul Mobilite Veri Platformu','Istanbul Mobility Data Platform')
$('#app').innerHTML=header()+`<main id="icerik">${atlas?atlasView()+bridgesView():cover()+transport()+railway()+stories()+bridgesView()+dataView()+architecture()+about()}</main>`+footer()
langLinks()
window.addEventListener('hashchange',langLinks)
const setOpen=on=>{$('#nav').classList.toggle('shown',on);$('#menu').setAttribute('aria-expanded',on);$('#menu').innerHTML=icon(on?'close':'menu',25)}
$('#menu').onclick=()=>setOpen(!$('#nav').classList.contains('shown'))
document.addEventListener('click',e=>{
    if(!e.composedPath().includes($('#menu'))&&$('#nav').classList.contains('shown'))setOpen(false)
    const b=e.target.closest('[data-line]')
    if(b)selectLine(route(b.dataset.line),null,true)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){setOpen(false);stopPlay()}
  if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.matches('input,textarea,select')){
    if(!atlas&&!$('#method').open){e.preventDefault();($('#quick-search')||$('#line-search')).focus()}
  }
})
function syncBridge(){
 $$('#bridge-day button').forEach((b,k)=>b.setAttribute('aria-pressed',k===bridgeDay));matrixDraw()
}
if(!atlas){
$$('.finder input').forEach(initFinder)
$('#city-play').onclick=e=>togglePlay(e.currentTarget,()=>cityPick((hour+1)%24))
bindChoice('city-day',i=>{stopPlay();day=i;updateCity()})
updateCity(false)
const initLine=route(q.get('hat'))||route('M2')
selectLine(initLine,(stations[initLine.k]||[]).find(s=>s.a===q.get('istasyon'))||null,false,false)
$$('[data-download]').forEach(b=>b.onclick=async()=>{
  $('#download-error').textContent=''
  try{await sets[+b.dataset.download][3]()}catch{ $('#download-error').textContent=tr('Dosya indirilemedi. Biraz sonra tekrar deneyin.','The download failed. Please try again in a moment.') }
})
wire()
}else{startAtlas();syncTime()}
bindChoice('bridge-day',i=>{bridgeDay=i;matrixDraw()})
matrixDraw()
if(location.hash)document.fonts.ready.then(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}))
