// A directory URL is served as index.html over HTTP; file previews need the filename.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.href);
    if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
      url.pathname += 'index.html';
      link.href = url.href;
    }
  });
}
