
'use strict'
function atlasView(){return `<section id="atlas" aria-labelledby="atlas-heading">
  <div class="atlas-stage"><aside class="tools">
  <div class="eyebrow"><i></i>${tr('İstanbul','Istanbul')} <span>/</span> 2024</div>
  <h1 id="atlas-heading">${tr('Trafik atlası','Traffic atlas')}</h1>
  <p class="atlas-desc">${tr('Haritada bir nokta seçin. Alttaki saatlere dokunarak sabah ve akşam trafiğini karşılaştırabilirsiniz.','Pick a point on the map. Use the hours below to compare the morning and evening rush.')}</p>
  <div class="filter-stack">${choices('map-mode',tr(['Araç sayısı','Hız'],['Vehicle count','Speed']),0,tr('Ölçüm türü','Metric'))}
  ${choices('map-day',week,0,tr('Trafik günü','Day type'))}</div>
  <div class="metric"><div><span id="point-name">${tr('İstanbul geneli','Citywide')}</span><button id="clear-point" aria-label="${tr('Seçimi temizle','Clear selection')}" hidden>${icon('close',19)}</button></div><div class="point-value" id="point-value">…</div><div id="point-caption"></div></div>
  <div id="scale"><div id="scale-colors"></div><div id="scale-labels"></div></div>
  </aside><div class="mapfield">
  <canvas id="geo" tabindex="0" aria-label="${tr('İstanbul trafik haritası. Ok tuşlarıyla kaydırın, artı ve eksi ile yakınlaştırıp uzaklaştırın. Enter ile merkeze en yakın noktayı seçin.','Istanbul traffic map. Use arrow keys to pan, plus and minus to zoom. Enter selects the point nearest the centre.')}"></canvas>
  <div id="map-status" role="status">${tr('Harita hazırlanıyor…','Loading map…')}</div>
  <div class="mode">${choices('perspective',tr(['Düz','Kabartma'],['Flat','Relief']),0,tr('Harita görünümü','Map view'))}</div>
  <div class="map-zoom">${[['zoom-in','plus',tr('Yakınlaştır','Zoom in')],['zoom-out','minus',tr('Uzaklaştır','Zoom out')],['zoom-fit','fit',tr('Tüm noktaları göster','Fit all points')],['zoom-reset','target',tr('Merkeze dön','Reset view')]].map(([id,ic,tip])=>`<button id="${id}" aria-label="${tip}" title="${tip}">${icon(ic,21)}</button>`).join('')}</div>
  <div class="map-credit"><a href="https://www.openstreetmap.org/copyright" ${ext}>© OpenStreetMap ${tr('katkıcıları','contributors')}</a> · <a href="https://github.com/ozanyerli/istanbul-districts-geojson" ${ext}>${tr('İlçe sınırları','Districts')}</a> · <a href="assets/ilce.geojson" download>ODbL</a></div>
  <div id="hover-info" hidden></div></div></div>
  <div class="timeline"><div class="map-clock">${playBut('map-play')}<div><strong id="map-time">${time(18)}</strong><span id="map-dayname">${days[0]}</span></div></div>
  <div id="map-bars" class="bars"></div></div>
  <div class="map-note"><span>${icon('info',17)}${tr('Bu harita 2024’teki ölçümleri gösteriyor.','The map shows traffic recorded in 2024.')}</span><span id="point-count"></span></div>
</section>`}
async function startAtlas(){
  let land,districts,traffic,velocity
  const status=$('#map-status')
  try{[land,districts,traffic,velocity]=await Promise.all(['kara.geojson','ilce.geojson','harita.json','harita_hiz.json'].map(jsonFile))}
  catch(err){
    status.innerHTML=`${tr('Harita verileri yüklenemedi.','Map data unavailable.')} <button class="link">${tr('Tekrar dene','Retry')}</button>`
    $('button',status).onclick=()=>startAtlas();return
  }
  const coords=traffic.nokta,surface=$('#geo'),ctx=surface.getContext('2d'),base=document.createElement('canvas'),bg=base.getContext('2d')
  const frames=[traffic.arac,velocity],mid=a=>{const b=a.filter(x=>x!==null).sort((x,y)=>x-y),i=b.length>>1;return b.length%2?b[i]:(b[i-1]+b[i])/2}
  const typical=frames.map(f=>['ici','sonu'].map(d=>Array.from({length:24},(_,h)=>mid(coords.map((_,i)=>f[d][i*24+h])))))
  const names=[
    ['Beşiktaş',41.048,29.009],['Kadıköy',40.988,29.03],['Bakırköy',40.975,28.872],['Sarıyer',41.164,29.053],['Beykoz',41.124,29.10],['Pendik',40.877,29.235],['Avcılar',40.975,28.723],['Ümraniye',41.027,29.105],['Büyükçekmece',41.021,28.585],['Şile',41.175,29.612],['Silivri',41.073,28.246],['Çatalca',41.144,28.461],['Başakşehir',41.105,28.809],['Tuzla',40.816,29.305],['Arnavutköy',41.186,28.74],['Çekmeköy',41.047,29.193],['Eminönü',41.017,28.971],['Üsküdar',41.025,29.018],['Kartal',40.89,29.19],['Fatih',41.018,28.941],['Taksim',41.037,28.985],['Ataşehir',40.993,29.124],['Maltepe',40.929,29.132],['Bağcılar',41.036,28.856],['Beylikdüzü',41,28.642],['Sancaktepe',41.004,29.23],['Şişli',41.062,28.987]
  ]
  const pal=['#39758e','#57b9c9','#7be2d6','#c7ed9b','#ffdd68','#ffad4d','#ff7849','#ff5b38']
  const bounds=[[0,25,50,100,150,250,400,600],[0,15,25,35,45,60,75,90]]
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
  let mode=nParam('olcum',2),kind=day>0?1:0,h=hour,sel=nParam('nokta',coords.length,-1),angled=nParam('kabartma',2),w=0,height=0,ratio=1,baseScale=1,zoom=1,center=[28.997,41.058],factor=1,sy=1
  let points=[],painted=[],isDirty=false,drag=null,selectedName='',contours=[],mapData,agg
  const currentSeries=()=>sel<0?agg:mapData.slice(sel*24,sel*24+24)
  const pix=(lng,lat)=>[w*.5+(lng-center[0])*factor+(lat-center[1])*sy*angled*.43,height*.51-(lat-center[1])*sy]
  const shape=f=>{
     const path=new Path2D(),polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
     for(const poly of polys)for(const ring of poly){ring.forEach(([x,y],i)=>{let p=pix(x,y);i?path.lineTo(...p):path.moveTo(...p)});path.closePath()}
     return path
  }
  function baseLayer(){
    factor=baseScale*zoom;sy=factor/Math.cos(41*Math.PI/180)*(angled?.77:1)
    bg.setTransform(ratio,0,0,ratio,0,0)
    bg.fillStyle='#07151f';bg.fillRect(0,0,w,height)
    const outline=shape(land.features[0]);bg.lineJoin='round'
    for(const [sz,col] of [[30,'#12314344'],[17,'#12344566'],[6,'#1a425275']]){bg.lineWidth=sz;bg.strokeStyle=col;bg.stroke(outline)}
    if(angled){bg.save();bg.translate(0,7);bg.fillStyle='#102933';bg.fill(outline,'evenodd');bg.restore()}
    bg.fillStyle='#132e3a';bg.fill(outline,'evenodd');bg.strokeStyle='#47707d';bg.lineWidth=1.3;bg.stroke(outline)
    contours=districts.features.map(f=>[shape(f),f.properties.name])
    bg.strokeStyle='#2f4b57';bg.lineWidth=.7;for(let [path] of contours)bg.stroke(path)
    bg.save();bg.clip(outline,'evenodd');bg.fillStyle='#5da6b42e'
    for(let x=1;x<w;x+=5)for(let y=1;y<height;y+=5)bg.fillRect(x,y,.85,.85)
    bg.restore()
    const step=zoom>=3?.025:zoom>=.9?.05:.1
    bg.lineWidth=.7;bg.strokeStyle='#8cc1d318';bg.beginPath()
    for(let i=27.2;i<31;i+=step){bg.moveTo(...pix(i,40));bg.lineTo(...pix(i,42))}
    for(let i=40.2;i<42;i+=step){let y=pix(29,i)[1];bg.moveTo(0,y);bg.lineTo(w,y)}
    bg.stroke()
    bg.textAlign='center';bg.textBaseline='middle';bg.fillStyle='#77a3b6aa';bg.font='400 12px Mono, monospace'
    for(let [name,x,y] of [[tr('MARMARA DENİZİ','SEA OF MARMARA'),28.83,40.886],[tr('KARADENİZ','BLACK SEA'),29.27,41.242]]){
      const [a,b]=pix(x,y);if(a>88&&a<w-88&&b>65&&b<height-36)bg.fillText(name.split('').join(' '),a,b)
    }
    points=coords.map(([lat,lon],i)=>[...pix(lon,lat),i]).filter(([x,y])=>x>=-6&&x<w+6&&y>=-6&&y<height+125).sort((a,b)=>a[1]-b[1])
    draw()
  }
  function draw(){
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.drawImage(base,0,0,w,height);painted=[]
    const scale=clamp(factor/1050,.49,1.8),sticks=[]
    for(const [x,y,i] of points){
      const val=mapData[i*24+h];if(val===null)continue
      let k=bounds[mode].findLastIndex(b=>val>=b),color=pal[mode?7-k:k]
      const amt=val/(mode?130:1030),top=y-(angled?amt*clamp(height*.115,34,80)*Math.sqrt(scale):0)
      const r=clamp((1.32+Math.min(amt,1)*1.9)*Math.sqrt(scale)*(angled?.91:1.37),1,5)
      painted.push([x,y,top,i]);sticks.push([x,y,top,r,color,i])
    }
    ctx.lineCap='round';ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.13
    for(const [x,y,top,r,c] of sticks){ctx.strokeStyle=c;ctx.lineWidth=3.4*r;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,top-.2);ctx.stroke()}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
    for(const [x,y,top,r,c] of sticks){
       if(angled){ctx.strokeStyle=c+'b0';ctx.lineWidth=r*1.22;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,top);ctx.stroke()}
       ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,top,r,0,2*Math.PI);ctx.fill()
    }
    ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#0a1e29ee';ctx.lineJoin='round';ctx.font='700 '+(w<520?12:14)+'px DM, sans-serif'
    const pins=[]
    for(let [name,lat,lon] of names){
      const [x,y]=pix(lon,lat),lw=ctx.measureText(name).width/2
      if(x<lw+12||x>w-lw-12||y<48||y>height-38||(x>w-110&&Math.abs(y-height*.5)<120)||(x>w-205&&y<110)||pins.some(([a,b,z])=>Math.abs(a-x)<lw+z+40&&Math.abs(b-y)<(w>700?53:42)))continue
      pins.push([x,y,lw]);ctx.fillStyle='#f2f8f7';ctx.strokeText(name,x,y+8);ctx.fillText(name,x,y+8)
    }
    if(sel>=0){
      const spot=painted.find(a=>a[3]===sel), [x,y]=spot?[spot[0],spot[2]]:pix(coords[sel][1],coords[sel][0])
      ctx.beginPath();ctx.arc(x,y,9,0,2*Math.PI);ctx.strokeStyle='#0e1f24';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.stroke()
    }
  }
  const hoverInfo=$('#hover-info'),unit=()=>mode?speed:tr('araç','vehicles')
  function district(i){
    const [x,y]=pix(coords[i][1],coords[i][0])
    return contours.find(([p])=>bg.isPointInPath(p,x*ratio,y*ratio,'evenodd'))?.[1]||tr('Ölçüm noktası','Monitoring point')
  }
  function closest(x,y,reach=14){
    let ix=-1,dist=reach*reach
    for(let [u,v,top,id] of painted){const d=(u-x)**2+(top-y)**2;if(d<=dist){ix=id;dist=d}}
    if(ix<0)for(let [u,v,top,id] of painted){const d=(u-x)**2+(clamp(y,top,v)-y)**2;if(d<=dist){ix=id;dist=d}}
    return ix
  }
  function plotHour(newHour){
     h=newHour;hoverInfo.hidden=true
     const v=currentSeries()[h],n=coords.filter((_,j)=>mapData[j*24+h]!==null).length
     $('#map-time').textContent=time(h);$('#map-dayname').textContent=week[kind]
     $('#point-value').innerHTML=`<b>${fmt(v)}</b> <span>${v==null?tr('Veri yok','No data'):unit()}</span>`
     $('#point-count').textContent=fmt(n)+' / '+fmt(coords.length)+tr(' noktada ölçüm var',' points with readings')
     $('#point-name').textContent=sel===-1?tr('İstanbul geneli','Citywide'):selectedName
     $('#clear-point').hidden=sel<0
     $('#point-caption').textContent=sel<0?tr('Ölçüm noktalarının ortanca değeri','Median across monitoring points'):coords[sel].map(x=>x.toFixed(4)+'°').join(' · ')
     pickBar($('#map-bars'),h);if(w)draw()
     hour=h
     if(kind===0)day=0;else if(!day)day=1
     syncTime();shareParams({saat:h,gun:day,nokta:sel===-1?null:sel,olcum:mode||null,kabartma:angled||null})
  }
  function plotSeries(){
     mapData=frames[mode][kind?'sonu':'ici'];agg=typical[mode][kind]
     $('#scale-colors').innerHTML=pal.map((c,i)=>`<i style="background:${mode?pal[7-i]:c}"></i>`).join('')
     $('#scale-labels').innerHTML=bounds[mode].map((b,i)=>`<span>${b}${i===7?'+':''}</span>`).join('')
     bars($('#map-bars'),currentSeries(),h,unit(),plotHour,sel===-1?Math.max(...typical[mode].flat()):0);plotHour(h)
  }
  function selectPt(i){sel=i;selectedName=i<0?'':district(i);plotSeries()}
  function refresh(){
    let rect=surface.getBoundingClientRect()
    w=Math.round(rect.width);height=Math.round(rect.height);if(!w||!height)return
    ratio=clamp(window.devicePixelRatio||1,1,2)
    base.width=surface.width=Math.round(w*ratio);base.height=surface.height=Math.round(height*ratio)
    baseScale=Math.min(height*1.85,w/(w<630?.62:.94));baseLayer()
  }
  function replot(){
    hoverInfo.hidden=true;if(isDirty)return
    isDirty=true;requestAnimationFrame(()=>{isDirty=false;baseLayer()})
  }
  function changeZoom(delta){
    if(sel>=0&&delta>1)center=[coords[sel][1],coords[sel][0]]
    zoom=clamp(zoom*delta,.21,9);replot()
  }
  function pan(a,b){center=[clamp(a,27.96,29.64),clamp(b,40.76,41.35)];replot()}
  surface.onpointerdown=e=>{
    if(e.button!==0)return
    hoverInfo.hidden=true;drag={x:e.offsetX,y:e.offsetY,c:center.slice(),moved:false}
    surface.setPointerCapture(e.pointerId)
  }
  surface.onpointermove=e=>{
    let x=e.offsetX,y=e.offsetY
    if(drag){
       const dx=x-drag.x,dy=y-drag.y
       if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true
       if(drag.moved)pan(drag.c[0]-(dx+dy*angled*.43)/factor,drag.c[1]+dy/sy)
       return
    }
    if(e.pointerType==='touch')return
    let i=closest(x,y,9);surface.style.cursor=i===-1?'grab':'pointer'
    if(i<0){hoverInfo.hidden=true;return}
    hoverInfo.innerHTML=`<b>${esc(district(i))}</b><span>${time(h)} · ${fmt(mapData[i*24+h])} ${unit()}</span>`;hoverInfo.hidden=false
    hoverInfo.style.left=clamp(x+12,5,w-hoverInfo.offsetWidth-5)+'px';hoverInfo.style.top=clamp(y-77,5,height-83)+'px'
  }
  surface.onpointerup=e=>{if(drag&&!drag.moved)selectPt(closest(e.offsetX,e.offsetY,e.pointerType==='touch'?25:14));drag=null}
  surface.onpointercancel=()=>{drag=null};surface.onpointerleave=()=>{hoverInfo.hidden=true}
  surface.ondblclick=()=>changeZoom(1.6)
  surface.onkeydown=e=>{
    let v=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]})[e.key]
    if(v){e.preventDefault();pan(center[0]+v[0]*46/factor,center[1]+v[1]*46/sy)}
    if(e.key==='+'||e.key==='=')changeZoom(1.4)
    if(e.key==='-')changeZoom(1/1.4)
    if(e.key==='Enter')selectPt(closest(w/2,height/2,Infinity))
    if(e.key==='Escape')selectPt(-1)
  }
  $('#zoom-in').onclick=()=>changeZoom(1.48);$('#zoom-out').onclick=()=>changeZoom(1/1.48)
  $('#zoom-reset').onclick=()=>{zoom=1;center=[28.997,41.058];selectPt(-1);replot()}
  $('#zoom-fit').onclick=()=>{zoom=Math.min((w-80)/(angled?1.93:1.68),(height-100)/(angled?.60:.79))/baseScale;center=[28.80,41.054];replot()}
  $('#clear-point').onclick=()=>selectPt(-1)
  $('#map-play').onclick=e=>togglePlay(e.currentTarget,()=>plotHour((h+1)%24))
  bindChoice('map-mode',i=>{mode=i;plotSeries()});bindChoice('map-day',i=>{kind=i;plotSeries()});bindChoice('perspective',i=>{angled=i;replot();shareParams({kabartma:i||null})})
  if(sel>=0)center=[coords[sel][1],coords[sel][0]]
  for(const [id,idx] of [['map-mode',mode],['map-day',kind],['perspective',angled]])$$('#'+id+' button').forEach((btn,k)=>btn.setAttribute('aria-pressed',k===idx))
  plotSeries();refresh();if(sel>=0)selectPt(sel);status.hidden=true
  new ResizeObserver(refresh).observe(surface);document.fonts.ready.then(replot)
}
