#!/usr/bin/env python3
"""Lê produtos.md (única fonte dos dados) e gera:
  - produtos/<produto>.html e presentes/<presente>.html
  - os cards dentro de index.html e as caixas dentro de presentes.html
  - sitemap.xml
  - versões leves das imagens em imagens/leves/ (se o Pillow estiver instalado)

Uso (na raiz do projeto):  python tools/gerar_produtos.py
Também confere imagens, links, PDFs e público, e imprime avisos."""
import hashlib, html, json, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
SITE = 'https://matematicaparaensinar.com.br/'
EXTS = ('.png', '.jpg', '.jpeg', '.webp')
SELOS = {'alunos': 'Para alunos', 'professores': 'Para professores', 'alunos e professores': 'Para alunos e professores'}
CORES = ('vermelha', 'verde', 'azul')
avisos = []


# ---------- utilidades ----------
def ler(c):
    with open(c, encoding='utf-8') as f: return f.read()

def gravar(c, t):
    with open(c, 'w', encoding='utf-8', newline='\n') as f: f.write(t)

def esc(t): return html.escape(t, quote=True)

def titulo(t): return esc(t).replace(' - ', '&nbsp;- ')  # o hífen não começa linha

def inline(t):
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', html.escape(t.strip(), quote=False))


# ---------- imagens leves ----------
class Leves:
    """Cria cópias WebP pequenas. Guarda a impressão digital do original: se ele mudar
    e o Pillow não estiver instalado, a página usa o original em vez da cópia antiga."""
    MANIFESTO = 'imagens/leves/_origem.json'

    def __init__(self):
        try:
            from PIL import Image
            self.Image = Image
        except ImportError:
            self.Image = None
        self.m = json.loads(ler(self.MANIFESTO)) if os.path.isfile(self.MANIFESTO) else {}
        self.faltou = False

    def usar(self, origem, destino, largura):
        """Devolve (caminho, largura, altura) da imagem a usar na página."""
        with open(origem, 'rb') as f: marca = f'{hashlib.sha1(f.read()).hexdigest()}-{largura}'
        reg = self.m.get(destino)
        if reg and reg['marca'] == marca and os.path.isfile(destino):
            return destino, reg['l'], reg['a']
        if not self.Image:
            self.faltou = True
            return origem, None, None
        im = self.Image.open(origem)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if im.width > largura:
            im = im.resize((largura, round(im.height * largura / im.width)), self.Image.LANCZOS)
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        im.save(destino, 'WEBP', quality=84, method=6)
        self.m[destino] = {'marca': marca, 'l': im.width, 'a': im.height}
        return destino, im.width, im.height

    def salvar(self):
        os.makedirs('imagens/leves', exist_ok=True)
        gravar(self.MANIFESTO, json.dumps(self.m, indent=1, sort_keys=True) + '\n')
        if self.faltou:
            avisos.append('Há imagem nova sem versão leve. Instale o Pillow (python -m pip install pillow) e rode de novo. '
                          'O site funciona assim mesmo, com a imagem original.')

leves = Leves()

LARGURA_CAPA = 900  # a mesma em cards e páginas, pois o arquivo leve é um só

def leve(origem, largura):
    base = os.path.splitext(origem.replace('imagens/', '', 1))[0]
    return leves.usar(origem, f'imagens/leves/{base}.webp', largura)

def img(origem, largura, raiz, alt, extra=''):
    c, l, a = leve(origem, largura)
    tam = f' width="{l}" height="{a}"' if l else ''
    return f'<img src="{raiz}{c}" alt="{esc(alt)}"{tam}{extra}>'

def preparar_fixas():
    for pasta, destino in (('imagens/boneca', 'boneca'), ('imagens/boneca/boneca-natal', 'boneca-natal')):
        for a in sorted(os.listdir(pasta)):
            m = re.match(r'boneca-(.+)\.png$', a)
            if m: leves.usar(f'{pasta}/{a}', f'imagens/leves/{destino}/{m[1]}.webp', 440)
    # A pose "apontando" do site tem outro nome entre as de Natal
    leves.usar('imagens/boneca/boneca-natal/boneca-apontando-baixo-esquerda.png', 'imagens/leves/boneca-natal/apontando.webp', 440)
    for origem, larg in (('imagens/logo/logo.png', 160), ('imagens/cursos/obra-em-construcao.png', 1100),
                         ('imagens/professora/professora-sobre.jpeg', 800)):
        leve(origem, larg)


# ---------- leitura do produtos.md ----------
CAMPOS = {'Pasta de imagens': 'pasta', 'Link de compra': 'link', 'Vídeo tutorial': 'video', 'Capa do tutorial': 'capa_tut',
          'Público': 'publico', 'Categoria': 'categoria', 'Boneca': 'boneca', 'Para o aluno': 'aluno',
          'Para o professor': 'professor', 'Resumo': 'resumo', 'Arquivo PDF': 'pdf', 'Cor da caixa': 'cor', 'Aviso': 'aviso'}

def achar_imagens(pasta):
    """Aceita pasta (capa.*, imagem-2.*...) ou arquivo único <pasta>.<ext>."""
    base = pasta.rstrip('/')
    if os.path.isdir(base):
        arqs = sorted((a for a in os.listdir(base) if a.lower().endswith(EXTS)),
                      key=lambda n: (not n.startswith('capa'), [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', n)]))
        return [f'{base}/{a}' for a in arqs]
    return [base + e for e in EXTS if os.path.isfile(base + e)][:1]

def resumir(blocos):
    ps = [html.unescape(re.sub(r'<[^>]+>', '', b['texto'])) for b in blocos if b['tipo'] == 'p']
    if not ps: return ''
    sent = re.split(r'(?<=[.!?])\s+', ps[0])
    t = sent[0]
    for prox in sent[1:] + ps[1:2]:
        if len(t) >= 70 or len(t) + 1 + len(prox) > 180: break
        t += ' ' + prox
    if len(t) > 180: t = t[:180].rsplit(' ', 1)[0].rstrip(' ,;:.–-') + '…'
    return t

def ler_item(parte, presente):
    linhas = parte.split('\n')
    p = dict.fromkeys(CAMPOS.values(), '')
    p.update(nome=linhas[0].strip(), presente=presente)
    blocos, para, lista, em_desc = [], [], [], False

    def fechar():
        if para: blocos.append({'tipo': 'p', 'texto': inline(' '.join(para))}); para.clear()
        if lista: blocos.append({'tipo': 'ul', 'itens': [inline(i) for i in lista]}); lista.clear()

    for ln in linhas[1:]:
        s = ln.strip()
        if s == '---': break
        if not em_desc:
            m = re.match(r'- ([^:]+):\s*(.+)', s)
            if m and m[1] in CAMPOS: p[CAMPOS[m[1]]] = m[2].strip()
            elif m: avisos.append(f'CAMPO DESCONHECIDO em {p["nome"]}: {m[1]}')
            em_desc = s.startswith('**Descrição:**')
            continue
        if not s: fechar(); continue
        if s.startswith('- '):
            if para: fechar()
            lista.append(s[2:]); continue
        m = re.match(r'^\*\*([^*]+)\*\*\s*(.*)$', s)
        if m:
            fechar()
            blocos.append({'tipo': 'rotulo', 'texto': inline(m[1])})
            if m[2]: blocos.append({'tipo': 'p', 'texto': inline(m[2])})
            continue
        if lista: fechar()
        para.append(s)
    fechar()

    nome = p['nome']
    p['blocos'] = blocos
    p['slug'] = p['pasta'].rstrip('/').split('/')[-1]
    p['imagens'] = achar_imagens(p['pasta'])
    p['resumo'] = p['resumo'] or resumir(blocos)
    p['boneca'] = p['boneca'] or 'neutra-sorrindo'
    p['url'] = f"{'presentes' if presente else 'produtos'}/{p['slug']}.html"
    if not p['imagens']: avisos.append(f'SEM IMAGEM: {nome} ({p["pasta"]})')
    if not os.path.isfile(f"imagens/boneca/boneca-{p['boneca']}.png"): avisos.append(f'BONECA NÃO ENCONTRADA: {nome} ({p["boneca"]})')
    if p['publico'] not in SELOS: avisos.append(f'SEM PÚBLICO: {nome} (use: alunos | professores | alunos e professores)')
    if p['publico'] == 'alunos e professores' and not (p['aluno'] and p['professor']):
        avisos.append(f'FALTA "Para o aluno" ou "Para o professor": {nome}')
    if presente:
        if not os.path.isfile(p['pdf']): avisos.append(f'PDF NÃO ENCONTRADO: {nome} ({p["pdf"]})')
        if p['cor'] not in CORES: avisos.append(f'COR DA CAIXA INVÁLIDA: {nome} (use: vermelha | verde | azul)')
    elif not p['link'].startswith('http'):
        avisos.append(f'LINK PENDENTE: {nome}'); p['link'] = ''
    if p['capa_tut'] and not os.path.isfile(p['capa_tut']):
        avisos.append(f'SEM IMAGEM DO TUTORIAL: {nome}'); p['capa_tut'] = ''
    return p


# ---------- pedaços de HTML ----------
def selo(p):
    t = SELOS.get(p['publico'])
    return f'<p class="publico">{t}</p>' if t else ''

def boneca(nome, classe):
    return f'<img class="boneca {classe}" data-boneca="{esc(nome)}" alt="Boneca professora do Matemática para Ensinar" width="440" height="605">'

def card(p, raiz):
    capa = img(p['imagens'][0], LARGURA_CAPA, raiz, f'Capa do material {p["nome"]}', ' loading="lazy"') if p['imagens'] else '<span class="sem-imagem">Imagem em breve</span>'
    u, n = raiz + p['url'], esc(p['nome'])
    return (f'<article class="card" data-categoria="{esc(p["categoria"])}">'
            f'<a class="card__imagem" href="{u}" aria-label="Ver {n}">{capa}</a>'
            f'<div class="card__corpo">{selo(p)}<h3 class="card__nome"><a href="{u}">{titulo(p["nome"])}</a></h3>'
            f'<p class="card__desc">{esc(p["resumo"])}</p>'
            f'<a class="card__mais" href="{u}" aria-label="Saiba mais sobre {n}">Saiba mais</a></div></article>')

def caixa(p):
    return (f'<li class="presente" data-cor="{p["cor"]}">'
            f'<button class="caixa" type="button" data-caixa="{p["cor"]}" data-url="{p["url"]}" data-nome="{esc(p["nome"])}" '
            f'aria-label="Abrir a caixa {p["cor"]}"></button>'
            f'<p class="presente__nome">Caixa {p["cor"]}</p>'
            f'<a class="presente__link" href="{p["url"]}" hidden>{esc(p["nome"])}</a></li>')

def botao(p, classe=''):
    c = f'botao {classe}'.strip()
    if p['presente']:
        return f'<a class="{c} so-presentes" href="../{p["pdf"]}" download>Baixar PDF grátis</a>'
    if p['link']:
        return f'<a class="{c}" href="{esc(p["link"])}" target="_blank" rel="noopener">Garantir meu material</a>'
    return f'<span class="{c}" role="link" aria-disabled="true">Em breve</span>'

def bloco_html(b):
    if b['tipo'] == 'ul':
        return '<ul class="lista-check">' + ''.join(f'<li>{i}</li>' for i in b['itens']) + '</ul>'
    return f'<p>{b["texto"]}</p>'

def corpo_pagina(p, outros):
    raiz = '../'
    blocos = list(p['blocos'])
    intro = []
    while blocos and blocos[0]['tipo'] == 'p': intro.append(blocos.pop(0))
    if intro and blocos and blocos[0]['tipo'] == 'ul' and intro[-1]['texto'].rstrip().endswith(':'):
        blocos.insert(0, {'tipo': 'rotulo', 'texto': intro.pop()['texto']})

    # Junta cada rótulo com a lista ou frase que vem logo depois. Blocos do mesmo tipo
    # (listas, frases curtas ou texto corrido) que vêm em sequência dividem a mesma linha.
    linhas, i = [], 0
    def por(tipo, h):
        if linhas and linhas[-1][0] == tipo: linhas[-1][1].append(h)
        else: linhas.append((tipo, [h]))
    while i < len(blocos):
        b = blocos[i]; i += 1
        if b['tipo'] != 'rotulo':
            por('texto', bloco_html(b)); continue
        dentro = []
        if i < len(blocos) and blocos[i]['tipo'] == 'p': dentro.append(blocos[i]); i += 1
        if i < len(blocos) and blocos[i]['tipo'] == 'ul': dentro.append(blocos[i]); i += 1
        tipo = 'curtos' if all(d['tipo'] == 'p' for d in dentro) else 'listas'
        por(tipo, f'<div class="bloco"><h3 class="bloco__titulo">{b["texto"]}</h3>' + ''.join(map(bloco_html, dentro)) + '</div>')
    painel = ''.join(f'<div class="linha linha--{t} colunas-{min(len(h), 3)}">{"".join(h)}</div>' for t, h in linhas)

    imgs = p['imagens']
    if imgs:
        oque = 'Primeira página' if p['presente'] else 'Capa'
        principal = img(imgs[0], LARGURA_CAPA, raiz, f'{oque} do material {p["nome"]}', ' id="imgPrincipal" fetchpriority="high"')
    else:
        principal = '<span class="sem-imagem">Imagem em breve</span>'
    mini = ''
    if len(imgs) > 1:
        mini = '<div class="galeria__mini">' + ''.join(
            f'<button type="button" data-src="{raiz}{leve(s, LARGURA_CAPA)[0]}" aria-label="Ver imagem {n} de {len(imgs)}" aria-pressed="{"true" if n == 1 else "false"}">'
            f'<img src="{raiz}{leve(s, LARGURA_CAPA)[0]}" alt="" width="72" height="72" loading="lazy"></button>' for n, s in enumerate(imgs, 1)) + '</div>'

    tutorial = ''
    if p['video'] and p['capa_tut']:
        tutorial = ('<div class="tutorial"><p>Veja como usar este material</p>'
                    f'<a href="{esc(p["video"])}" target="_blank" rel="noopener">'
                    + img(p['capa_tut'], 640, raiz, f'Assistir ao vídeo tutorial: {p["nome"]}', ' loading="lazy"') + '</a></div>')

    aviso = ''
    if p['presente']:
        aviso = (f'<p class="aviso so-presentes">{esc(p["aviso"])}</p>'
                 '<p class="aviso sem-presentes">O período de resgate deste presente terminou. '
                 '<a href="../index.html#produtos">Conheça os materiais do Matemática para Ensinar</a>.</p>')

    ambos = ''
    if p['aluno'] and p['professor']:
        ambos = ('<section class="ambos container" aria-label="O que o material oferece">'
                 f'<div class="ambos__lado"><h2>Para o aluno</h2><p>{inline(p["aluno"])}</p></div>'
                 f'<div class="ambos__lado"><h2>Para o professor</h2><p>{inline(p["professor"])}</p></div></section>')

    final = (('Feliz Natal e boas aulas!', 'Baixe o seu presente e aproveite nos estudos ou com a turma.') if p['presente']
             else ('Gostou deste material?', 'Leve para a sua aula ou para os seus estudos.'))
    return (
        '<section class="p-hero ceu"><div class="container p-grade">'
        f'<div class="galeria"><div class="galeria__quadro">{principal}</div>{mini}</div>'
        f'<div class="p-info">{selo(p)}<h1 class="p-titulo">{titulo(p["nome"])}</h1>'
        f'<div class="p-intro">{"".join(map(bloco_html, intro))}</div>'
        f'<div class="p-cta" id="ctaPrincipal">{botao(p, "botao--grande")}{aviso}</div>{tutorial}</div>'
        '</div></section>'
        f'{ambos}'
        f'<section class="p-detalhes container"><div class="p-detalhes__cabeca"><h2>O que vem no material</h2>{boneca(p["boneca"], "boneca--painel")}</div><div class="p-painel">{painel}</div></section>'
        f'<section class="p-final ceu"><div class="container p-final__interno"><div><h2>{final[0]}</h2><p>{final[1]}</p></div>{botao(p, "botao--grande")}</div></section>'
        '<section class="p-outros container"><h2>Veja também</h2><div class="grade-produtos">' + ''.join(card(o, raiz) for o in outros) + '</div></section>'
        f'<div class="p-fixo" id="ctaFixo">{botao(p)}</div>')

def gerar_pagina(modelo, p, outros):
    og = p['imagens'][0] if p['imagens'] else 'imagens/logo/logo.png'
    troca = {'NOME': esc(p['nome']), 'DESCRICAO': esc(p['resumo']), 'URL': p['url'], 'CAPA': og,
             'CLASSE': f'pagina-presente cor-{p["cor"]}' if p['presente'] else 'pagina-produto',
             'VOLTAR': '../presentes.html' if p['presente'] else '../index.html#produtos',
             'CORPO': corpo_pagina(p, outros)}
    gravar(p['url'], re.sub(r'\{\{(\w+)\}\}', lambda m: troca[m[1]], modelo))

def preencher(arquivo, marca, conteudo):
    t = ler(arquivo)
    novo, n = re.subn(rf'(<!-- {marca}:inicio[^>]*-->).*?(<!-- {marca}:fim -->)', lambda m: f'{m[1]}\n{conteudo}\n{m[2]}', t, flags=re.S)
    if n != 1: raise SystemExit(f'Marcador "{marca}" não encontrado em {arquivo}')
    gravar(arquivo, novo)


def main():
    md = ler('produtos.md')
    parte_prod, _, parte_pres = md.partition('\n# Presentes')
    separar = lambda t: re.split(r'^## \d+\.\s*', t, flags=re.M)[1:]
    produtos = [ler_item(x, False) for x in separar(parte_prod)]
    presentes = [ler_item(x, True) for x in separar(parte_pres)]

    preparar_fixas()
    modelo = ler('produtos/_template.html')
    n = len(produtos)
    for i, p in enumerate(produtos):
        gerar_pagina(modelo, p, [produtos[(i + k) % n] for k in range(1, min(5, n))])
    for p in presentes: gerar_pagina(modelo, p, produtos[:4])

    categorias = list(dict.fromkeys(p['categoria'] for p in produtos if p['categoria']))
    filtros = [f'<button type="button" data-filtro="" aria-pressed="true">Todos ({n})</button>']
    filtros += [f'<button type="button" data-filtro="{esc(c)}" aria-pressed="false">{esc(c)} ({sum(p["categoria"] == c for p in produtos)})</button>' for c in categorias]
    preencher('index.html', 'filtros', '\n'.join(filtros))
    preencher('index.html', 'produtos', '\n'.join(card(p, '') for p in produtos))
    preencher('presentes.html', 'caixas', '\n'.join(map(caixa, presentes)))

    urls = [''] + (['presentes.html'] if presentes else []) + [p['url'] for p in produtos + presentes]
    gravar('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    leves.salvar()
    print(f'{n} produtos e {len(presentes)} presentes gerados.')
    for a in avisos: print('AVISO:', a)


if __name__ == '__main__':
    main()
