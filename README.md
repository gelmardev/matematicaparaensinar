# Matemática para Ensinar

Site em HTML, CSS e JavaScript puro, publicado pelo GitHub Pages em matematicaparaensinar.com.br.

## Desligar o Natal

Abra `js/config.js` e mude:

- `natal: true` para `natal: false`: tira neve, árvore, pisca-pisca e volta às bonecas normais. As melhorias de design continuam.
- `presentesAte: '2027-01-06'`: último dia do resgate. No dia seguinte, a aba, as caixas e os botões de baixar somem sozinhos.
- `presentes: false`: esconde os presentes antes dessa data.

Se mudar a data, atualize também o texto em `produtos.md` (linhas "Aviso"), `index.html` e `presentes.html`.

Os PDFs ficam em `presentes/pdf/`. Quem tiver o link direto consegue baixar enquanto o arquivo existir. Para encerrar de vez, apague os PDFs dessa pasta.

## Adicionar um produto

1. Salve a capa em `imagens/produtos/nome-do-produto.png` (ou crie a pasta `imagens/produtos/nome-do-produto/` com `capa.png`, `imagem-2.png`...).
2. Em `produtos.md`, copie um produto, cole antes de "# Presentes de Natal" e troque os dados:

   ```
   ## 12. Nome do produto
   - Pasta de imagens: imagens/produtos/nome-do-produto/
   - Link de compra: https://pay.hotmart.com/...
   - Público: alunos e professores
   - Categoria: Resumos visuais
   - Boneca: pensando
   - Para o aluno: ...
   - Para o professor: ...

   **Descrição:**
   Texto do produto.
   ```

   - **Público:** `alunos`, `professores` ou `alunos e professores`. As linhas "Para o aluno" e "Para o professor" só são necessárias quando for para ambos.
   - **Categoria:** vira um botão de filtro. Use uma que já existe ou crie outra.
   - **Boneca:** animada, apontando, boiando, comemorando, confiante, confusa, desconfiada, feliz-olhos-fechados, neutra-sorrindo, olhando-lado, pavor, pensando, rindo, surpresa, teve-uma-ideia.
   - Sem link ainda? Escreva `PENDENTE` e o botão mostra "Em breve".
3. Na pasta do site, rode `python tools/gerar_produtos.py`. Ele cria a página, o card, o filtro e o sitemap, e avisa se faltar algo.
4. Publique as mudanças.

Para o gerador criar também as versões leves das imagens, instale uma vez: `python -m pip install pillow`. Sem isso, o site usa a imagem original.

## Onde fica cada coisa

| Arquivo | Para quê |
|---|---|
| `produtos.md` | Todos os textos e links de produtos e presentes |
| `js/config.js` | Liga e desliga o Natal e os presentes |
| `css/style.css`, `css/produto.css` | Design do site |
| `css/presentes.css`, `js/caixa.js`, `js/presentes.js` | Caixas e comemoração |
| `css/natal.css`, `js/natal.js` | Decoração de Natal |
| `produtos/_template.html` | Modelo das páginas de produto e de presente |

Não edite à mão as páginas em `produtos/` e `presentes/`, nem os trechos marcados como gerados: o gerador escreve por cima.
