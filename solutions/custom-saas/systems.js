(()=>{
const tabs=[...document.querySelectorAll('.switcher button')],board=document.getElementById('board'),action=document.getElementById('doit');
const views=[
['Сделки','Клиент','Сумма','Этап',[['Альта','320 000 ₽','Ждём ответ'],['Вектор','184 000 ₽','Согласование'],['Маяк','96 000 ₽','Счёт отправлен']],'ИИ нашёл в письме от «Альты» просьбу перезвонить завтра до обеда. У менеджера нет напоминания.','Поставить задачу','Звонок в 10:00','У менеджера появилась задача на завтра, 10:00. Письмо прикреплено к сделке.'],
['План отгрузок','Заказ','Отгрузка','Готовность',[['№ 1048','Сегодня','Не хватает 8 шт.'],['№ 1049','Сегодня','На сборке'],['№ 1050','Завтра','В резерве']],'Для заказа № 1048 нужно 20 штук. На основном складе есть 12, на соседнем свободны ещё 8. Перемещение займёт час.','Запросить перемещение','Запрошено 8 шт.','Соседний склад получил задание на перемещение 8 штук. Заказ останется на контроле до приёмки.'],
['Обращения','Тема','Ответ до','Статус',[['Нет доступа','10:30','Без исполнителя'],['Возврат','11:00','В работе'],['Замена товара','12:15','В работе']],'ИИ определил тему обращения и нашёл свободного специалиста по доступам. Мария уже работала с этим клиентом.','Назначить Марию','В работе','Мария получила обращение и историю переписки. Руководитель видит, кто отвечает за заявку.']
];
let active=0;const completed=[false,false,false];
function show(i){
 active=i;tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));
 const [title,a,b,c,rows,note,cmd,next,result]=views[i],done=completed[i];
 board.innerHTML='<h3>'+title+'</h3><table><thead><tr><th>'+a+'</th><th>'+b+'</th><th>'+c+'</th></tr></thead><tbody>'+rows.map(([x,y,z],j)=>'<tr><td>'+x+'</td><td>'+y+'</td><td><span>'+(j===0&&done?next:z)+'</span></td></tr>').join('')+'</tbody></table><div class="notice"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="/logos/solution-icons.svg?v=tasks#'+(done?'invoice-check':i===1?'truck':'robot')+'"/></svg><span>'+(done?result:note)+'</span></div>';
 action.textContent=done?'Повторить пример':cmd;
}
tabs.forEach((t,i)=>t.onclick=()=>show(i));
action.onclick=()=>{completed[active]=!completed[active];show(active)};show(0)
})();

;(()=>{
const drawing=document.getElementById('drawing'),modes=[...document.querySelectorAll('.modes button')];
let after=false;
const defs='<defs><linearGradient id="bpRose" x2="1" y2="1"><stop stop-color="#fbe2f1"/><stop offset="1" stop-color="#eee5f8"/></linearGradient><marker id="bpArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#665766"/></marker></defs>';
function render(){
const narrow=drawing.clientWidth<610;
const w=narrow?340:760,h=narrow?496:326;
let svg=defs;
function label(x,y,str,cls=''){
 const lines=str.split('|');svg+='<text class="'+cls+'" text-anchor="middle" x="'+x+'" y="'+y+'">'+lines.map((line,i)=>'<tspan x="'+x+'" y="'+(y+5+(i-(lines.length-1)/2)*17)+'">'+line+'</tspan>').join('')+'</text>'
}
function task(x,y,width,str,accent=false){
 svg+='<rect class="work '+(accent?'changed':'')+'" x="'+(x-width/2)+'" y="'+(y-28)+'" width="'+width+'" height="56" rx="10"/>';label(x,y,str)
}
function event(x,y,end=false){svg+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="white" stroke="#443c47" stroke-width="'+(end?3.7:1.6)+'"/>'}
function flow(d){svg+='<path class="flow" d="'+d+'"/>'}
function gateway(x,y){svg+='<g transform="translate('+x+' '+y+')"><path d="M0 -22 L22 0 L0 22 L-22 0Z" class="work changed"/><path d="M-6 -6L6 6M6 -6L-6 6" stroke="#573951" stroke-width="2.5"/></g>'}
if(!narrow){
 svg+='<path d="M0 109H760 M0 217H760 M112 0V326" fill="none" stroke="#e5dfe7" stroke-width="1"/>';
 label(56,54,after?'Система':'Менеджер','role');label(56,163,'Бухгалтер','role');label(56,271,'Склад','role');
 event(165,54);label(166,86,'Оплата','role');flow('M178 54H214');
 if(!after){
 task(290,54,150,'Запросить|подтверждение');flow('M290 82V134');
 task(290,163,150,'Сверить платёж|с договором',true);flow('M365 163H419');
 task(492,163,144,'Подтвердить|оплату',true);flow('M492 135V83');
 task(492,54,144,'Дать задание|складу');flow('M564 54H635V242');
 }else{
 task(290,54,150,'Сверить платёж|с договором',true);flow('M365 54H434');gateway(457,54);label(457,18,'Условия выполнены?','role');
 flow('M479 54H553');label(513,42,'Да','role');task(635,54,162,'Дать задание|складу',true);flow('M635 82V242');
 flow('M457 76V134');label(479,99,'Нет','role');task(457,163,160,'Разобрать|расхождение');flow('M377 163H290V83');
 }
 task(635,271,140,'Начать сборку');flow('M705 271H721');event(736,271,true);
}else{
 event(170,27);label(220,27,'Оплата','role');flow('M170 40V74');
 if(!after){
 const rows=[['Менеджер','Запросить подтверждение'],['Бухгалтер','Сверить платёж с договором'],['Бухгалтер','Подтвердить оплату'],['Менеджер','Дать задание складу'],['Склад','Начать сборку']];
 rows.forEach(([who,what],i)=>{const y=103+80*i;task(170,y,252,'',i===1||i===2);label(170,y-10,who,'role');label(170,y+10,what);flow('M170 '+(y+28)+'V'+(i===4?455:y+51))});event(170,468,true)
 }else{
 task(170,103,222,'',true);label(170,93,'Система','role');label(170,113,'Сверить платёж с договором');
 flow('M170 131V190');gateway(170,213);label(99,164,'Условия|выполнены?','role');
 flow('M148 213H85V283');label(105,200,'Да','role');flow('M192 213H251V283');label(233,200,'Нет','role');
 task(85,312,148,'',true);label(85,297,'Система','role');label(85,320,'Дать задание|складу');
 task(251,312,144,'');label(251,297,'Бухгалтер','role');label(251,320,'Разобрать|расхождение');
 flow('M323 312H332V103H282');flow('M85 340V373');task(85,402,148,'');label(85,392,'Склад','role');label(85,412,'Начать сборку');flow('M85 430V446');event(85,460,true)
 }
}
drawing.innerHTML='<svg role="img" aria-label="'+(after?'Система сверяет оплату. При расхождении бухгалтер выясняет причину, затем система повторяет проверку. Если условия выполнены, склад начинает сборку.':'Менеджер запрашивает подтверждение. Бухгалтер сверяет платёж с договором и подтверждает оплату. Менеджер даёт задание складу, и склад начинает сборку.')+'" viewBox="0 0 '+w+' '+h+'">'+svg+'</svg>';
}
function change(i){
 after=!!i;modes.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 document.getElementById('interpret').innerHTML=after?'<strong>Бухгалтер проверяет только расхождения</strong>Если платёж соответствует договору, склад сразу получает задание. Если сумма не совпала, бухгалтер выясняет причину, а система повторяет проверку.':'<strong>Каждый заказ ждёт ручной проверки</strong>Даже когда сумма совпадает с договором, менеджер запрашивает подтверждение у бухгалтера и вручную передаёт заказ на склад.';
 render();
}
modes.forEach((b,i)=>b.onclick=()=>change(i));change(0);
let previous=0;new ResizeObserver(()=>{if(previous!==drawing.clientWidth){previous=drawing.clientWidth;render()}}).observe(drawing);
})();

;(()=>{
const examples=[
  ["От оплаты до сборки", "Когда в 1С появляются данные об оплате, система сверяет сумму с договором. Если условия выполнены, в CRM меняется статус заказа, а склад получает задание на сборку."],
  ["Из сделки в заказ", "Менеджер согласовал заказ с клиентом в Битрикс24. Система передаёт товары, цены и реквизиты в 1С, а номер заказа возвращает в карточку сделки."],
  ["Остатки в карточке сделки", "Менеджер выбирает товар в amoCRM и сразу видит, сколько единиц свободно на каждом складе. Данные поступают из учётной системы."],
  ["От отгрузки до уведомления", "Когда склад оформляет отгрузку в МойСклад, в личном кабинете клиента появляются дата отправки и состав партии. Клиент видит, что ещё осталось получить."],
  ["Статус обращения для клиента", "Клиент оставляет заявку в личном кабинете. Она попадает в Naumen Service Desk, а ответ специалиста и новый статус возвращаются в личный кабинет."],
  ["Из поддержки в разработку", "Специалист поддержки подтверждает ошибку. В Jira создаётся задача с описанием и вложениями. Когда разработчик её закрывает, специалист получает уведомление и может ответить клиенту."],
  ["Подписанные документы в учёте", "Когда контрагент подписывает документ в Диадоке, статус обновляется в учётной системе. Бухгалтер видит, по каким поставкам ещё нужно запросить подпись."],
  ["Счёт на согласование", "Входящий счёт из СБИС попадает в систему закупок. Она находит заказ по номеру, сверяет сумму и направляет счёт на согласование ответственному за закупку."],
  ["Уведомление о задержке", "Если заказ рискует сорвать срок отгрузки, руководитель получает в Telegram уведомление со ссылкой на заказ. В системе он видит причину задержки и ответственного сотрудника."]];
const options=[...document.querySelectorAll('.partners button')],out=document.getElementById('linkExample');
options.forEach((button,index)=>button.addEventListener('click',()=>{
 options.forEach((item,i)=>item.setAttribute('aria-pressed',index===i));
 out.querySelector('h4').textContent=examples[index][0];
 out.querySelector('p').textContent=examples[index][1];
}));
})();
