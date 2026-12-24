/* ===== LIGA E DESLIGA DO SITE =====
   natal: true  = decoração e bonecas de Natal
          false = site normal, com as bonecas de sempre
   presentes:   true = mostra a página Presentes de Natal e os botões de baixar
   presentesAte: último dia do resgate (ano-mês-dia). No dia seguinte tudo some sozinho. */
window.SITE = {
  natal: true,
  presentes: true,
  presentesAte: '2027-01-06'
};

(function () {
  var raiz = document.documentElement, s = window.SITE;
  raiz.classList.add('js');
  if (s.natal) raiz.classList.add('natal');
  s.presentesAbertos = s.presentes && Date.now() <= new Date(s.presentesAte + 'T23:59:59-03:00').getTime();
  if (!s.presentesAbertos) raiz.classList.add('presentes-encerrados');
})();
