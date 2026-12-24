/* Desenha as caixas de presente em SVG dentro de cada [data-caixa] */
(function () {
  var CORES = {
    vermelha: { frente: '#c4232f', lado: '#9d1723', tampa: '#d8323e', fita: '#ffcb3d', sombra: '#e0a812' },
    verde: { frente: '#02915a', lado: '#026e45', tampa: '#02a863', fita: '#ffffff', sombra: '#cfe3d8' },
    azul: { frente: '#1a4bb0', lado: '#0f3382', tampa: '#2a5fce', fita: '#ffcb3d', sombra: '#e0a812' }
  };
  // Cada caixa tem sua figura geométrica
  var FIGURAS = {
    vermelha: '<path d="M0-8 8 6H-8Z"/>',
    verde: '<circle r="7"/>',
    azul: '<rect x="-6.5" y="-6.5" width="13" height="13"/>'
  };
  function estampa(cor) {
    var s = '';
    [[42, 118], [66, 142], [42, 166], [66, 190], [122, 118], [122, 166], [140, 142], [140, 190]].forEach(function (p) {
      s += '<g transform="translate(' + p + ')">' + FIGURAS[cor] + '</g>';
    });
    return '<g fill="#fff" opacity=".2">' + s + '</g>';
  }
  document.querySelectorAll('[data-caixa]').forEach(function (el) {
    var cor = el.dataset.caixa, c = CORES[cor];
    el.innerHTML =
      '<svg class="caixa__svg" viewBox="0 0 200 214" aria-hidden="true" focusable="false">' +
      '<ellipse cx="100" cy="206" rx="86" ry="7" fill="#042772" opacity=".16"/>' +
      '<defs><linearGradient id="luz-' + cor + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd55e"/><stop offset="1" stop-color="#ffd55e" stop-opacity="0"/></linearGradient></defs>' +
      '<path class="caixa__luz" d="M34 98 L-6 -40 H206 L166 98Z" fill="url(#luz-' + cor + ')"/>' +
      '<rect x="26" y="92" width="148" height="112" rx="5" fill="' + c.frente + '"/>' +
      '<path d="M152 92h17a5 5 0 0 1 5 5v102a5 5 0 0 1-5 5h-17Z" fill="' + c.lado + '"/>' + estampa(cor) +
      '<rect x="84" y="92" width="26" height="112" fill="' + c.fita + '"/><rect x="104" y="92" width="6" height="112" fill="' + c.sombra + '"/>' +
      '<path class="caixa__fundo" d="M26 92h148v9H26Z" fill="#000" opacity=".35"/>' +
      '<g class="caixa__tampa"><rect x="16" y="66" width="168" height="32" rx="6" fill="' + c.tampa + '"/>' +
      '<path d="M158 66h20a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6h-20Z" fill="' + c.lado + '" opacity=".55"/>' +
      '<rect x="84" y="66" width="26" height="32" fill="' + c.fita + '"/><rect x="104" y="66" width="6" height="32" fill="' + c.sombra + '"/>' +
      '<g fill="' + c.fita + '" stroke="' + c.sombra + '" stroke-width="3" stroke-linejoin="round">' +
      '<path d="M97 62C80 22 40 22 44 46c3 16 34 18 53 16Z"/><path d="M97 62c17-40 57-40 53-16-3 16-34 18-53 16Z"/>' +
      '<rect x="85" y="50" width="24" height="19" rx="6"/></g></g></svg>';
  });
})();
