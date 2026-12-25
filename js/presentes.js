/* Página Presentes de Natal: abrir a caixa, comemorar e levar ao presente */
(function () {
  var festa = document.getElementById('festa');
  var confete = document.getElementById('festaConfete');
  var parado = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SINAIS = ['+', '−', '×', '÷', '=', 'π', '√', '%'];
  var TONS = ['#c4232f', '#02a25e', '#1a4bb0', '#d99a00'];
  var ocupado = false;

  // Caixas já abertas ficam guardadas neste navegador, para continuarem abertas na próxima visita
  var CHAVE = 'presentes-abertos';
  function lerAbertas() { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) { return []; } }
  function guardar(cor) {
    var l = lerAbertas();
    if (l.indexOf(cor) < 0) l.push(cor);
    try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (e) { /* navegador sem armazenamento: vale só nesta visita */ }
  }

  // Sinais de Matemática saltando no lugar de confete
  function jogar(alvo, quantos, alcance) {
    if (parado.matches) return;
    for (var i = 0; i < quantos; i++) {
      var s = document.createElement('span');
      var ang = -Math.PI / 2 + (Math.random() - .5) * 2.4, d = alcance * (.55 + Math.random() * .6);
      s.className = 'sinal';
      s.textContent = SINAIS[i % SINAIS.length];
      s.style.color = TONS[i % TONS.length];
      s.style.setProperty('--x', Math.cos(ang) * d + 'px');
      s.style.setProperty('--y', Math.sin(ang) * d + 'px');
      s.style.setProperty('--g', (Math.random() * 540 - 270) + 'deg');
      s.style.animationDelay = Math.random() * .15 + 's';
      s.addEventListener('animationend', function () { this.remove(); });
      alvo.appendChild(s);
    }
  }

  function comemorar(caixa) {
    document.getElementById('festaNome').textContent = caixa.dataset.nome;
    document.getElementById('festaLink').href = caixa.dataset.url;
    festa.dataset.cor = caixa.dataset.caixa;
    festa.showModal();
    document.getElementById('festaLink').focus();
    confete.textContent = '';
    jogar(confete, 26, 300);
    ocupado = false;
  }

  document.getElementById('caixas').addEventListener('click', function (e) {
    var caixa = e.target.closest('.caixa');
    if (!caixa || ocupado) return;
    // Já aberta: vai direto às informações do presente
    if (caixa.classList.contains('aberta')) { location.href = caixa.dataset.url; return; }
    ocupado = true;
    if (parado.matches) {
      marcar(caixa); comemorar(caixa); return;
    }
    caixa.classList.add('abrindo');
    setTimeout(function () { marcar(caixa); jogar(caixa, 16, 190); }, 520);
    setTimeout(function () { comemorar(caixa); }, 1350);
  });

  function marcar(caixa) {
    caixa.classList.remove('abrindo');
    caixa.classList.add('aberta');
    caixa.setAttribute('aria-label', 'Presente aberto. Ver ' + caixa.dataset.nome);
    caixa.parentNode.querySelector('.presente__nome').textContent = 'Presente aberto';
    guardar(caixa.dataset.caixa);
    caixa.parentNode.querySelector('.presente__link').hidden = false;
  }

  lerAbertas().forEach(function (cor) {
    var c = document.querySelector('.caixa[data-caixa="' + cor + '"]');
    if (c) marcar(c);
  });
  // Ao voltar pelo botão do navegador, a comemoração não reaparece
  window.addEventListener('pageshow', function (e) { if (e.persisted && festa.open) festa.close(); });

  document.getElementById('festaFechar').addEventListener('click', function () { festa.close(); });
  festa.addEventListener('click', function (e) { if (e.target === festa) festa.close(); });
})();
