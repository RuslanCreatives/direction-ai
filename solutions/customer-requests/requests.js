document.querySelectorAll('.situations').forEach(group => {
  const buttons = group.querySelectorAll('button');
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(item => {
        const selected = item === button;
        item.setAttribute('aria-pressed', String(selected));
        document.getElementById(item.getAttribute('aria-controls')).setAttribute('aria-hidden', String(!selected));
      });
    });
  });
});
