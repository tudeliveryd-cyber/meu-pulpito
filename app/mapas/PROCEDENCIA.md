# Mapas Bíblicos: registro de procedência dos dados

Atualizado em 2026-12-17. Gerado por tools/mapas/gerar.py a partir de tools/mapas/fontes.json.

## OpenBible.info — Bible Geocoding Data

- Endereço: https://github.com/openbibleinfo/Bible-Geocoding-Data
- Versão: commit 7eb18a5 (31/10/2021, versão atual do repositório)
- Licença: CC BY 4.0 (partes derivadas do OpenStreetMap: ODbL 1.0) https://creativecommons.org/licenses/by/4.0/
- Uso comercial: permitido
- Atribuição exibida no app: Localizações: OpenBible.info (CC BY 4.0)
- Compartilhar pela mesma licença: não
- Obrigações: Citar a fonte e a licença; Indicar que os dados foram adaptados (selecionados e convertidos)
- Usado para: Coordenadas de cada lugar; Grau de certeza (pontuação 0-1000 de mais de 70 obras de referência); Identificações alternativas; Lista de versículos de cada lugar; Posição de algumas regiões
- Arquivos: app/mapas/lugares.json, app/mapas/capitulos.json
- Observação: As fotos do OpenBible NÃO são usadas: cada uma tem licença própria e algumas não permitem uso comercial.

## UBS Project MARBLE — Bible Routes (Dr. Leen Ritmeyer)

- Endereço: https://github.com/ubsicap/ubs-open-license/tree/main/ubs-bible-routes
- Versão: commit b5ec693 (02/12/2026)
- Licença: CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
- Uso comercial: permitido
- Atribuição exibida no app: Rotas: © United Bible Societies 2023, Leen Ritmeyer (CC BY-SA 4.0)
- Compartilhar pela mesma licença: sim, só os arquivos de dados derivados
- Obrigações: Citar UBS e a licença; Indicar que os dados foram adaptados (simplificados e postos no sentido da viagem); Os arquivos de rotas derivados (dentro de app/mapas/m/) ficam sob CC BY-SA 4.0
- Usado para: Traçado das viagens de Paulo (1ª, 2ª e viagem a Roma); Reconstrução da rota do Êxodo; Viagens de Abraão (Gênesis 11 a 22); Viagens de Jesus nos Evangelhos; Caminho do exílio para a Babilônia
- Arquivos: app/mapas/m/paulo-1.json, app/mapas/m/paulo-2.json, app/mapas/m/paulo-roma.json, app/mapas/m/exodo.json, app/mapas/m/abraao.json, app/mapas/m/jesus-ministerio.json, app/mapas/m/imperio-persa.json

## Ancient World Mapping Center (UNC) — geodata

- Endereço: https://github.com/AWMC/geodata
- Versão: commit 7ecf8bc
- Licença: ODbL 1.0 (dados derivados do Barrington Atlas of the Greek and Roman World e do OpenStreetMap) https://opendatacommons.org/licenses/odbl/1-0/
- Uso comercial: permitido
- Atribuição exibida no app: Contornos, províncias, estradas e nomes de regiões: Ancient World Mapping Center (ODbL)
- Compartilhar pela mesma licença: sim, só os arquivos de dados derivados
- Obrigações: Citar a fonte e a licença; Os dados derivados (contornos e estradas simplificados) ficam sob ODbL 1.0; Mapas exibidos ("produced works") só precisam do aviso de fonte
- Usado para: Reino de Herodes, o Grande; Extensão do Império Romano (60 a.C. e 117 d.C.); Limites de províncias (c. 200 d.C.); Estradas romanas; Posição e inclinação dos nomes de regiões; Extensão máxima do Império Persa
- Arquivos: app/mapas/estradas.json, app/mapas/m/imperio-romano.json, app/mapas/m/palestina-jesus.json, app/mapas/lugares.json, app/mapas/m/imperio-persa.json

## Natural Earth (escala 1:10m)

- Endereço: https://www.naturalearthdata.com/
- Versão: commit ca96624 (02/06/2022) do repositório nvkelso/natural-earth-vector
- Licença: Domínio público https://www.naturalearthdata.com/about/terms-of-use/
- Uso comercial: permitido
- Atribuição exibida no app: Litoral, lagos, rios e fronteiras de hoje: Natural Earth
- Compartilhar pela mesma licença: não
- Obrigações: Nenhuma (citamos por cortesia)
- Usado para: Terra e mar; Lagos e rios de hoje; Fronteiras de hoje (camada opcional)
- Arquivos: app/mapas/base.json, app/mapas/fronteiras-hoje.json
- Observação: Canais modernos (Suez, Ismailiya) foram retirados: não existiam nos tempos bíblicos.

## Terrain Tiles (Mapzen/Tilezen, AWS Open Data) — SRTM e GMTED2010 (USGS), ETOPO1 (NOAA)

- Endereço: https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- Versão: blocos "terrarium" baixados em 17/12/2026
- Licença: Dados públicos com atribuição (SRTM e GMTED2010: domínio público do USGS; ETOPO1: NOAA) https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- Uso comercial: permitido
- Atribuição exibida no app: Relevo: SRTM e GMTED2010 (USGS), ETOPO1 (NOAA), via Mapzen Terrain Tiles
- Compartilhar pela mesma licença: não
- Obrigações: Citar as fontes de altitude; Não usar para navegação
- Usado para: Relevo sombreado calculado pelo Meu Púlpito
- Arquivos: app/mapas/relevo/

## Leaflet 1.9.4

- Endereço: https://leafletjs.com/
- Versão: 1.9.4 (npm)
- Licença: BSD-2-Clause https://github.com/Leaflet/Leaflet/blob/main/LICENSE
- Uso comercial: permitido
- Atribuição exibida no app: Mapa interativo: Leaflet
- Compartilhar pela mesma licença: não
- Obrigações: Manter o aviso de copyright (app/vendor/leaflet/LICENSE.txt)
- Usado para: Zoom, arrastar e tocar nos mapas
- Arquivos: app/vendor/leaflet/

## Textos do Meu Púlpito

- Endereço: (próprio)
- Versão: tools/mapas/conteudo.py
- Licença: Próprio
- Uso comercial: permitido
- Atribuição exibida no app: Fichas, notas e traduções: Meu Púlpito
- Compartilhar pela mesma licença: não
- Obrigações: nenhuma
- Usado para: Nomes em português e espanhol; Contexto histórico, importância bíblica, personagens e acontecimentos de cada lugar; Avisos de precisão de cada mapa
- Arquivos: app/mapas/lugares.json, app/mapas/m/

## Grau de certeza

- Identificação segura: Pontuação OpenBible de 800 ou mais e nenhuma alternativa relevante.
- Provável: Pontuação de 500 a 799, sem alternativa forte.
- Discutida: Pontuação de 250 a 499, ou uma alternativa com pelo menos metade da pontuação.
- Incerta: Pontuação abaixo de 250: a localização é uma proposta.
