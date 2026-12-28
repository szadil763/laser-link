"""Um caminho fechado por contorno.

O LaserLink le cada <path> como UMA linha continua. Um path com varios subcaminhos (contorno + furos)
viraria uma linha so, com tracos falsos ligando um contorno ao outro. Aqui cada subcaminho vira seu proprio
<path>, com os mesmos atributos. O preenchimento par-impar (furos) continua certo: o app faz a hachura
par-impar entre todos os contornos fechados da camada.
So trata caminhos com comandos absolutos M, L e Z (o que os geradores da Sapienza emitem).
"""
import re

from shapely.geometry import box

_PATH = re.compile(r'<path\b([^>]*?)\bd="([^"]*)"([^>]*?)/>')


def separar_caminhos(svg):
    def troca(m):
        antes, d, depois = m.group(1), m.group(2), m.group(3)
        if re.search(r'[^MLZ\d\s.,\-eE]', d):          # curvas ou relativos: nao mexe
            return m.group(0)
        partes = [s.strip() for s in re.split(r'(?=M)', d) if s.strip()]
        if len(partes) <= 1:
            return m.group(0)
        attrs = (antes + depois).replace('fill-rule="evenodd"', '')
        attrs = re.sub(r'\bid="[^"]*"', '', attrs)     # id nao pode repetir
        attrs = re.sub(r'\s+', ' ', attrs).strip()
        return '\n'.join(f'<path {attrs} d="{p}"/>' for p in partes)
    return _PATH.sub(troca, svg)


def sem_miolo(g):
    """Divide as areas com furo em pecas sem furo (corte vertical passando pelo furo).

    O visualizador do LaserLink pinta cada contorno por inteiro: letra com miolo ou anel apareceria todo preto.
    A area gravada continua a mesma."""
    fila = [g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']
    prontas = []
    while fila:
        p = fila.pop()
        if p.is_empty or p.area < 1e-6:
            continue
        if not p.interiors:
            prontas.append(p)
            continue
        x0, y0, x1, y1 = p.bounds
        furos = sorted((r.bounds[0] + r.bounds[2]) / 2 for r in p.interiors)
        x = furos[len(furos) // 2]
        for metade in (box(x0 - 1, y0 - 1, x, y1 + 1), box(x, y0 - 1, x1 + 1, y1 + 1)):
            q = p.intersection(metade)
            fila += [q] if q.geom_type == 'Polygon' else [z for z in getattr(q, 'geoms', []) if z.geom_type == 'Polygon']
    return prontas
