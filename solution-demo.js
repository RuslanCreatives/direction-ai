(() => {
  if (!('IntersectionObserver' in window)) return;

  // Each illustration plays on arrival and remains on its completed state.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('story-running');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.3 });

  document.querySelectorAll('.scene-stage').forEach(stage => observer.observe(stage));
})();
