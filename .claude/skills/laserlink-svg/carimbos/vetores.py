"""Um caminho fechado por contorno.

O LaserLink le cada <path> como UMA linha continua. Um path com varios subcaminhos (contorno + furos)
viraria uma linha so, com tracos falsos ligando um contorno ao outro. Aqui cada subcaminho vira seu proprio
<path>, com os mesmos atributos. O preenchimento par-impar (furos) continua certo: o app faz a hachura
par-impar entre todos os contornos fechados da camada.
So trata caminhos com comandos absolutos M, L e Z (o que os geradores da Sapienza emitem).
"""
import re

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
