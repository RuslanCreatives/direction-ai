(() => {
const $=id=>document.getElementById(id);
const icon=name=>'<svg aria-hidden="true"><use href="/logos/solution-icons.svg?v=tasks#'+name+'"/></svg>';
const reports=[
{sources:[['Сайт','1 400 000 ₽'],['Кассы','1 100 000 ₽'],['Маркетплейсы','800 000 ₽']],metric:'Продажи за вычетом возвратов',values:[1800,2100,1950,2550,2500,3000],unit:'тыс. ₽',cols:['Канал','Продажи','Возвраты','Итого'],rows:[['Сайт',1400,100],['Магазины',1100,50],['Маркетплейсы',800,150]],note:'Маркетплейсы дают 24% продаж, но на них приходится половина суммы возвратов.'},
{sources:[['На счета','+2 400 000 ₽'],['В кассы','+850 000 ₽'],['Выплаты','−2 650 000 ₽']],metric:'Чистый денежный поток',values:[280,420,310,560,750,600],unit:'тыс. ₽',cols:['Филиал','Приход','Расход','Разница'],rows:[['Центр',1600,1050],['Север',900,1000],['Юг',750,600]],note:'В филиале «Север» выплаты превысили поступления на 100 тыс. ₽. Два других филиала покрыли разницу.'},
{sources:[['Яндекс Директ','240 000 ₽'],['VK Реклама','120 000 ₽'],['CRM','150 клиентов']],metric:'Стоимость привлечения клиента',values:[3200,2700,2900,2600,3000,2400],unit:'₽',cols:['Канал','Расходы, ₽','Клиенты','₽ / клиент'],rows:[['Поиск',150000,75],['Сети Яндекса',90000,25],['VK',120000,50]],note:'В сетях Яндекса новый клиент обходится в 3 600 ₽. Это в 1,8 раза дороже, чем на поиске.'}
];
const fmt=n=>n.toLocaleString('ru-RU').replace('-','−');
function trend(values,unit,gradient='pink'){
 const months=['Янв','Фев','Мар','Апр','Май','Июн'],lo=Math.min(...values),hi=Math.max(...values);
 const pts=values.map((v,j)=>[50+j*100,70-46*(v-lo)/(hi-lo)]);
 const line=pts.map(p=>p.join(',')).join(' ');
 return '<div class="trend" role="img" aria-label="'+months.map((m,i)=>m+' '+fmt(values[i])+' '+unit).join(', ')+'"><svg viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+gradient+'"  x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e8add2" stop-opacity=".64"/><stop offset="1" stop-color="#efdcf3" stop-opacity=".12"/></linearGradient></defs><path d="M0 24H600M0 54H600M0 84H600" stroke="#e9e3eb" stroke-dasharray="4 5" stroke-width="1"/><polygon points="50,86 '+line+' 550,86" fill="url(#'+gradient+')"/><polyline points="'+line+'" fill="none" stroke="#916184" stroke-width="2.2" vector-effect="non-scaling-stroke"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="5.6" fill="#885879" stroke="white" stroke-width="2"/>').join('')+'</svg><div class="axis">'+months.map((m,i)=>'<span>'+m+'<b>'+fmt(values[i])+'</b></span>').join('')+'</div></div>'
}
$('hero-chart').innerHTML=trend(reports[0].values,reports[0].unit,'hero-pink');
const tabs=[...document.querySelectorAll('.pick button')];
function show(i){
 const r=reports[i],v=r.values,delta=Math.round((v[5]/v[4]-1)*100);
 tabs.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
 $('data').innerHTML=r.sources.map(([a,b])=>'<div><strong>'+a+'</strong><small>'+b+'</small></div>').join('');
 $('news').innerHTML='<div class="headline"><strong>'+r.metric+'</strong><small>Июнь'+'</small></div><div class="stat"><b>'+fmt(i===2?v[5]:v[5]*1000)+' ₽'+'</b><span>'+(delta>0?'+':'')+fmt(delta)+'% к маю</span></div><div class="chart-unit">'+(i===2?'₽ за клиента':'Данные в тыс. ₽')+'</div>'+trend(v,r.unit)+'<table aria-label="'+r.metric+' за июнь, '+r.unit+'"><thead><tr>'+r.cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+r.rows.map(([n,a,b])=>'<tr><td>'+n+'</td><td>'+fmt(a)+'</td><td>'+fmt(b)+'</td><td>'+fmt(i===2?a/b:a-b)+'</td></tr>').join('')+'</tbody></table><div class="summary">'+icon('robot')+'<span>'+r.note+'</span></div>';
}
tabs.forEach((b,i)=>b.onclick=()=>show(i));show(0);
const examples=[
['Продажи','chart','Какие каналы приносят больше валовой прибыли?','Валовая прибыль, тыс. ₽',['Магазины','Сайт','Маркетплейсы'],[820,680,310],'Магазины принесли на 140 тыс. ₽ больше валовой прибыли, чем сайт.','Кассы, отчёты маркетплейсов и себестоимость из 1С'],
['Финансы','invoice-check','Сколько денег нам должны клиенты?','Просроченные платежи, тыс. ₽',['До 7 дней','От 8 до 30 дней','Больше месяца'],[460,320,180],'Всего просрочено 960 тыс. ₽. Из них 180 тыс. ₽ компания ждёт больше месяца.','Счета из 1С и банковские выписки'],
['Маркетинг','tag','Какая реклама окупается с первой покупки?','Валовая прибыль на 1 ₽ рекламы',['Поиск','VK','Баннеры'],[2.4,1.6,0.7],'Баннеры возвращают только 70 копеек валовой прибыли на рубль затрат. Поиск и VK окупаются уже с первой покупки.','Рекламные кабинеты, CRM и учётная система'],
['Закупки','truck','У кого из поставщиков чаще срываются сроки?','Доля поставок с опозданием, %',['Поставщик А','Поставщик Б','Поставщик В'],[24,12,4],'У поставщика А опоздали 6 из 25 поставок. При тех же объёмах у поставщика В опоздала одна.','Заказы поставщикам и акты приёмки'],
['Склад','app','Сколько денег заморожено в запасах?','Товары без продаж более 90 дней, тыс. ₽',['Мебель','Свет','Декор'],[980,410,210],'На складе лежит товар на 1,6 млн ₽ по закупочной цене. Больше половины этой суммы приходится на мебель.','Складские остатки, закупочные цены и продажи'],
['Персонал','suitcase','Где больше всего платят за переработки?','Оплата сверхурочных, тыс. ₽',['Склад','Производство','Доставка'],[240,125,35],'На склад приходится 60% всех выплат за сверхурочную работу.','Табели и расчётные ведомости'],
['Сервис','messages','Почему клиенты просят вернуть деньги?','Заявки на возврат по причинам',['Брак','Не тот товар','Задержка доставки'],[54,32,14],'Из 100 заявок на возврат 32 связаны с ошибками комплектации. ИИ сгруппировал обращения по тексту переписки.','Переписка с поддержкой и заявки на возврат'],
['Производство','page-layout','На каком участке теряем больше всего времени?','Время простоя, ч',['Упаковка','Сборка','Раскрой'],[36,14,10],'На упаковку пришлось 36 из 60 часов простоя. Из них 24 часа линия ждала материалы.','Журналы смен и данные с оборудования']
];
const ring=document.querySelector('.orbit');
const opts=examples.map(([name,id],i)=>{
 const b=document.createElement('button'),angle=i*Math.PI/4;
 b.style.setProperty('--x',50+37*Math.sin(angle)+'%');b.style.setProperty('--y',50-40*Math.cos(angle)+'%');
 b.innerHTML='<span class="nav-solution-icon">'+icon(id)+'</span>'+name;b.setAttribute('aria-controls','example');
 b.onclick=()=>choose(i);ring.append(b);return b;
});
function choose(i){
 opts.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const [name,id,q,measure,labels,values,fact,source]=examples[i];
 $('example').innerHTML='<div class="paper"><div class="idx mono">'+name+' · Июнь</div><h4>'+q+'</h4><div class="comparison"><small>'+measure+'</small>'+labels.map((label,k)=>'<div><div class="headline"><span>'+label+'</span><strong>'+fmt(values[k])+'</strong></div><div class="track"><i style="width:'+values[k]/values[0]*100+'%"></i></div></div>').join('')+'</div><p>'+fact+'</p><small>'+source+'</small></div>';
}
choose(0);
})();
