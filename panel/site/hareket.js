'use strict'

// The two original prints stay in the page as the still version.
// All geometry below is in the coordinates of the respective print.
;(() => {
  if (atlas || !('IntersectionObserver' in window) || !window.matchMedia) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const coast = document.querySelector('.coast')
  const rails = document.querySelector('.rails')
  if (!coast && !rails) return

  const ocean = '0 0 2172 724'
  const street = '0 0 1942 809'
  const svg = (name, box, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="${name}" viewBox="${box}" preserveAspectRatio="none">${body}</svg>`
  const cut = (id,d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`
  const inside = (id,body) => `<g clip-path="url(#${id})">${body}</g>`
  const from = (id,attrs='') => `<use href="#${id}" ${attrs}/>`
  const position = (x,y,w,h) =>
    `left:${100*x/2172}%;top:${100*y/724}%;width:${100*w/2172}%;height:${100*h/724}%`
  const sea = (dx,dy) => from('sea-print',`x="${dx}" y="${dy}"`)

  // A stationary backdrop fills only the narrow areas revealed by motion.
  // Its sun is also used by the night palette, behind the mast and rigging.
  function background() {
    return svg('shore-plate',ocean,`
      <defs>
        <image id="sea-print" href="assets/bogaz.webp" width="2172" height="724"/>
        ${cut('clear-sky','M1160 180h160v84h-160Z M1636 11h286v154h-286Z M1930 106h150v91h-150Z')}
        ${cut('disc','M1436 400L1494 321L1508 208H1568L1571 306L1657 347L1686 347V442H1429L1436 419Z')}
        <clipPath id="sun-edge"><circle cx="1504.5" cy="354.5" r="176.4"/></clipPath>
        <pattern id="sun-ink" width="52" height="61" patternUnits="userSpaceOnUse" viewBox="1444 230 52 61">
          ${from('sea-print')}
        </pattern>
        ${cut('chimney','M1640 362H1705V412L1683 423L1640 396Z')}
        ${cut('foreshore','M1082 469H1101V505L1134 502L1174 497L1223 505L1271 497L1321 492L1399 493V554L1082 550Z')}
        ${cut('distant-bank','M1392 449L1421 434L1452 429L1459 407L1480 405L1488 378L1513 378L1524 408L1540 406L1551 398L1564 405L1572 395L1592 397L1596 412L1614 402L1630 419L1703 409L1708 463L1715 444L1731 446L1738 481L2027 495L2027 531L1394 538Z')}
        ${cut('tail-bank','M1954 499L2012 498L2027 459L2043 462L2075 482L2071 503L2067 516L2050 513L2040 520L2028 529L2029 536L2025 551L2026 577L2021 582L2027 608L2032 633L1956 642Z')}
        ${cut('hull-gap','M1057 542L1093 535L1130 562L1111 627L1089 615Z M1261 518H1320V545H1261Z')}
        ${cut('swell','M1048 643H2040L2018 665L1942 680L1857 689L1718 690L1620 699L1131 711L1048 696Z')}
        <g id="quiet-coast">
          ${from('sea-print')}
          ${inside('clear-sky',sea(1150,0))}
          ${inside('chimney',sea(1070,200))}
          ${inside('disc',inside('sun-edge','<rect x="1410" y="200" width="290" height="245" fill="url(#sun-ink)"/>'))}
          ${inside('distant-bank',`
            <path d="M1387 442L1425 431L1488 424L1537 420L1575 424L1627 415L1660 412L1668 415L1676 411L1686 416L1691 411L1704 417L1740 436L2050 462V556H1387Z" fill="#226276"/>
            <svg x="1385" y="437" width="365" height="103" viewBox="680 534 365 103">${from('sea-print')}</svg>
            <svg x="1749" y="472" width="280" height="70" viewBox="767 530 280 70">${from('sea-print')}</svg>
            <path d="M1628 416L1712 418L1739 470L2027 478V535H1628Z" fill="#27697b" opacity=".55"/>
            <path d="M1610 441Q1650 429 1713 435L1736 441L1770 442" stroke="#255f6c" fill="none" stroke-width="5"/>
          `)}
          ${inside('foreshore',sea(329,-58))}
          ${inside('hull-gap',sea(352,-17))}
          ${inside('tail-bank',`
            ${sea(1043,0)}
            <path d="M1944 454H2087V608L2060 614L2005 633H1944Z" fill="#247487" opacity=".38"/>
            <path d="M2016 479L2022 469L2039 469L2064 494L2075 491V521L2057 514L2040 519L2018 512Z" fill="#337e87" opacity=".58"/>
            <svg x="2009" y="459" width="70" height="37" viewBox="1866 453 70 37">${from('sea-print')}</svg>
          `)}
          ${inside('swell',sea(1047,0))}
        </g>
      </defs>
      ${from('quiet-coast')}`)
  }

  // Foreground, masts, passengers and bow wave travel as one rigid vessel.
  // The lower deck is the original live data layer, not a duplicate.
  function ferry() {
    const rig = 'M1429 441L1524 291L1533 251L1538 286L1649 374 M1469 420L1525 290 M1583 415L1537 289 M1525 280L1517 294'
    const outline = [
      'M1064 547Q1065 540 1085 542L1086 470H1096L1098 499L1094 504V517L1140 521Q1147 516 1142 511Q1146 500 1155 510L1158 522H1164L1168 514Q1174 501 1181 514L1180 523L1202 527L1205 521L1210 523L1218 522Q1226 508 1232 527L1248 530L1250 519L1256 515Q1251 504 1264 506L1274 517L1277 530L1281 530L1285 505Q1288 495 1357 496L1397 498L1402 460L1398 459Q1399 442 1464 438L1464 426Q1454 420 1466 410Q1484 405 1481 428L1479 437L1508 438L1511 413L1493 404L1493 386L1503 384L1515 391L1528 264L1512 265L1513 260L1529 258L1530 243L1525 241L1526 232L1532 230L1532 221H1538L1539 254L1558 253V260L1539 261L1530 437L1539 438L1538 422Q1531 405 1547 408Q1560 412 1551 426L1553 438L1573 441L1572 419Q1563 405 1579 401Q1595 400 1591 424L1590 443L1594 443Q1598 427 1616 431L1624 380Q1624 369 1656 369L1658 366H1673L1674 371Q1696 373 1694 384L1705 484H1718L1716 466Q1703 452 1717 448Q1735 446 1731 467L1730 486Q1878 490 2019 504L2028 462L2033 461L2035 468L2071 486L2066 512L2027 504L2017 546L2023 549L2024 580L2019 582L2020 606L2026 606L2026 619L2030 621L2028 636L2020 653L1995 662L1933 670L1832 676L1745 682L1615 684L1519 673L1389 686L1320 684L1249 665L1154 690L1120 695L1101 641Z',
      'M1045 645L1126 639L1135 660L1164 658L1204 648L1252 635L1315 644L1373 672L1435 662L1510 654L1591 673L1709 655L1843 659L1991 642L2032 625L2068 595L2134 558L2172 555V663L2060 670L1921 680L1732 689L1631 688L1505 682L1392 692L1320 691L1242 680L1130 700L1045 687Z'
    ]
    const ink = svg('ferry-print','1020 202 1152 508',`
      <defs>
        <clipPath id="ferry-outline"><path d="${outline[0]}"/><path d="${outline[1]}"/></clipPath>
        <linearGradient id="boat-paper" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="724">
          <stop offset=".1" stop-color="var(--sky)"/><stop offset=".69" stop-color="var(--sky2)"/>
          <stop offset=".85" stop-color="var(--sky3)"/><stop offset="1" stop-color="var(--sky2)"/>
        </linearGradient>
      </defs>
      <path d="${rig}" stroke="#4b372b" stroke-width="1.65" fill="none"/>
      ${inside('ferry-outline',`
        <g style="isolation:isolate">
          <rect x="1020" y="202" width="1152" height="508" fill="url(#boat-paper)"/>
          ${from('sea-print','class="hull-ink"')}
          <rect class="boat-tint" x="1020" y="202" width="1152" height="508"/>
        </g>`)}`)
    return `<div class="crossing" style="${position(1020,202,1152,508)}"><div class="swell">${ink}</div></div>`
  }

  // Separate shoulders let each gull alternate a shallow downstroke with a long glide.
  function gulls() {
    const birds = [
      {box:[1642,13,274,149], span:1, roots:[.39,.68,.52,.68],
        far:'M1645 134Q1701 90 1752 108L1743 117Q1719 111 1645 135Z',
        near:'M1774 108Q1790 96 1803 65Q1812 45 1901 18L1913 18Q1841 61 1823 89L1798 123Z',
        body:'M1730 131Q1733 123 1741 119Q1744 105 1759 106Q1777 109 1783 100L1796 117Q1811 133 1832 133L1824 151L1804 155L1792 147Q1753 134 1746 128Z'},
      {box:[1168,185,152,75], span:.68, roots:[.36,.69,.48,.7],
        far:'M1171 245Q1199 219 1229 234L1221 240Q1212 232 1171 245Z',
        near:'M1235 234Q1244 224 1252 211Q1257 201 1318 189Q1297 201 1273 211Q1263 219 1250 242Z',
        body:'M1211 246Q1217 231 1234 233L1241 231L1250 241L1269 249L1261 256L1244 253L1221 245Z'},
      {box:[1934,108,141,84], span:.6, roots:[.46,.68,.54,.65],
        far:'M1938 188Q1960 151 2000 164L1992 170Q1975 162 1938 188Z',
        near:'M2004 162Q2012 155 2021 135Q2039 120 2071 113Q2054 129 2037 138L2017 168Z',
        body:'M1985 177Q1992 160 2007 160L2019 168L2034 171L2023 180L2003 177L1994 174Z'}
    ]
    return birds.map(({box,span,roots,far,near,body},i)=>{
      const feather=(part,path,anchor='')=>{
        const id='gull-'+i+'-'+part
        return `<div class="plume ${part}" style="${anchor}">${svg('feathers',box.join(' '),'<defs>'+cut(id,path)+'</defs>'+inside(id,from('sea-print')))}</div>`
      }
      const hinge = j => 'transform-origin:'+roots[j]*100+'% '+roots[j+1]*100+'%'
      return `<div class="seagull gull-${i}" style="${position(...box)};--glide:${12+span*6}s;--beat:${6.1+1.6*i}s;--offset:${-1.45*i}s">
        <div class="bank">${feather('far',far,hinge(0))}${feather('near',near,hinge(2))}${feather('body',body)}</div></div>`
    }).join('')
  }

  // Thin broken strokes follow the existing contours of the woodcut.
  function water() {
    const waves = [
      'M-34 665q38 6 91 1l-28 5Z M161 659l75 1-46 3Z M371 658l38 3 38-3-38 7Z M557 667l45-4 42 4-52-1Z M747 655l58 3-18 3Z M890 664l47-5 33 2-35 2Z M1019 655l24-3 17 1Z',
      'M35 697l107-11 49 5-59-1Z M202 689l51-12 45 11-43-5Z M322 704l56-7 71 5-69 1Z M458 697l100-12 74 10-81-5Z M676 706l82-13 65 9-63-3Z M844 704l66-7 67 11-60-6Z M983 685l55 3 38-8-37 13Z M1148 707l30-6 62-1-41 4Z M1290 693l51 8 54-3-60 8Z M1436 700l47-10 50 8-49-2Z M1621 704l51-8 63 6-60-1Z M1902 701l38-7 58 5-57 1Z M2030 682l98-8-33 6Z',
      'M1056 678l17-6 18-15-12 16Z M1125 692l55-25 38-9-25 11Z M1213 666l42-12 58 22-51-12Z M1311 679l55 6 46-5-39 11Z M1414 680l84-18 53 9-45-3Z M1576 682l79-10 43 3-37 2Z M1729 678l82-10 38 5-46-1Z M1883 668l44-10 75 4-73 3Z M2031 636l28-23 58-4-45 10Z M2072 654l80-7-25 8Z'
    ]
    return waves.map((d,i)=>{
      const foam=i===2
      const where=foam ? 'left:0;top:75.39%;width:100%;height:27.36%' : position(0,585,2172,139)
      const box=foam ? '1020 585 1152 139' : '0 585 2172 139'
      return `<div class="ripple r${i}" style="${where}">${svg('water-ink',box,`<path d="${d}"/>`)}</div>`
    }).join('')
  }

  function tram() {
    // Wheels follow the rails. The trolley pole's shoe follows the overhead wire.
    const car = 'M731 374Q743 355 821 323L833 316L838 307L882 295L884 289L926 281L927 269L992 250L1031 253L1067 244L1067 234L1093 229L1100 218L1099 207L1120 199L1101 178L1093 170L1018 104L1009 105L1002 92L988 94L984 80L995 77L1003 71L1014 73L1029 67L1035 79L1021 86L1112 167L1145 196L1163 196L1171 207L1206 199L1207 193L1236 189L1266 193L1294 186L1297 177L1393 186L1394 204L1499 216L1533 235L1571 256L1583 269L1576 288L1574 302L1575 457L1580 462L1583 475L1578 481L1579 629L1589 636L1591 662L1576 669L1574 702L1532 704L1525 717L1504 718L1490 725L1458 722L1439 709L1357 707L1321 728L1274 726L1245 719L1182 722L1173 714L1158 716Q1146 749 1105 737Q1080 734 1076 713L896 686Q888 711 861 705Q844 704 836 684L793 677L785 662L731 657L732 630L727 625L727 604L734 598L736 389Z'
    const track = svg('tram-street',street,`
      <defs>
        <image id="tram-print" href="assets/tram.webp" width="1942" height="809"/>
        ${cut('coach',car)}
        ${cut('lane','M728 404L733 396L776 417L781 414L804 424L806 551L792 552L725 553Z')}
        ${cut('paving','M722 556L811 548L827 665L793 674L728 665L720 658L724 630Z')}
      </defs>
      ${from('tram-print')}
      <path d="${car}" fill="#fdfdfc" stroke="#fdfdfc" stroke-width="6"/>
      ${inside('lane',`
        <g transform="translate(201 85) scale(.84)">${from('tram-print')}</g>
      `)}
      ${inside('paving',`
        <svg x="720" y="547" width="109" height="130" viewBox="508 678 109 80" preserveAspectRatio="none">${from('tram-print')}</svg>
        <path d="M722 556L814 549M722 565L806 558" stroke="#387384" fill="none" stroke-width="3"/>
      `)}
      <path d="M968 94Q1004 81 1056 65" stroke="#082b42" stroke-width="2.1" fill="none"/>
      <path d="M698 329L932 304" stroke="#3e7480" stroke-width="1.8" fill="none"/>
      <path d="M782 647L1571 667L1567 699L1476 719L1373 730L1318 735L1319 748L1104 739L832 697L821 680L788 673Z" fill="#0b3042"/>
      <path d="M696 648Q783 667 938 680" stroke="#0a293a" stroke-width="9" fill="none"/>
      <path d="M696 647Q783 666 938 679" fill="none" stroke="#e4e5d8" stroke-width="2.4"/>
    `)
    const coach = svg('tram-car','710 50 900 705',`
      <ellipse cx="1136" cy="698" rx="371" ry="20" fill="#062639" opacity=".46" transform="rotate(6 1136 698)"/>
      ${inside('coach',from('tram-print'))}
    `)
    return track+`<div class="tram-ride">${coach}</div>`
  }

  // No frame loop. Animate only transforms and opacity, and stop all clocks
  // when the illustration is outside the viewport or its tab is hidden.
  const scenes = [coast,rails].filter(Boolean)
  const visible = new Set()
  const loaded = new Set()
  let paused = false

  function build(el) {
    if (el === coast) {
      const base = el.querySelector('img')
      base.insertAdjacentHTML('afterend',background())
      el.insertAdjacentHTML('beforeend', ferry()+water()+gulls())
      el.querySelector('.swell').append(el.querySelector('.r2'))
      el.querySelector('#moon-disc').insertAdjacentHTML('beforeend',from('quiet-coast','class="lit-disc" filter="url(#moonlight)"'))
      el.querySelector('.ferry-print').append(el.querySelector('#cabin'))
    } else {
      el.insertAdjacentHTML('beforeend',tram())
    }
    el.classList.add('layered')
    const control = document.createElement('button')
    control.type='button'
    control.className='art-control'
    control.onclick=()=>{paused=!paused; refresh()}
    if (el===coast) document.querySelector('.cover').append(control)
    else el.append(control)
  }

  function refresh() {
    const still = reduced.matches
    for (const el of scenes) {
      if (!still && visible.has(el) && loaded.has(el) && !el.classList.contains('layered')) build(el)
      if (!el.classList.contains('layered')) continue
      if (el===coast) {
        const slot = el.querySelector(still ? '.lights' : '.ferry-print')
        const panes = el.querySelector('#cabin')
        if (panes.parentElement!==slot) slot.append(panes)
      }
      el.classList.toggle('still-art',still)
      el.classList.toggle('in-view',visible.has(el))
      el.classList.toggle('moving',!paused && !still && !document.hidden && visible.has(el))
    }
    for (const button of document.querySelectorAll('.art-control')) {
      const label = paused ? tr('Çizimleri hareketlendir','Play illustrations') : tr('Çizimleri duraklat','Pause illustrations')
      button.hidden=still
      button.title=label
      button.setAttribute('aria-label',label)
      button.innerHTML=icon(paused?'play':'pause',15)
    }
  }
  const watch = new IntersectionObserver(entries=>{
    for (const item of entries) {
      if (item.isIntersecting) visible.add(item.target)
      else visible.delete(item.target)
    }
    refresh()
  })
  for (const el of scenes) {
    const img = el.querySelector('img')
    const ready = () => {if(img.naturalWidth){ loaded.add(el); refresh() }}
    if (img.complete) ready()
    else img.addEventListener('load',ready,{once:true})
    watch.observe(el)
  }
  document.addEventListener('visibilitychange',refresh)
  reduced.addEventListener('change',refresh)
})()
