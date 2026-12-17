(() => {
  const form = document.getElementById('form');
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('form-status');
  const fields = form.querySelector('.fields');
  const {name, company, contact, task, consent, website} = form.elements;
  let sending = false;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.classList.contains('done')) return;
    const data = {
      name: name.value.trim(),
      company: company.value.trim(),
      contact: contact.value.trim(),
      task: task.value.trim(),
      consent: consent.checked,
      website: website.value
    };
    const hasText = /[\p{L}\p{N}]/u;
    const invalid = [
      [name, data.name, 'Укажите ваше имя.'],
      [company, data.company, 'Укажите название компании.'],
      [contact, hasText.test(data.contact), 'Укажите, как с вами связаться.'],
      [task, hasText.test(data.task), 'Опишите задачу.'],
      [consent, data.consent, 'Подтвердите согласие на обработку персональных данных.']
    ].find(([, valid]) => !valid);
    if (invalid) {
      const [field, , message] = invalid;
      status.textContent = message;
      field.focus();
      return;
    }

    // The deployed handler accepts only task, contact, consent and website.
    const taskHeader = `Имя: ${data.name}\nКомпания: ${data.company}\nЗадача: `;
    const maxTaskLength = task.maxLength - taskHeader.length;
    if (data.task.length > maxTaskLength) {
      status.textContent = `Сократите описание задачи до ${maxTaskLength} символов.`;
      task.focus();
      return;
    }
    const payload = {
      task: taskHeader + data.task,
      contact: data.contact,
      consent: data.consent,
      website: data.website
    };

    sending = true;
    button.disabled = true;
    for (const input of fields.querySelectorAll('textarea,input')) input.disabled = true;
    status.textContent = 'Отправляем заявку…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('/contact.php', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload), signal: controller.signal,
        mode: 'same-origin', credentials: 'omit', redirect: 'error'
      });
      if (response.status === 429) {
        status.textContent = 'Слишком много заявок. Попробуйте ещё раз позже.';
      } else if (response.status === 422) {
        status.textContent = 'Проверьте данные в форме и согласие на обработку персональных данных.';
      } else if (response.ok && (await response.json()).ok === true) {
        form.reset();
        form.classList.add('done');
        form.querySelector('.sent').focus();
      } else {
        throw new Error('No confirmation');
      }
    } catch {
      status.textContent = 'Не удалось подтвердить отправку. Текст сохранён в форме. Попробуйте ещё раз.';
    } finally {
      clearTimeout(timer);
      for (const input of fields.querySelectorAll('textarea,input')) input.disabled = false;
      sending = false;
      button.disabled = form.classList.contains('done');
    }
  });
  button.disabled = false;
})();
