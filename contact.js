(() => {
  const form = document.getElementById('form');
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('form-status');
  const fields = form.querySelector('.fields');
  let sending = false;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.classList.contains('done')) return;
    for (const field of [form.elements.task, form.elements.contact]) {
      if (!/[\p{L}\p{N}]/u.test(field.value)) {
        status.textContent = 'Опишите задачу и укажите, как с вами связаться.';
        field.focus();
        return;
      }
    }
    const data = {
      task: form.elements.task.value.trim(),
      contact: form.elements.contact.value.trim(),
      consent: form.elements.consent.checked,
      website: form.elements.website.value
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
        body: JSON.stringify(data), signal: controller.signal,
        mode: 'same-origin', credentials: 'omit', redirect: 'error'
      });
      if (response.status === 429) {
        status.textContent = 'Слишком много заявок. Попробуйте ещё раз позже.';
      } else if (response.status === 422) {
        status.textContent = 'Проверьте описание задачи, контакт и согласие на обработку данных.';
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
