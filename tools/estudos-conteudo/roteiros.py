"""Roteiros conferidos versículo a versículo (escritos para o Meu Púlpito).

Para personagens com muitas viagens, a lista automática (lugares citados nos acontecimentos do Theographic)
mistura lugares visitados com lugares apenas mencionados (ex.: o navio «de Alexandria», o porto planejado
de Fenice). Aqui cada etapa é um lugar aonde a pessoa foi segundo o próprio versículo indicado.

ROTEIROS = {id da pessoa: [fase, ...]}
fase = dict(pt=título, es=título, r='livro.cap.v1-cap2.v2' (trecho da fase; livro 0 = Gênesis),
            a=(ano PT, ano ES) aproximado, n=(nota PT, nota ES) ou None,
            s=[(id do lugar, 'livro.cap.vers', marca)])
marca: '' = esteve no lugar; 'l' = o navio passou ao largo (o texto não diz que desembarcou).
As datas seguem a mesma cronologia tradicional da Linha do Tempo e são aproximadas.
"""
AT = 43  # Atos

def s(lugar, cv, m=''):
    c, v = cv.split(':')
    return (lugar, f'{AT}.{c}.{v}', m)

ROTEIROS = {
 'paul_2479': [
  dict(pt='Conversão e primeiros anos', es='Conversión y primeros años', r='43.7.58-12.25',
       a=('c. 31-44 d.C.', 'c. 31-44 d. C.'),
       n=('Gálatas 1:17-18 acrescenta uma estada na Arábia e a volta a Damasco antes da ida a Jerusalém.',
          'Gálatas 1:17-18 añade una estancia en Arabia y el regreso a Damasco antes de ir a Jerusalén.'),
       s=[s('jerusalem_636', '8:1'), s('damascus_322', '9:8'), s('jerusalem_636', '9:26'), s('caesarea_266', '9:30'),
          s('tarsus_1140', '9:30'), s('antioch_68', '11:26'), s('jerusalem_636', '12:25'), s('antioch_68', '13:1')]),
  dict(pt='Primeira viagem missionária', es='Primer viaje misionero', r='43.13.4-14.28',
       a=('c. 45-46 d.C.', 'c. 45-46 d. C.'), n=None,
       s=[s('seleucia_1045', '13:4'), s('salamis_1016', '13:5'), s('paphos_919', '13:6'), s('perga_936', '13:13'),
          s('antioch_69', '13:14'), s('iconium_590', '13:51'), s('lystra_742', '14:8'), s('derbe_330', '14:20'),
          s('lystra_742', '14:21'), s('iconium_590', '14:21'), s('antioch_69', '14:21'), s('perga_936', '14:25'),
          s('attalia_120', '14:25'), s('antioch_68', '14:26')]),
  dict(pt='Concílio de Jerusalém', es='Concilio de Jerusalén', r='43.15.1-35',
       a=('c. 47 d.C.', 'c. 47 d. C.'), n=None,
       s=[s('jerusalem_636', '15:4'), s('antioch_68', '15:30')]),
  dict(pt='Segunda viagem missionária', es='Segundo viaje misionero', r='43.15.36-18.22',
       a=('c. 47-50 d.C.', 'c. 47-50 d. C.'),
       n=('Passa também pela Frígia, Galácia e Mísia (16:6-8), regiões sem um ponto único no mapa. Em 18:22 ele «subiu e saudou a igreja»: muitos entendem Jerusalém, mas o texto não nomeia a cidade.',
          'Pasa también por Frigia, Galacia y Misia (16:6-8), regiones sin un punto único en el mapa. En 18:22 «subió para saludar a la iglesia»: muchos entienden Jerusalén, pero el texto no nombra la ciudad.'),
       s=[s('derbe_330', '16:1'), s('lystra_742', '16:1'), s('troas_1182', '16:8'), s('samothrace_1025', '16:11'),
          s('neapolis_880', '16:11'), s('philippi_942', '16:12'), s('amphipolis_59', '17:1'), s('apollonia_76', '17:1'),
          s('thessalonica_1158', '17:1'), s('berea_177', '17:10'), s('athens_118', '17:15'), s('corinth_306', '18:1'),
          s('cenchreae_281', '18:18'), s('ephesus_400', '18:19'), s('caesarea_266', '18:22'), s('antioch_68', '18:22')]),
  dict(pt='Terceira viagem missionária', es='Tercer viaje misionero', r='43.18.23-21.16',
       a=('c. 51-54 d.C.', 'c. 51-54 d. C.'),
       n=('Passa também pela Galácia e Frígia (18:23) e pela Macedônia e Grécia (20:1-3), regiões sem um ponto único no mapa. Trogílio (20:15) aparece só em parte dos manuscritos.',
          'Pasa también por Galacia y Frigia (18:23) y por Macedonia y Grecia (20:1-3), regiones sin un punto único en el mapa. Trogilio (20:15) aparece solo en parte de los manuscritos.'),
       s=[s('ephesus_400', '19:1'), s('philippi_942', '20:6'), s('troas_1182', '20:5-6'), s('assos_110', '20:13'),
          s('mitylene_808', '20:14'), s('chios_296', '20:15', 'l'), s('samos_1024', '20:15'), s('miletus_801', '20:15'),
          s('coos_308', '21:1'), s('rhodes_1000', '21:1'), s('patara_924', '21:1'), s('tyre_1184', '21:3'),
          s('ptolemais_959', '21:7'), s('caesarea_266', '21:8')]),
  dict(pt='Prisão em Jerusalém e Cesareia', es='Prisión en Jerusalén y Cesarea', r='43.21.17-26.32',
       a=('c. 54-56 d.C.', 'c. 54-56 d. C.'), n=None,
       s=[s('jerusalem_636', '21:17'), s('caesarea_266', '23:33')]),
  dict(pt='Viagem a Roma', es='Viaje a Roma', r='43.27.1-28.31',
       a=('c. 56-57 d.C.', 'c. 56-57 d. C.'),
       n=('O navio era de Adramítio (27:2) e, depois, de Alexandria (27:6); Paulo não esteve nessas cidades. Fenice (27:12) era o porto planejado para o inverno, mas não foi alcançado.',
          'La nave era de Adramitio (27:2) y, después, de Alejandría (27:6); Pablo no estuvo en esas ciudades. Fenice (27:12) era el puerto previsto para el invierno, pero no se alcanzó.'),
       s=[s('sidon_1093', '27:3'), s('myra_864', '27:5'), s('cnidus_304', '27:7', 'l'), s('salmone_1020', '27:7', 'l'),
          s('fair_havens_424', '27:8'), s('clauda_280', '27:16', 'l'), s('melita_761', '28:1'), s('syracuse_1121', '28:12'),
          s('rhegium_999', '28:13'), s('puteoli_963', '28:13'), s('appii_forum_427', '28:15'), s('three_taverns_1159', '28:15'),
          s('rome_1013', '28:16')]),
 ],
}
