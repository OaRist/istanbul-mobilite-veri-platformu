'use strict'
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)]
// Both dashboards and the three detailed views use the same masthead.
const innerPage=document.body.dataset.page || ''
const q=new URLSearchParams(location.search), atlas=!innerPage && q.get('tasarim')==='atlas'
const en=innerPage ? q.get('lang')==='en' : document.documentElement.lang==='en'
const tr=(a,b)=>en?b:a
document.documentElement.lang=en?'en':'tr'
const rootURL=tr('./','en.html')
const home=innerPage ? rootURL : '?tasarim=vapur',mapLink=(innerPage ? rootURL : '')+'?tasarim=atlas'
const subURL=key=>key+'.html'+(en?'?lang=en':'')
const homeAnchor=id=>(innerPage || atlas ? rootURL : '')+'#'+id
const repo='https://github.com/OaRist/istanbul-mobilite-veri-platformu',personal='https://www.linkedin.com/in/ermanergec'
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

const links=[
 [home,tr('Şehir','City'),'city'],
 [subURL('kesfet'),tr('Keşfet','Explore'),'kesfet'],
 [mapLink,tr('Trafik atlası','Traffic atlas'),'atlas'],
 [subURL('veri'),tr('Veri','Data'),'veri'],
 [subURL('nasil'),tr('Nasıl yapıldı?','How it works'),'nasil'],
 [homeAnchor('proje'),tr('Proje ve eğitim','Project & course'),'proje']
]
const ext='target="_blank" rel="noopener"'
function header(){return `<a class="skip" href="#icerik">${tr('İçeriğe geç','Skip to content')}</a><header><div class="wrap mast">${logo()}
    <nav id="nav" aria-label="${tr('Ana menü','Main menu')}">${links.map(([url,label,key])=>
      `<a ${!innerPage && (key==='city'||key==='atlas')?'data-clock ':''}data-section="${key}" href="${url}">${label}</a>`).join('')}</nav>
    <div class="utilities"><div class="lang">${['TR','EN'].map((l,i)=>`<a data-locale="${l}" lang="${l.toLowerCase()}" aria-label="${i?'English':'Türkçe'}" ${!!i===en?'aria-current="true"':''}>${l}</a>`).join('<span>/</span>')}</div>
    <a href="${repo}" ${ext} class="git" aria-label="GitHub">${icon('github',22)}</a>
    <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="${tr('Menü','Menu')}">${icon('menu',25)}</button></div></div></header>`}
function footer(){return `<footer><div class="wrap"><div class="topline">${logo()}
  <div><a href="https://oarist.com/" ${ext}>OaRist</a><a href="${personal}" ${ext}>LinkedIn</a><a href="${repo}" ${ext}>GitHub</a></div></div>
  <div class="foot-nav"><a href="${homeAnchor('hatlar')}">${tr('Hatlar ve istasyonlar','Lines and stations')}</a><a href="${homeAnchor('kopruler')}">${tr('Köprüler','Bridges')}</a><a href="${subURL('kesfet')}">${tr('Keşfet','Explore')}</a><a href="${subURL('veri')}">${tr('Veri setleri','Datasets')}</a><a href="${subURL('nasil')}">${tr('Nasıl yapıldı?','How it works')}</a><a href="${homeAnchor('proje')}">Tech Istanbul Data Engineering Bootcamp</a></div>
  <div class="foot"><span>${tr('Kaynak','Source')} · <a ${ext} href="https://data.ibb.gov.tr/">${tr('İBB Açık Veri Portalı','İBB Open Data Portal')}</a> · ${tr('İBB Açık Veri Lisansı','İBB Open Data Licence')}</span><span>${tr('Tüm ölçümler 2024’e ait.','All readings are from 2024.')} · <button type="button" class="cerez-ac" data-cerez-ac>${tr('Çerez tercihi','Cookie preferences')}</button></span></div>${innerPage?'<div id="aktarim" class="last-refresh"></div>':''}</div></footer>`}
function langLinks(){
  const key=innerPage || (atlas?'atlas':location.hash==='#proje'?'proje':'city')
  $$('nav [data-section]').forEach(a=>{
    if(a.dataset.section===key) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  $$('[data-locale]').forEach(el=>{
    const u=new URL(location.href)
    u.searchParams.delete('lang')
    if(innerPage){
      if(el.dataset.locale==='EN') u.searchParams.set('lang','en')
      el.href=u.href
      return
    }
    el.href=new URL((el.dataset.locale==='EN'?'en.html':'./')+u.search+u.hash,u).href
  })
}
const setOpen=on=>{$('#nav').classList.toggle('shown',on);$('#menu').setAttribute('aria-expanded',on);$('#menu').innerHTML=icon(on?'close':'menu',25)}
function initNav(){
  langLinks()
  addEventListener('hashchange',langLinks)
  const nav=$('#nav'),menu=$('#menu')
  menu.onclick=()=>setOpen(!nav.classList.contains('shown'))
  document.addEventListener('click',e=>{
    if(!e.composedPath().includes(menu) && nav.classList.contains('shown'))setOpen(false)
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('shown')){setOpen(false);menu.focus()}
  })
}
