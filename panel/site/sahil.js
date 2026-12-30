'use strict'
const bootcamp='https://github.com/veri-muhendisligi-bootcamp/istanbul-mobilite-veri-platformu'
const nParam=(key,limit,def=0)=>{const val=new URLSearchParams(location.search).get(key);return /^\d+$/.test(val||'')&&+val<limit?+val:def}
const spanOf=(n,el)=>Array.from({length:n},(_,i)=>el(i)).join('')
function shareParams(obj){
 const u=new URL(location.href)
 for(const [key,v] of Object.entries(obj)) v==null?u.searchParams.delete(key):u.searchParams.set(key,v)
 if(u.href!==location.href){history.replaceState(null,'',u);langLinks()}
}
function syncTime(){
 for(const a of $$('a[data-clock]')){
    const u=new URL(a.href)
    if(!atlas && u.hash){a.href=u.hash;continue}
    u.searchParams.set('saat',hour);u.searchParams.set('gun',day);a.href=u.href
 }
}
function vessel(){
 // The windows follow the perspective of the ferry drawing. One illuminated pane represents about a thousand ferry trips.
 const panes=[[353,188,16,20],[380,188,16,20],[405,189,16,21],[432,189,16,22],[458,190,17,21],[485,190,16,21],[510,191,16,21],[534,191,16,22],[558,192,13,21],[606,193,13,20],[635,192,16,26],[674,192,18,27],[723,193,16,25],[754,195,15,19],[777,195,14,19],[798,195,13,18],[819,195,13,19],[840,195,12,18],[861,195,12,19],[881,195,12,18],[901,195,11,18],[920,194,11,17],[938,194,10,17]]
 return `<svg class="lights" viewBox="0 0 2172 724" aria-hidden="true">
  <defs>
   <filter id="moonlight" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
   <feColorMatrix type="matrix" values="0 .1 0 0 .92  0 .15 0 0 .85  0 .3 0 0 .61  1.9 -1.9 0 0 -.08"/>
   </filter>
   <clipPath id="solar"><circle cx="1505" cy="355" r="178"/></clipPath>
   <radialGradient id="luna"><stop offset=".69" stop-color="#ffdd91" stop-opacity=".17"/><stop offset="1" stop-color="#fffbe1" stop-opacity="0"/></radialGradient>
   <radialGradient id="halo"><stop stop-color="#ffcd65" stop-opacity=".9"/><stop offset="1" stop-color="#ff9f28" stop-opacity="0"/></radialGradient></defs>
  <g class="evening">
 <circle fill="url(#luna)" cx="1505" cy="355" r="250"/>
 <g id="moon-disc" clip-path="url(#solar)"><image href="assets/bogaz.webp" filter="url(#moonlight)" width="2172" height="724"/></g>
 ${spanOf(135,i=>{let x=340+(93.44*i)%732,y=632-(i*1.1975%1)*(x-310)*.235;return `<rect x="${x}" y="${y}" width="${1.5+i%3}" height="4" fill="#ffde89" opacity="${.45+(i%5)/10}"/>`})}
 ${spanOf(26,i=>`<circle cx="${1733+i*17.5}" cy="${436-i*1.25}" r="${i%4===0?3.1:1.7}" fill="#ffde9b"/>`)}
 </g>
 <g id="cabin" transform="translate(1020,405)">${panes.map(([x,y,w,h],i)=>`<g class="pane" style="transition-delay:${i*9}ms" transform="translate(${x},${y})"><ellipse rx="22" ry="22" fill="url(#halo)" opacity=".52"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="2" fill="#ffb436"/><path d="M${2-w/2} ${2-h/2}h${w-4}v${h*.4}h${4-w}Z" fill="#ffe794"/><path d="M0 ${-h/2}v${h}" stroke="#774014" opacity=".7"/></g>`).join('')}</g>
  <g class="stars">${spanOf(95,i=>`<circle fill="white" cx="${850+(i*83.6)%1322}" cy="${17+(i*i*123)%160}" r="${1+i%4*.42}"/>`)}</g>
 </svg>`
}
function cover(){
 return `<section class="cover"><div class="view"><div class="coast"><img alt="" width="2172" height="724" src="assets/bogaz.webp" fetchpriority="high"><div class="wash"></div>${vessel()}</div></div>
 <div class="wrap"><div class="intro">
 <p class="edition"><span>${tr('Toplu ulaşım','Public transport')}</span>${period}</p>
 <h1>${tr('İstanbul’un<br>24 saati','24 hours<br>in Istanbul')}</h1>
 ${finder('quick-search')}</div></div></section>`
}
function transport(){
 const modes=tr(['Otobüs ve metrobüs','Raylı sistem','Deniz'],['Bus and metrobus','Rail','Ferry'])
 return `<section class="pulse dark" id="saatler" aria-label="${tr('İstanbul’da saatlik ortalama yolculuk sayısı','Average hourly trips in Istanbul')}"><div class="wrap">
 <div class="console"><div class="pulse-time">${playBut('city-play')}<div class="bigtime" id="city-time"></div></div>
 <div class="slider-head"><h2>${tr('Saatlik ortalama','Average trips by hour')}</h2>${choices('city-day',days,day,tr('Gün seçimi','Day type'))}</div>
 <div class="breakdown"><div id="city-count" aria-live="off"></div>
 ${modes.map((name,i)=>`<div class="mode-val">${icon(['bus','rail','ferry'][i],19)}${name}<strong id="mode-${i}"></strong></div>`).join('')}</div>
 <div id="city-chart" class="bars"></div></div>
 <div class="pulse-foot"><button class="how" id="explain">${icon('info',17)}${tr('Bu sayı nasıl hesaplandı?','How was this calculated?')}</button>
 <span id="city-note"></span><span class="lamp-key"><i></i>${tr('Her ışıklı pencere ≈ 1.000 deniz yolculuğu','Each lit window ≈ 1,000 ferry trips')}</span></div>
 </div></section>
 <dialog id="method" aria-labelledby="method-title"><form method="dialog"><button aria-label="${tr('Kapat','Close')}">${icon('close',25)}</button></form><div id="math"></div></dialog>`
}
function sample(){
 return city.gunler.flatMap((v,j)=>!v.ozel&&(v.ad==='Cumartesi'?1:v.ad==='Pazar'?2:0)===day?[[v.gun,...ek.daily[j][hour],total(ek.daily[j][hour])]]:[])
}
function mathView(){
 const rows=sample(),g=rows.length,count=total(rows.map(row=>row[4]))
 const vals=ek.modes.map(m=>fmt(m[day][hour]))
 const v=fmt(citySeries[day][hour]),whichDay=tr(['hafta içi günü','cumartesi','pazar'],['weekdays','Saturdays','Sundays'])[day]
 return `<p class="eyebrow">${days[day]} · ${last(hour)}</p><h2 id="method-title">${v} ${trips}</h2>
 <p>${tr(`2024’ün ilk üç ayında, resmi tatilleri, yarıyıl tatilini ve Ramazan’ı çıkarınca geriye <b>${g} ${whichDay}</b> kalıyor. Bu günlerde ${time(hour)} ile ${time(hour+1)} arasında toplam <b>${fmt(count)}</b> yolculuk yapılmış.`,`After excluding holidays, the school winter break and Ramadan, we have <b>${g} ${whichDay}</b> in the first three months of 2024. On those days, people made <b>${fmt(count)}</b> trips between ${time(hour)} and ${time(hour+1)}.`)}</p>
 <p class="division">${fmt(count)} ÷ ${g} ≈ <b>${v}</b></p>
 <div class="formula">${vals.map((val,k)=>`<p>${tr(['Otobüs ve metrobüs','Raylı sistem','Deniz'],['Bus and metrobus','Rail','Ferry'])[k]} <b>${val}</b></p>`).join('')}<p>${tr('Saatlik ortalama','Hourly average')}<b>${v}</b></p></div>
 <p>${tr('Aynı saat içinde önce otobüse, sonra metroya binerseniz iki yolculuk yapmış sayılırsınız.','Taking a bus and then the metro within that hour counts as two trips.')}</p>
 <button class="link" id="verify-csv">${icon("download",17)}${tr("Gün gün dökümü indir","Download the daily breakdown")} (CSV)</button><br><a class="link" href="#mimari">${icon('dots',18)}${tr('Veri nasıl işlendi?','How was the data processed?')}</a>`
}
function skyline(i){
 const roof=3+i%4,cols=3+i%2
 const win=spanOf(cols,k=>`<path d="M${(k+.5)*28/cols} 7V131" stroke-width="${cols===3?4:3}" stroke-dasharray="2.8 4.5" stroke="currentColor" opacity="${(i*k+2*k+i)%3===1?.34:.72}"/>`)
 return `<svg viewBox="0 0 28 135" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" opacity=".2" d="M0 135V4H${roof}V0h12v4h${16-roof}V135z"/><path d="M.8 135V4.4H${roof}V1h12v3.4h${15.2-roof}V135M1 134h26" fill="none" stroke="currentColor" stroke-width="1.2"/>${win}</svg>`
}
function cityPick(i,push=true){
 hour=i;const a=citySeries[day],v=a[i],f=ek.modes[2][day][i]
 $('#city-time').textContent=time(i);$('#city-count').innerHTML=`<strong>${fmt(v)}</strong> ${trips}`
 ek.modes.forEach((m,k)=>$('#mode-'+k).textContent=fmt(m[day][i]))
 $$('.pane').forEach((b,j)=>b.classList.toggle('on',j<Math.round(f/1000)))
 const scene=i<=4||i>=21?'night':i===5||i===20?'blue':i===6||i===19?'sunset':i===7||i===18?'gold':i<=9||i===17?'morning':'day'
 document.documentElement.dataset.sky=scene
 pickBar($('#city-chart'),i);syncTime()
 if(push){
    shareParams({saat:hour,gun:day})
    bridgeHour=hour;bridgeDay=day;syncBridge()
    if(current){lineDay=selectedStop?Math.min(day,1):day;lineHour=hour
      $$('#line-day button').forEach((el,k)=>el.setAttribute('aria-pressed',k===lineDay));lineDraw()}
 }
}
function updateCity(push=true){
 const a=citySeries[day]
 bars($('#city-chart'),a,hour,trips,cityPick,cityCap)
 $$('#city-chart i').forEach((el,i)=>{if(a[i]>cityCap*.07)el.innerHTML=skyline(i);else el.className='quiet'})
 $('#city-note').textContent=tr('En yoğun saat','Peak hour')+' '+last(peak(a))+' · '+fmt(a[peak(a)])+' '+trips
 cityPick(hour,push)
}

function stories(){
 return `<section class="stories" id="bulgular"><div class="wrap"><div class="storyHead"><p class="eyebrow">${period}</p>
 ${choices('which-story',tr(['Maç günleri','İftar saati'],['Match days','Iftar time']),0,tr('Karşılaştırma','Comparison'))}</div>
 <div id="story-space"></div></div></section>`
}
function showStory(k){
 const match=!k,d=city.gunler,s=stationDaily.M2.Seyrantepe,game=i=>ek.games.includes(d[i].gun),{once,ramazan}=city.ramazan
 const plain=s.filter((_,i)=>!game(i)&&!['Cumartesi','Pazar'].includes(d[i].ad)&&!d[i].ozel).sort((a,b)=>a-b)
 const med=(plain[Math.floor((plain.length-1)/2)]+plain[Math.floor(plain.length/2)])/2
 const friday=iso=>fmt(s[d.findIndex(v=>v.gun===iso)])
 const where=match?tr('M2 · Seyrantepe','M2 · Seyrantepe'):tr('İstanbul geneli','Citywide')
 const heading=match?tr('Seyrantepe’de maç var','Match day in Seyrantepe'):tr('İftar saatinde yolculuklar','Around iftar')
 const para=match?tr(
  `1 Mart Cuma günü Seyrantepe’de turnikelerden <b>${friday('2024-03-01')}</b> kez geçildi. Bir hafta sonra, yine cuma günü, bu sayı <b>${friday('2024-03-08')}</b> oldu. O gün Galatasaray’ın kendi sahasında maçı vardı.`,
  `On Friday, 1 March, the turnstiles at Seyrantepe recorded <b>${friday('2024-03-01')}</b> entries. The following Friday the count reached <b>${friday('2024-03-08')}</b>. Galatasaray were playing at home that day.`
 ):tr(
  `Ramazan’dan önce 19.00 ile 20.00 arasında ortalama <b>${fmt(once[19])}</b> yolculuk yapılıyordu. Ramazan’ın ilk üç haftasında sayı <b>${fmt(ramazan[19])}</b> oldu. Saat 17.00 ile 18.00 arasındaysa yolculuk sayısı arttı.`,
  `In the three weeks before Ramadan, people made an average of <b>${fmt(once[19])}</b> trips between 19:00 and 20:00 on weekdays. During the first three weeks of Ramadan that figure nearly halved. At 17:00, trips increased.`
 )
 const legend=match?tr(['Diğer günler','İç saha maçları'],['Other days','Home games']):tr(['19 Şubat – 8 Mart','11 – 29 Mart'],['19 Feb – 8 Mar','11 – 29 Mar'])
 const name=i=>new Intl.DateTimeFormat(en?'en-GB':'tr-TR',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(d[i].gun))
 const caption=i=>match?name(i)+' · '+fmt(s[i])+' '+passes+' · '+legend[+game(i)]:time(i)+' · '+fmt(once[i])+' / '+fmt(ramazan[i])+' '+trips
 const cap=match?Math.max(...s):Math.max(...once,...ramazan)
 const col=(v,c)=>`<i style="height:${Math.max(.7,v/cap*100)}%" class="${c?'mark':''}"></i>`
 const count=match?91:24
 $('#story-space').innerHTML=`<div><h2>${heading}</h2><p>${para}</p>
 <button class="link" id="explore-story">${icon('dots',18)}${match?tr('Seyrantepe’de saatlik geçişler','See hourly entries at Seyrantepe'):tr('İki dönemi indir (CSV)','Download both periods (CSV)') }</button>
 </div><div class="plot"><div class="story-val"><b>${where}</b><output id="read-story"></output></div>
 <div class="stripes ${match?'':'double'}">${spanOf(count,i=>`<button aria-label="${caption(i)}" data-s="${i}" title="${caption(i)}">${match?col(s[i],game(i)):col(once[i],false)+col(ramazan[i],true)}</button>`)}</div>
 <div class="months">${(match?tr(['Ocak','Şubat','Mart'],['January','February','March']):['00','04','08','12','16','20']).map(m=>`<span>${m}</span>`).join('')}</div>
 <div class="story-key"><span>${legend[0]}</span><span>${legend[1]}</span></div>
 <p class="fine">${match?tr(
  `Turuncu çubuklar Galatasaray’ın iç sahada oynadığı ${ek.games.length} maçın günlerini gösteriyor. Maçları, tatilleri ve Ramazan’ı çıkarınca hafta içi günlük geçiş sayısının ortanca değeri ${fmt(med)}.`,
  `Orange bars mark Galatasaray’s ${ek.games.length} home games. The median weekday count was ${fmt(med)} entries, excluding holidays, Ramadan and match days.`
 ):tr('Karşılaştırmada Ramazan’ın ilk üç haftasını ve önceki üç haftayı kullandım. Hafta sonlarını dışarıda bıraktım.','Both periods include weekdays only.')}</p></div>`
 const all=$$('.stripes button')
 function choose(i,focus=false){
    all.forEach((b,j)=>{b.tabIndex=i===j?0:-1;b.setAttribute('aria-pressed',i===j)})
    $('#read-story').textContent=caption(i);if(focus)all[i].focus()
 }
 all.forEach((b,i)=>{
   b.onclick=()=>choose(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)}
   b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose((i+(e.key==='ArrowRight'?1:-1)+count)%count,true)}}
 })
 choose(match?peak(s):19)
 $('#explore-story').onclick=()=>match?selectLine(route('M2'),stations.M2.find(x=>x.a==='Seyrantepe'),true):csv('istanbul-ramazan-2024',[tr('Saat','Hour'),...legend],once.map((v,h)=>[time(h),v,ramazan[h]]))
}
function model(){
 const block=(x,y,z,w=17)=>`<g transform="translate(${x} ${y})"><path d="M0 0l${w} ${w/2}v-${z}l-${w} -${w/2}z" fill="#427181"/><path d="M${w} ${w/2}l${w} -${w/2}v-${z}l-${w} ${w/2}z" fill="#10364d"/><path d="M0 -${z}l${w} -${w/2} ${w} ${w/2} -${w} ${w/2}z" fill="#dbedea"/>${spanOf(Math.floor((z-2)/6),i=>`<path d="M3 -${i*6+4}l${w-6} ${(w-6)/2}" stroke="#ecdb9a" stroke-width="1.7" stroke-dasharray="2 2"/>`)}</g>`
 const surface=(i)=>[
   spanOf(3,j=>`<g transform="translate(${-71+j*23},${-13+j*13})"><rect width="108" height="50" fill="#eef5ee" stroke="#17374c" stroke-width="1.35"/>${spanOf(5,l=>`<path d="M9 ${6+l*9}h88" stroke="#326278" stroke-width="3" stroke-dasharray="${l+3} 3 13 4"/>`)}</g>`),
   `<g stroke="#173e50" stroke-width="1.4">${spanOf(7,j=>`<path d="M-90 ${j*12-22}H90"/>`)}${spanOf(10,j=>`<path d="M${j*20-90} -22v72"/>`)}<path d="M-48 21l15 14 36-33M18 20l14 14L64 0" stroke="#fff" fill="none" stroke-width="5"/></g>`,
   spanOf(7,j=>block(-80+j*23,3,[21,33,17,44,36,52,29][j],9)),
   block(-68,0,20)+block(-43,12,39)+block(-14,3,27)+block(41,11,31)+block(72,-2,18)+`<g stroke="#102e45" stroke-width="3" fill="none"><path d="M-100 5L-12 49L92 -3" stroke-width="5"/><path d="M-76 19V-16M-29 41V-2M33 28V-13M76 7V-24M-99 3L-76 -10Q-56 33 -29 4Q1 50 33 -7Q51 14 76 -18L90 -5" stroke-width="1.8"/></g>`
 ][i]
 return `<svg class="stack" viewBox="0 0 428 453" fill="none" aria-hidden="true"><path d="M41 103V354M379 103V354M211 26V432" stroke="#658797" stroke-dasharray="3 5"/>${spanOf(4,i=>`<g transform="translate(210,${350-i*81})" data-layer="${i}"><g class="plate"><path d="M-169 0L0 77L169 0V9L0 87L-169 9Z" fill="#092a40" stroke="#7492a1"/><path d="M-169 0L0 -77L169 0L0 77Z" fill="${['#eb9a68','#a1d8ce','#f6c563','#c5e4ec'][i]}" stroke="#143045" stroke-width="1.6"/>
 <g transform="${i===0||i===1?'matrix(.94 .42 -.94 .42 10 -4)':'translate(0,-6)'}">${surface(i)}</g>
 <path d="M0 77v9" stroke="#7299a1"/></g></g>`)}</svg>`
}
function architecture(){
 return `<section id="mimari"><div class="wrap engineering"><div class="machine">${model()}</div>
 <div class="machine-copy"><div class="eyebrow">${tr('Veri mühendisliği','Data engineering')}</div><h2>${tr('Veri mimarisi','Data architecture')}</h2>
 ${choices('layers',['Bronze','Silver','Gold',tr('Panel','Dashboard')],1,tr('Veri katmanı','Data layer'))}
 <div id="layer-text" aria-live="polite"></div>
 <a href="${repo}/tree/main/panel" ${ext} class="link">${icon('github',19)}${tr('Panelin kaynak kodu','Dashboard source')}</a></div>
 </div></section>`
}
function drawLayer(i){
 const items=[
 [tr('İBB’den gelen 15 dosya','The city’s 15 files'),tr('Toplu ulaşım için üç, trafik için on iki aylık dosya indirdim. Hepsinin birer kopyasını sakladım. Bir sayı gözüme garip geldiğinde dönüp önce oraya bakıyorum.','I kept the original three monthly files for public transport and twelve for road traffic. If a number looks off, I can check it against the original.'),'bronze.toplu_ulasim','bronze.trafik'],
 [tr('Sirkeci neden dört kez geçiyor?','Why are there four entries for Sirkeci?'),tr('Dosyada SIRKECI-1, SIRKECI-2, SIRKECI-3 ve SIRKECI-4 var. Dördü de aynı istasyonun turnikeleri. Diğer adları da tek tek eşleştirince 337 ismin 272 istasyona ait olduğunu gördüm.','The files list four groups of turnstiles, SIRKECI-1 through SIRKECI-4. I counted all four under Sirkeci. Matching the names across the network brought 337 entries down to 272 stations.'),'silver.toplu_ulasim','silver.gecisler'],
 [tr('M2’de sabah sekiz','The M2 at eight in the morning'),tr(`Hafta içi 08.00 ile 09.00 arasında M2’de ortalama ${fmt(detail.M2.s[0][8])} yolculuk var. Önce her gün için M2’de o saatte yapılan yolculukları topladım. Sonra hafta içi günlerin ortalamasını aldım.`,`On weekdays, people make an average of ${fmt(detail.M2.s[0][8])} trips on the M2 between 08:00 and 09:00. I added up trips for each line and hour, then averaged that hour across weekdays.`),'gold.hat_saatlik','gold.istasyon_saatlik'],
 [tr('Eksik kayıt nasıl fark edilir?','What if a row goes missing?'),tr('Bir hattın bütün yolculukları eksik olsa bile bu grafik çizilir. Yayından önce çalışan 17 testten biri tam da bunun için var. Tablodaki toplamı İBB’nin dosyalarındaki toplamla karşılaştırıyor.','A chart can still look fine when a line is missing. One test checks the trip total against the source. It runs alongside 16 other checks before publication.'),'dbt test','panel/site/veri']
 ][i]
 $$('.stack [data-layer]').forEach((g,j)=>g.classList.toggle('active',j===i))
 $('#layer-text').innerHTML=`<h3>${items[0]}</h3><p>${items[1]}</p><div class="tableset"><code>${items[2]}</code><code>${items[3]}</code></div>`
}
function wire(){
 $('#explain').onclick=()=>{stopPlay();$('#math').innerHTML=mathView();$('#method').showModal();$('#verify-csv').onclick=()=>csv('istanbul-'+days[day]+'-'+hh(hour),tr(['Tarih','Otobüs ve metrobüs','Raylı sistem','Deniz','Toplam'],['Date','Bus and metrobus','Rail','Ferry','Total']),sample());$('#math a').onclick=()=>$('#method').close()}
 $('#method').onclick=e=>{if(e.target===$('#method'))e.target.close()}
 bindChoice('which-story',showStory);showStory(0)
 bindChoice('layers',drawLayer);drawLayer(1)
 $$('.stack [data-layer]').forEach((el,i)=>el.onclick=()=>$$('#layers button')[i].click())
 $('#audit-switch').onchange=toggleCheck
 toggleCheck()
}
function toggleCheck(){
 const real=$('#audit-switch').checked
 $('#audit-result').textContent=fmt(real?644870949:667477327)
 $('#audit-state').textContent=real?tr('Toplam, İBB’nin verisiyle aynı.','The total matches the city’s records.'):tr('22.606.378 yolculuk fazla. Test geçmedi.','The test caught 22,606,378 extra trips.')
 $('#audit-state').classList.toggle('invalid',!real)
}
