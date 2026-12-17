const preview = document.getElementById('enlarged');
  const panel = preview.querySelector('.pan');
  const fullImage = panel.querySelector('img');

  for (const link of document.querySelectorAll('.frameBtn')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = link.querySelector('img');
      fullImage.src = image.currentSrc || image.src;
      fullImage.alt = image.alt;
      document.getElementById('modal-heading').textContent = link.dataset.title;
      preview.showModal();
      panel.scrollTo(0, 0);
    });
  }

  preview.querySelector('button').addEventListener('click', () => preview.close());
  preview.addEventListener('click', event => {
    if (event.target === preview) preview.close();
  });
