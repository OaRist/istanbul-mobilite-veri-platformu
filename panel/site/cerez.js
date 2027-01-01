'use strict'
// Çerez onayı: GA4 (oarist.com ile aynı ölçüm kimliği) yalnız "Kabul et" seçildikten sonra yüklenir.
// Tercih bu alan adında localStorage'da "cerez-onayi" adıyla tutulur; altbilgideki "Çerez tercihi" düğmesi alanı yeniden açar.
;(()=>{
  const GA_ID='G-GQ4ZH6EZ2H',KEY='cerez-onayi'
  const en=document.documentElement.lang==='en'
  const t=(a,b)=>en?b:a
  let loaded=false,bar=null
  const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}}
  const load=()=>{
    if(loaded)return
    loaded=true
    window.dataLayer=window.dataLayer||[]
    window.gtag=function(){window.dataLayer.push(arguments)}
    window.gtag('js',new Date())
    window.gtag('config',GA_ID,{cookie_domain:'none'})
    const s=document.createElement('script')
    s.async=true
    s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID
    document.head.appendChild(s)
  }
  const wipe=()=>document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>/^_ga/.test(n))
    .forEach(n=>[location.hostname,''].forEach(d=>{document.cookie=n+'=; Max-Age=0; path=/'+(d?'; domain='+d:'')}))
  const build=()=>{
    bar=document.createElement('div')
    bar.id='cerez'
    bar.setAttribute('role','region')
    bar.setAttribute('aria-label',t('Çerez tercihi','Cookie preferences'))
    bar.hidden=true
    bar.innerHTML=`<p>${t('Bu site, ziyaretleri ölçmek için Google Analytics çerezlerini yalnız onayınızla kullanır. Onaylarsanız ölçüm verileri yurt dışındaki Google sunucularına aktarılır.',
      'This site uses Google Analytics cookies to measure visits only with your consent. If you accept, the measurement data is transferred to Google servers outside Türkiye.')}
      <a href="${t('https://oarist.com/kvkk#cerezler','https://oarist.com/en/privacy#cerezler')}" target="_blank" rel="noopener">${t('KVKK aydınlatma metni','Privacy notice')}</a></p>
      <div class="cerez-secim"><button type="button" data-cerez="kabul">${t('Kabul et','Accept')}</button><button type="button" data-cerez="red">${t('Reddet','Decline')}</button></div>`
    bar.addEventListener('click',e=>{const b=e.target.closest('[data-cerez]');if(b)set(b.dataset.cerez)})
    document.body.appendChild(bar)
  }
  const show=()=>{
    if(!bar)build()
    const v=get()
    bar.querySelectorAll('[data-cerez]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cerez===v)))
    bar.hidden=false
  }
  const set=v=>{
    try{localStorage.setItem(KEY,v)}catch(e){}
    if(bar)bar.hidden=true
    if(v==='kabul'){window['ga-disable-'+GA_ID]=false;load()}
    else if(loaded){window['ga-disable-'+GA_ID]=true;wipe()}
  }
  document.addEventListener('click',e=>{if(e.target.closest('[data-cerez-ac]')){e.preventDefault();show()}})
  const v=get()
  if(v==='kabul')load()
  else if(v!=='red')show()
})()
