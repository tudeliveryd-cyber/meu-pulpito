# Logo do tema claro (v200)

Os arquivos `app/mark-light.png`, `app/logo-name-light.png` e `app/logo-full-light.png` tinham borda branca no contorno e partes translúcidas (o fundo cinza aparecia pelo púlpito). Foram limpos assim, a partir da versão anterior de cada arquivo:

    python3 tirar-borda-branca.py original.png a.png 3.5
    python3 tirar-borda-branca.py a.png b.png 3.5
    python3 preencher-translucido.py b.png final.png        # mark-light
    python3 preencher-translucido.py b.png final.png 480    # logo-name-light e logo-full-light (não preenche o miolo das letras)

Precisa de numpy, scipy e Pillow. O teste `tests/visual/logo.spec.js` confere o resultado.
