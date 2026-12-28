#!/usr/bin/env python3
"""Gera TODOS os arquivos de um pedido (codigo SAP1: ou SAP2:) para o LaserLink.

  python3 gerar_pedido.py "SAP1:..." --saida /tmp/pedido [--titulo "Nome na caixa"]

Saidas:
  caixa-carimbos-N.svg ou estojo-carimbos-N.svg   caixa de MDF 3 mm (conforme o modelo do pedido)
  carimbos-N.svg                                  carimbos 35 x 13 mm, negativos e espelhados (borracha carimbo)
  prova-1.png ...                                 provas em leitura normal para o cliente

Pedido de cliente sai EXATAMENTE como veio. Se algo nao puder ser cumprido, para com codigo 3, lista o motivo e
nao grava nada. --aceitar-desvios so depois de o Adilson autorizar cada desvio.
"""
import argparse
import os
import sys

import carimbo_svg as C
import gerar_caixa as G
import gerar_estojo as E
from logo_sapienza import BOLD, abrir_fonte

LETRA_MIN = 2.3


def conferir(o, itens, titulo, ic):
    """lista do que impede cumprir o pedido"""
    k, erros = o.get('k'), []
    if k not in (2, 4, 6):
        erros.append(f'Quantidade {k}: so existe kit de 2, 4 ou 6.')
    if len(itens) != k:
        erros.append(f'O codigo diz {k} carimbos, mas traz {len(itens)}.')
    if o.get('b', 'aberta') not in ('aberta', 'estojo'):
        erros.append(f'Modelo de caixa desconhecido: {o.get("b")}.')
    poppins = abrir_fonte(BOLD)[2]
    falta = sorted({c for c in titulo if ord(c) not in poppins})
    if falta:
        erros.append(f'Nome na caixa: a letra da caixa nao tem {" ".join(falta)}')
    for n, d in enumerate(itens, 1):
        if d['i'] and d['i'] not in ic:
            erros.append(f'Carimbo {n}: icone desconhecido ({d["i"]}).')
        if d['f'] not in C.FONTES:
            erros.append(f'Carimbo {n}: letra desconhecida ({d["f"]}).')
            continue
        cmap, txt = C.fonte(d['f'])[2], ''.join(G.linhas_pedido(d))
        for nome, tabela in ((d['f'], cmap), ('a letra da caixa', poppins)):
            falta = sorted({c for c in txt if ord(c) not in tabela})
            if falta:
                erros.append(f'Carimbo {n}: {nome} nao tem {" ".join(falta)}')
        if any(ord(c) not in cmap for c in txt):
            continue
        r = C.layout(d, ic)
        if r['linhas'] and r['tam'] < LETRA_MIN:
            erros.append(f'Carimbo {n}: letra pequena demais ({r["tam"]:.1f} mm; minimo {LETRA_MIN}).')
    return erros


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('codigo')
    ap.add_argument('--saida', default='pedido')
    ap.add_argument('--titulo', help='nome gravado na caixa (padrao: o do pedido; sem nome, "Carimbos do Professor")')
    ap.add_argument('--aceitar-desvios', action='store_true', help='so com autorizacao do Adilson')
    a = ap.parse_args()
    o, itens = C.decodificar(a.codigo.strip())
    ic = C.icones()
    titulo = (a.titulo or o.get('c') or '').strip() or 'Carimbos do Professor'
    modelo = o.get('b', 'aberta')

    print(f'Pedido: {o.get("k")} carimbos, caixa {modelo}, nome na caixa "{titulo}", cidade {o.get("u") or "nao informada"}')
    for n, d in enumerate(itens, 1):
        print(f'  {n}: {" / ".join(G.linhas_pedido(d))} | {d["f"]} | icone {d["i"] or "nenhum"} ({d["l"]}) | moldura {d["m"]}')
    erros = conferir(o, itens, titulo, ic)
    if erros:
        print('PARE. Consulte o Adilson antes de gerar:' if not a.aceitar_desvios else 'Desvios aceitos:')
        for e in erros:
            print('  -', e)
        if not a.aceitar_desvios:
            sys.exit(3)

    os.makedirs(a.saida, exist_ok=True)
    k = len(itens)
    if modelo == 'estojo':
        E.configurar(k, itens, titulo)
        E.main(a.saida)
    else:
        G.configurar(k, itens, titulo)
        G.main(os.path.join(a.saida, f'caixa-carimbos-{k}.svg'))
    C.gerar(itens, ic, a.saida)


if __name__ == '__main__':
    main()
