/* Compartilhado por todas as páginas: bonecas, imagens ausentes e ano do rodapé */
(function () {
  var natal = document.documentElement.classList.contains('natal');
  var raiz = /\/(produtos|presentes)\/[^/]*$/.test(location.pathname) ? '../' : '';

  // Cada <img data-boneca="nome"> recebe a versão normal ou a de Natal (ver js/config.js).
  // data-boneca-natal="outro-nome" troca a pose só no Natal.
  document.querySelectorAll('img[data-boneca]').forEach(function (img) {
    var nome = (natal && img.dataset.bonecaNatal) || img.dataset.boneca;
    img.addEventListener('error', function () { img.style.display = 'none'; }, { once: true });
    img.src = raiz + 'imagens/leves/' + (natal ? 'boneca-natal/' : 'boneca/') + nome + '.webp';
  });

  // Imagem ausente: espaço reservado discreto
  function reservar(img) {
    var caixa = document.createElement('span');
    caixa.className = 'sem-imagem';
    caixa.textContent = 'Imagem em breve';
    img.replaceWith(caixa);
  }
  document.querySelectorAll('img:not([data-boneca])').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) reservar(img);
    else img.addEventListener('error', function () { reservar(img); }, { once: true });
  });

  document.getElementById('ano').textContent = new Date().getFullYear();
})();
