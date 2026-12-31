
'use strict'
const ns=new Intl.NumberFormat(tr('tr-TR','en-GB'),{maximumFractionDigits:1}),fmt=n=>n==null?'—':ns.format(n),hh=h=>String(h%24).padStart(2,'0'),time=h=>hh(h)+tr('.00',':00')
const last=h=>time(h)+'–'+time(h+1),total=a=>a.reduce((v,w)=>v+w,0),peak=a=>a.indexOf(Math.max(...a)),low=a=>a.indexOf(Math.min(...a))
const esc=a=>String(a??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const normalize=a=>a.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const {sehir:city,hatlar:routes,istasyonlar:stations,kopruler:bridges,hat_detay:detail,istasyon_gunluk:stationDaily}=db
const days=tr(['Hafta içi','Cumartesi','Pazar'],['Weekdays','Saturday','Sunday']),week=[days[0],tr('Hafta sonu','Weekend')]
const speed=tr('km/sa','km/h'),passes=tr('geçiş','entries'),trips=tr('yolculuk','trips'),period=tr('Ocak – Mart 2024','Jan – Mar 2024')
let anim=null,lineDay=0,lineHour=18,current,selectedStop,day=nParam("gun",3),hour=nParam("saat",24,18),bridgeDay=day,bridgeHour=hour,selectedBridge=0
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
  <div class="fine">${tr('Metrodan inip vapura binen bir yolcunun kartı iki kez okunduğu için tabloda iki yolculuk görünüyor. Ortalamalara resmi tatiller, yarıyıl tatili ve Ramazan dahil değil.','Take the metro and then a ferry, and you tap your card twice. That counts as two trips here. The averages exclude public holidays, the school winter break and Ramadan.')}</div></section>`}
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
    <div class="chart-end"><span class="meta">${tr('Saatlik ortalama','Hourly average')} · ${period}</span><a class="link" href="${subURL('kesfet')}#hat-${encodeURIComponent(h.k)}${s?':'+encodeURIComponent(s.a):''}">${tr('Gün gün incele','Explore by date')} ↗</a><button class="link" id="line-csv">${icon('download',17)}${tr('Günlük veriler','Daily data')} (CSV)</button></div>`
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
    <a class="link details-link" id="explore-bridge" href="${subURL('kesfet')}#kopru-1">${tr('Aylara göre karşılaştır','Compare by month')} ↗</a>
    <p class="fine">${tr('Her kutu bir saati gösteriyor. Hızlar, köprülere en fazla bir kilometre uzaklıktaki 26 ölçüm noktasından hesaplandı. Resmi tatiller dahil değil.','Each square covers one hour. The 26 monitoring points are all within a kilometre of a bridge. Public holidays are excluded.')}</p>
  </section>`
}
function matrixPick(j,h){
  bridgeHour=h;selectedBridge=j
  $('#explore-bridge').href=subURL('kesfet')+'#kopru-'+(j+1)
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
  <p>${tr('Sitedeki bütün sayılar, İstanbul Büyükşehir Belediyesi’nin Açık Veri Portalı’nda yayımladığı resmi kayıtlara dayanıyor. Hat ve istasyon tabloları 2024’ün ilk üç ayını, trafik ölçümleri ise yılın tamamını kapsıyor.','Every figure on this site comes from official records published by the Istanbul Metropolitan Municipality on its Open Data Portal. Line and station tables cover the first three months of 2024, and road traffic covers the full year.')}</p>
  <a class="link" href="${subURL('veri')}">${icon('data',18)}${tr('Verileri filtrele ve indir','Filter and download the data')}</a></div>
  <div>${sets.map(([t,d,n],i)=>`<button data-download="${i}" class="file-row"><span><b>${t}</b><small>${d} · ${fmt(n)} ${tr('satır','rows')}</small></span><span>CSV ${icon('download',19)}</span></button>`).join('')}<p id="download-error" role="status"></p></div></section>`}
function about(){return `<section class="project" id="proje"><div class="wrap">
  <div class="about-top"><div class="about-intro"><div class="eyebrow"><i></i>${tr('Proje ve eğitim','Project and course')}</div>
  <h2>Tech Istanbul <br>Data Engineering Bootcamp</h2>
  <p>${tr('İstanbul Büyükşehir Belediyesi’nin teknoloji merkezi Tech Istanbul’da verdiğim 40 saatlik eğitimde, belediyenin resmi ulaşım verisiyle çalışan bu platformu katılımcılarla birlikte sıfırdan kurduk.','In a 40-hour course I taught at Tech Istanbul, the technology centre of the Istanbul Metropolitan Municipality, the class and I built this platform from scratch on the city’s official transport data.')}</p>
  <p>${tr('Şirketlerde bir veri ekibinin üstlendiği bu işi katılımcılar baştan sona kendileri yürüttü. Bitirme projesinde platformunu kendi adıyla yayımlayan her katılımcı eğitimden, iş görüşmesinde açıp gösterebileceği çalışan bir ürünle ayrılıyor.','Participants did the work that a data team would share in a company, from start to finish. Everyone who publishes the platform under their own name for the capstone leaves with a working product to show in a job interview.')}</p>
  </div>
  <div class="project-art">
    <div class="rails"><img class="streetcar" src="assets/tram.webp" width="1942" height="809" alt="" loading="lazy"></div>
    <section id="ben-kimim" class="author" aria-labelledby="author-title">
      <a class="author-mark" href="https://oarist.com/" ${ext} aria-label="OaRist">
       <img src="assets/oarist.png" alt="OaRist" loading="lazy" width="512" height="512">
      </a>
      <div><h3 id="author-title">Erman Ergeç</h3>
       <p>${tr('<strong>OaRist Kurucusu ve Yapay Zeka Eğitmeni.</strong> Eğitimi ben tasarladım ve verdim, bu siteyi de katılımcılara örnek olarak hazırladım.','<strong>Founder of OaRist and AI trainer.</strong> I designed and taught the course, and built this site as the example for the class.')}</p>
       <a href="https://oarist.com/" ${ext} class="author-domain">oarist.com</a>
      </div>
    </section>
  </div>
  </div>
  <div class="audit"><div><h3>${tr('Hatalı veri nasıl yakalanıyor?','How does it catch bad data?')}</h3>
  <p>${tr('Eğitim dosyasına üç günün kayıtlarını bilerek iki kez koydum, çünkü iş hayatında bu tür tekrarlar hiçbir uyarı vermeden rapora karışabiliyor. İBB’nin yayımladığı dosyalarda bu tekrarlar yok.','I deliberately entered three days twice in the training file, because at work duplicates like these can slip into a report without any warning. The city’s original files don’t contain them.')}</p>
  <p>${tr('“Tekrarları ayıkla” seçeneğini kapattığınızda toplamın nasıl değiştiğini görebilirsiniz. Platform bu farkı kendisi yakalıyor ve giderilene kadar raporu yayımlamıyor.','Turn off “Remove duplicates” to see how the total changes. The platform catches the difference on its own and holds the report until it is fixed.')}</p></div>
  <div class="proof"><p>${tr('Eğitim dosyasındaki toplam','Total in the training file')} <strong>${fmt(667477327)}</strong></p>
  <label><input id="audit-switch" type="checkbox" role="switch" checked> ${tr('Tekrarları ayıkla','Remove duplicates')}</label>
  <output id="audit-result"></output><div id="audit-state" role="status"></div></div></div>
  <div class="refs"><a class="action" href="${repo}" ${ext}>${icon('github',20)}${tr('GitHub · Proje kodu','GitHub · Project code')}</a>
  <a class="link" href="${bootcamp}" ${ext}>${icon('dots',20)}${tr('Tech Istanbul eğitim şablonu','Tech Istanbul starter project')}</a>
  <a class="link" href="${subURL('nasil')}#mimari">${icon('data',18)}${tr('Veri mimarisi','Data architecture')}</a>
  </div></div>
</section>`}
document.title=(atlas?tr('Trafik atlası','Traffic atlas'):tr('İstanbul’un 24 saati','24 hours in Istanbul'))+' · '+tr('İstanbul Mobilite Veri Platformu','Istanbul Mobility Data Platform')
$('#app').innerHTML=header()+`<main id="icerik">${atlas?atlasView()+bridgesView():cover()+transport()+railway()+stories()+bridgesView()+dataView()+architecture()+about()}</main>`+footer()
initNav()
document.addEventListener('click',e=>{
    const b=e.target.closest('[data-line]')
    if(b)selectLine(route(b.dataset.line),null,true)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')stopPlay()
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
