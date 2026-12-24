/* Página de produto: galeria e botão fixo (o conteúdo já vem pronto no HTML) */
(function () {
  var mini = document.querySelector('.galeria__mini');
  if (mini) mini.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    document.getElementById('imgPrincipal').src = b.dataset.src;
    mini.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  });

  // O botão fixo só aparece quando nenhum outro botão igual está na tela
  var fixo = document.getElementById('ctaFixo');
  var outros = document.querySelectorAll('#ctaPrincipal .botao, .p-final .botao');
  if (fixo && 'IntersectionObserver' in window) {
    var visiveis = new Set();
    var obs = new IntersectionObserver(function (l) {
      l.forEach(function (x) { visiveis[x.isIntersecting ? 'add' : 'delete'](x.target); });
      fixo.classList.toggle('escondido', visiveis.size > 0);
    });
    outros.forEach(function (o) { obs.observe(o); });
  }
})();
