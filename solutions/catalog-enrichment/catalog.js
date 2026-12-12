(() => {
  const items=[
  ['Nike Air Jordan 1','AJ1 Red / Black · высокие кроссовки, размер 42 EU',[['Размер','42 EU','Из описания'],['Высота','Высокие','Из описания'],['Застёжка','Шнуровка','По фото'],['Материал верха','—','Уточнить у поставщика']]],
  ['Apple AirPods Max','Silver · over-ear, активное шумоподавление',[['Цвет','Серебристый','По фото'],['Тип','Полноразмерные','Из описания'],['Подавление шума','Активное','Из описания'],['Разъём','—','Уточнить у поставщика']]],
  ['Knoll Saarinen','Executive Conference Chair · кресло для переговорной',[['Назначение','Для переговорной','Из описания'],['Цвет','Красный','По фото'],['Подлокотники','Есть','По фото'],['Обивка','—','Уточнить у поставщика']]]];
  items.push(['','',[['Номер заказа','4812','Из письма'],['Тема','Доставка','Из письма'],['Проблема','Задержка','Из письма'],['Новый срок','—','Уточнить у курьера']]]);
  const tabs = document.querySelectorAll('.pick button');
  const modes = document.querySelectorAll('.compare button');
  const photos = document.querySelectorAll('.photo img');
  let selected = 0;
  let after = true;

  function render() {
    const [title, description, rows] = items[selected];
    document.querySelector('.letter').hidden = !!title;
    document.querySelector('.product').hidden = !title;
    document.querySelector('#model').textContent = title;
    document.querySelector('#desc').textContent = description;
    photos.forEach((photo, i) => photo.hidden = i !== selected);
    tabs.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    modes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === Number(after))));
    document.querySelector('#details').innerHTML = rows.map(([field, value, source]) =>
      `<div><span>${field}</span><strong>${after ? value : '—'}</strong><small>${after ? source : 'Не заполнено'}</small></div>`
    ).join('');
  }

  tabs.forEach((button, i) => button.addEventListener('click', () => {
    selected = i;
    render();
  }));
  modes.forEach((button, i) => button.addEventListener('click', () => {
    after = i === 1;
    render();
  }));
  render();
})();
