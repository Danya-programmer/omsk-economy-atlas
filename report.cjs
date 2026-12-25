const {chromium}=require('playwright')
const retail=require('./retail.json')
;(async()=>{
let b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage({viewport:{width:1100,height:1200}})
await p.goto(require('url').pathToFileURL(require('path').resolve('Omsk.html')).href)
await p.waitForSelector('article')
await p.evaluate(retail=>{
const $=s=>document.querySelector(s), a=(i,...indices)=>indices.map(j=>$('#s'+i).querySelectorAll('article')[j].outerHTML).join('')
let sections=[]
const page=(title,body)=>sections.push('<section class="sheet"><div class="top">АТЛАС ЭКОНОМИКИ　 /　 ОМСКАЯ ОБЛАСТЬ <b>2024–2026</b></div><h2>'+title+'</h2><div class="content">'+body+'</div><footer>Региональное исследование　 ·　 Омская область <b>'+String(sections.length+1).padStart(2,'0')+'</b></footer></section>')
page('',$('.hero').outerHTML+$('.metrics').outerHTML+'<h3>Три результата исследования</h3><p><b>Торговля.</b> В 2025 году на районы за пределами Омска пришлось 26,1% продаж продовольствия и 51,4% прироста оборота. Даже при таком росте районов город сохраняет почти три четверти рынка.</p><p><b>Инвестиции.</b> В 2024 году обработка создала 29,6% ВРП. В 2025 году физический объём вложений в неё сократился на 22,8% в наблюдаемом круге предприятий. Для оценки последствий следует отслеживать обновление оборудования и производительность.</p><p><b>Занятость.</b> За 2025 год численность занятых снизилась на 10,2 тыс. человек. Одновременно безработица уменьшилась до 2,9%, поскольку сократилась сама рабочая сила.</p>')
page('Производство и уровень цен',a(0,0,2))
page('Область в экономике Сибири',a(0,1,).concat(a(2,0)))
page('География торговли',a(1,0,2,3))
const rows=retail.slice(1).sort((a,b)=>b[2]-a[2]),f=(n,d=1)=>n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d})
page('Продажи продовольствия по территориям','<p>Оборот в текущих ценах, млн ₽. Доля рассчитана по итогам 2025 года. Омск и Омский район показаны отдельно.</p><table class="all"><tr><th>Территория</th><th>2024</th><th>2025</th><th>Прирост, %</th><th>Доля, %</th></tr>'+[...rows,retail[0]].map(([n,x,y])=>'<tr><td>'+n+'</td><td>'+f(x/1000)+'</td><td>'+f(y/1000)+'</td><td>'+f(100*(y/x-1))+'</td><td>'+f(y/retail[0][2]*100,2)+'</td></tr>').join('')+'</table><p>Омскстат [08, 09]. Итоги рассчитаны до округления.</p>')
page('Инвестиции и работодатели',a(2,1,2))
page('Областной бюджет',a(3,0,1))
page('Доступность общественных услуг',a(3,2,3).split('<div class="tools">')[0]+'</article><aside>Для пространственного анализа нужны адреса и вместимость учреждений, численность населения по возрастам и время в пути. Координаты из OpenStreetMap позволяют определить точки назначения. По ним одним нельзя судить о наличии свободных мест.</aside>')
page('Население и рынок труда',a(4,1,0))
page('Вакансии и зарплаты',a(4,2,3,4))
page('Модель спроса и методика',a(4,6)+a(5,0))
page('Источники и наборы данных','<p>Названия источников открывают соответствующие публикации и базы данных. Номера в скобках связывают расчёты со списком.</p>'+a(5,1)+'<p>Сайт, исходный код и таблицы CSV доступны в <a href="https://github.com/Danya-programmer/omsk-economy-atlas">репозитории исследования</a>.</p>')
document.body.innerHTML=sections.join('')
document.title='Экономика Омской области — аналитический отчёт'
document.querySelectorAll('.geo select').forEach(e=>e.outerHTML='<b>Город Омск</b>')
document.querySelectorAll('.geo p')[0].textContent='Продажи за 2025 год, млрд ₽. Чем темнее район, тем выше оборот. Омск выделен золотым. Карта составлена по данным OpenStreetMap.'
document.querySelectorAll('.sources a').forEach(e=>{e.innerHTML=e.innerHTML.replace('срез за октябрь 2026','сводка площадки')})
},retail)
await p.addStyleTag({content:`
@page{size:A4;margin:0}body{background:white;print-color-adjust:exact;font-size:14px}.sheet{width:793px;height:1121px;display:block;margin:0;padding:40px 49px;position:relative;break-after:page;overflow:hidden}.sheet:last-child{break-after:auto}.top,footer{font-weight:600;display:flex;justify-content:space-between;font-size:11px;letter-spacing:1px;color:#08776d;border-bottom:1px solid #aacdc8;padding-bottom:12px}footer{position:absolute;bottom:26px;left:49px;right:49px;padding:12px 0 0;border:0;border-top:1px solid #aacdc8}h2{font-size:30px;margin:20px 0}article{padding:18px 22px;margin:0 0 17px;border-radius:12px}h3{font-size:21px}p{font-size:14px;line-height:1.55;margin:11px 0}.bars>div{margin:12px 0}.hero{margin:14px 0}.heroMap{left:54%}.intro{width:58%;padding:38px 0 34px 4%}.intro p{font-size:14px;margin:0}h1{font-size:39px}.kicker{font-size:9px}.actions,.toggle,.tools,.foot,.downloads,.credit{display:none}.metrics{grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:20px}.metrics article{padding:10px 15px;margin:0}.metrics strong{font-size:25px;margin:0 0 4px}.metrics span{padding:4px}.geo{display:grid;grid-template-columns:42% 55%;gap:3%;padding:12px}.geo>div:first-child{padding:0}.geo p,.geo td,.geo th{font-size:12px}.scale{margin-bottom:8px}td,th{padding:7px;min-width:0;font-size:12px}td:first-child,th:first-child{min-width:0}.all td{padding:4px 7px;line-height:1.32}.all tr:last-child{font-weight:bold;background:#e6f4f1}.sources{display:block}.sources a{padding:7px 0;font-size:13px}.sources svg{display:none}.trend{margin:10px 0}.trend>div{height:135px}.scroll{overflow:visible}.donutBox{grid-template-columns:36% 1fr}.legend{font-size:14px}
`})
await p.evaluate(async()=>{await document.fonts.ready;for(const c of document.querySelectorAll('.content')){let s=1;while(c.getBoundingClientRect().bottom-c.parentNode.getBoundingClientRect().top>1030&&s>.65)c.style.zoom=(s-=.01)}})
console.log(await p.locator('.content').evaluateAll(cs=>cs.map(c=>[c.style.zoom,c.offsetHeight,c.scrollWidth-c.clientWidth])))
await p.pdf({path:'Omsk-report.pdf',printBackground:true,preferCSSPageSize:true})
}finally{await b.close()}
})()
