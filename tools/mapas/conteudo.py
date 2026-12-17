# -*- coding: utf-8 -*-
"""Mapas Bíblicos: conteúdo escrito para o Meu Púlpito (PT e ES, espanhol com "usted").

Regras deste arquivo:
- Coordenadas NUNCA são escritas aqui: vêm do OpenBible.info (campo `ob` = friendly_id).
- Fronteiras e rotas NUNCA são desenhadas aqui: vêm do AWMC e do UBS/Ritmeyer (ver gerar.py).
- Os textos resumem o que a Bíblia diz (com referência) e fatos históricos consensuais.
  Quando a identificação do lugar é discutida, `disc` explica o debate sem escolher um lado.
- Referências no formato inglês abreviado ("Acts 16:12-40"); gerar.py converte para o
  formato do app ("43.16.12-40").
"""

# Pessoas (EN -> PT, ES)
P = {
    'Paul': ('Paulo', 'Pablo'), 'Silas': ('Silas', 'Silas'), 'Timothy': ('Timóteo', 'Timoteo'),
    'Barnabas': ('Barnabé', 'Bernabé'), 'Luke': ('Lucas', 'Lucas'), 'Lydia': ('Lídia', 'Lidia'),
    'Peter': ('Pedro', 'Pedro'), 'John': ('João', 'Juan'), 'Jesus': ('Jesus', 'Jesús'),
    'Mary': ('Maria', 'María'), 'Joseph': ('José', 'José'), 'Herod': ('Herodes', 'Herodes'),
    'Andrew': ('André', 'Andrés'), 'Philip': ('Filipe', 'Felipe'), 'MaryMagdalene': ('Maria Madalena', 'María Magdalena'),
    'Lazarus': ('Lázaro', 'Lázaro'), 'Martha': ('Marta', 'Marta'), 'Zacchaeus': ('Zaqueu', 'Zaqueo'),
    'Bartimaeus': ('Bartimeu', 'Bartimeo'), 'Cleopas': ('Cleopas', 'Cleofas'), 'Cornelius': ('Cornélio', 'Cornelio'),
    'PhilipEvangelist': ('Filipe, o evangelista', 'Felipe el evangelista'), 'Moses': ('Moisés', 'Moisés'),
    'Aaron': ('Arão', 'Aarón'), 'Joshua': ('Josué', 'Josué'), 'Miriam': ('Miriã', 'María (hermana de Moisés)'),
    'Pharaoh': ('Faraó', 'Faraón'), 'Jethro': ('Jetro', 'Jetro'), 'Rahab': ('Raabe', 'Rahab'),
    'David': ('Davi', 'David'), 'Solomon': ('Salomão', 'Salomón'), 'Ruth': ('Rute', 'Rut'), 'Boaz': ('Boaz', 'Booz'),
    'Pilate': ('Pilatos', 'Pilato'), 'Aquila': ('Áquila', 'Aquila'), 'Priscilla': ('Priscila', 'Priscila'),
    'Apollos': ('Apolo', 'Apolos'), 'Gallio': ('Gálio', 'Galión'), 'Jason': ('Jasom', 'Jasón'),
    'Dionysius': ('Dionísio', 'Dionisio'), 'Damaris': ('Dâmaris', 'Dámaris'), 'Sergius': ('Sérgio Paulo', 'Sergio Paulo'),
    'Elymas': ('Elimas', 'Elimas'), 'JohnMark': ('João Marcos', 'Juan Marcos'), 'Eunice': ('Eunice', 'Eunice'),
    'Lois': ('Loide', 'Loida'), 'Julius': ('Júlio', 'Julio'), 'Publius': ('Públio', 'Publio'),
    'Epaphras': ('Epafras', 'Epafras'), 'Philemon': ('Filemom', 'Filemón'), 'Onesimus': ('Onésimo', 'Onésimo'),
    'Antipas': ('Antipas', 'Antipas'), 'Jezebel': ('Jezabel', 'Jezabel'), 'Phoebe': ('Febe', 'Febe'),
    'Elijah': ('Elias', 'Elías'), 'Hiram': ('Hirão', 'Hiram'), 'Nathanael': ('Natanael', 'Natanael'),
    'SamaritanWoman': ('a mulher samaritana', 'la mujer samaritana'), 'Jacob': ('Jacó', 'Jacob'),
    'Agrippa': ('Agripa II', 'Agripa II'), 'Felix': ('Félix', 'Félix'), 'Festus': ('Festo', 'Festo'),
    'Simon': ('Simão de Cirene', 'Simón de Cirene'), 'JosephArimathea': ('José de Arimateia', 'José de Arimatea'),
    'Nicodemus': ('Nicodemos', 'Nicodemo'), 'Caiaphas': ('Caifás', 'Caifás'), 'Judas': ('Judas Iscariotes', 'Judas Iscariote'),
    'Stephen': ('Estêvão', 'Esteban'), 'Abraham': ('Abraão', 'Abraham'), 'Isaac': ('Isaque', 'Isaac'),
    'Ezekiel': ('Ezequiel', 'Ezequiel'), 'Jonah': ('Jonas', 'Jonás'), 'Naaman': ('Naamã', 'Naamán'),
    'Ananias': ('Ananias', 'Ananías'), 'Saul': ('Saulo', 'Saulo'), 'Eutychus': ('Êutico', 'Eutico'),
    'Tychicus': ('Tíquico', 'Tíquico'), 'Trophimus': ('Trófimo', 'Trófimo'), 'Demetrius': ('Demétrio', 'Demetrio'),
    'Titus': ('Tito', 'Tito'), 'Jairus': ('Jairo', 'Jairo'), 'Centurion': ('o centurião', 'el centurión'),
    'Legion': ('o endemoninhado geraseno', 'el endemoniado gadareno'), 'Widow': ('a viúva de Naim', 'la viuda de Naín'),
    'SyroPhoenician': ('a mulher siro-fenícia', 'la mujer sirofenicia'), 'Thomas': ('Tomé', 'Tomás'),
    'Gabriel': ('o anjo Gabriel', 'el ángel Gabriel'), 'Shepherds': ('os pastores', 'los pastores'),
    'Magi': ('os magos', 'los magos'), 'Rachel': ('Raquel', 'Raquel'), 'Ahab': ('Acabe', 'Acab'),
    'Elisha': ('Eliseu', 'Eliseo'), 'Joab': ('Joabe', 'Joab'), 'Hezekiah': ('Ezequias', 'Ezequías'),
    'Nehemiah': ('Neemias', 'Nehemías'), 'Joshua2': ('Josué', 'Josué'), 'Korah': ('Coré', 'Coré'),
    'Balaam': ('Balaão', 'Balaam'),
    'Terah': ('Terá', 'Taré'), 'Sarah': ('Sara', 'Sara'), 'Lot': ('Ló', 'Lot'), 'Laban': ('Labão', 'Labán'),
    'Abimelech': ('Abimeleque', 'Abimelec'), 'Melchizedek': ('Melquisedeque', 'Melquisedec'), 'Hagar': ('Agar', 'Agar'),
    'Rebekah': ('Rebeca', 'Rebeca'), 'Dinah': ('Diná', 'Dina'), 'Achan': ('Acã', 'Acán'), 'Ezra': ('Esdras', 'Esdras'),
    'Esther': ('Ester', 'Ester'), 'Mordecai': ('Mardoqueu', 'Mardoqueo'), 'Daniel': ('Daniel', 'Daniel'),
    'Cyrus': ('Ciro', 'Ciro'), 'Darius': ('Dario', 'Darío'), 'Artaxerxes': ('Artaxerxes', 'Artajerjes'),
    'Ahasuerus': ('Assuero', 'Asuero'), 'Nebuchadnezzar': ('Nabucodonosor', 'Nabucodonosor'), 'Belshazzar': ('Belsazar', 'Belsasar'),
    'Jehoiachin': ('Joaquim', 'Joaquín'), 'Zerubbabel': ('Zorobabel', 'Zorobabel'), 'Jeremiah': ('Jeremias', 'Jeremías'),
    'Sennacherib': ('Senaqueribe', 'Senaquerib'), 'Deborah': ('Débora', 'Débora'), 'Barak': ('Baraque', 'Barac'),
    'Rehoboam': ('Roboão', 'Roboam'), 'Jeroboam': ('Jeroboão', 'Jeroboam'), 'Samuel': ('Samuel', 'Samuel'), 'Jacob2': ('Jacó', 'Jacob'), 'Joseph2': ('José do Egito', 'José de Egipto'), 'Israelites': ('os israelitas', 'los israelitas'),
}


def ev(pt, es, ref):
    return (pt, es, ref)


# ---------------------------------------------------------------------------
# LUGARES. ob = friendly_id do OpenBible.info. hoje = nome/local atual.
# ctx = contexto histórico; imp = importância bíblica; pes = personagens; ev = acontecimentos.
# disc = explicação quando a localização é discutida.
# ---------------------------------------------------------------------------
L = {}


def lugar(slug, ob, pt, es, tipo='cidade', orig=None, hoje=None, ctx=None, imp=None, pes=(), evs=(), disc=None, cert=None):
    L[slug] = dict(ob=ob, pt=pt, es=es, tipo=tipo, orig=orig, hoje=hoje, ctx=ctx, imp=imp, pes=list(pes), ev=list(evs), disc=disc, cert=cert)


# ===== Terra de Israel no tempo de Jesus =====
lugar('jerusalem', 'Jerusalem', 'Jerusalém', 'Jerusalén', orig='יְרוּשָׁלַיִם · Ἱεροσόλυμα',
      hoje=('Jerusalém (Cidade Antiga)', 'Jerusalén (Ciudad Antigua)'),
      ctx=('Cidade nos montes da Judeia, a cerca de 750 m de altitude, conquistada por Davi e feita capital do reino. No tempo de Jesus era dominada pelo Templo reconstruído por Herodes, o Grande.',
           'Ciudad en los montes de Judea, a unos 750 m de altitud, conquistada por David y hecha capital del reino. En tiempos de Jesús estaba dominada por el Templo reconstruido por Herodes el Grande.'),
      imp=('Lugar do Templo e das grandes festas de Israel. Ali Jesus foi crucificado e ressuscitou, e ali o Espírito Santo foi derramado no Pentecostes.',
           'Lugar del Templo y de las grandes fiestas de Israel. Allí Jesús fue crucificado y resucitó, y allí el Espíritu Santo fue derramado en Pentecostés.'),
      pes=['David', 'Solomon', 'Jesus', 'Peter', 'Paul', 'Stephen'],
      evs=[ev('Davi conquista a fortaleza de Sião', 'David conquista la fortaleza de Sion', '2Sam 5:6-9'),
           ev('Salomão constrói o Templo', 'Salomón construye el Templo', '1Kgs 6:1'),
           ev('Entrada triunfal de Jesus', 'Entrada triunfal de Jesús', 'Matt 21:1-11'),
           ev('Crucificação e ressurreição', 'Crucifixión y resurrección', 'Luke 23:33-24:7'),
           ev('Pentecostes', 'Pentecostés', 'Acts 2:1-41')])
lugar('belem', 'Bethlehem 1', 'Belém', 'Belén', orig='בֵּית לֶחֶם',
      hoje=('Belém, Cisjordânia', 'Belén, Cisjordania'),
      ctx=('Pequena cidade de Judá, a uns 9 km ao sul de Jerusalém, também chamada Efrata.',
           'Pequeña ciudad de Judá, a unos 9 km al sur de Jerusalén, también llamada Efrata.'),
      imp=('Cidade de Davi e lugar do nascimento de Jesus, como anunciado pelo profeta Miqueias.',
           'Ciudad de David y lugar del nacimiento de Jesús, como lo anunció el profeta Miqueas.'),
      pes=['Rachel', 'Ruth', 'Boaz', 'David', 'Joseph', 'Mary', 'Jesus', 'Shepherds', 'Magi'],
      evs=[ev('Rute e Boaz', 'Rut y Booz', 'Ruth 1:19-22'),
           ev('Samuel unge Davi', 'Samuel unge a David', '1Sam 16:1-13'),
           ev('Profecia do Messias', 'Profecía del Mesías', 'Mic 5:2'),
           ev('Nascimento de Jesus', 'Nacimiento de Jesús', 'Luke 2:1-20')])
lugar('nazare', 'Nazareth', 'Nazaré', 'Nazaret', orig='Ναζαρέθ',
      hoje=('Nazaré, Israel', 'Nazaret, Israel'),
      ctx=('Aldeia pequena na Baixa Galileia, sem importância política no século I e não citada no Antigo Testamento.',
           'Aldea pequeña en la Baja Galilea, sin importancia política en el siglo I y no mencionada en el Antiguo Testamento.'),
      imp=('Cidade onde Maria recebeu o anúncio do anjo e onde Jesus cresceu; por isso foi chamado "o Nazareno".',
           'Ciudad donde María recibió el anuncio del ángel y donde Jesús creció; por eso fue llamado "el Nazareno".'),
      pes=['Mary', 'Joseph', 'Jesus', 'Gabriel', 'Nathanael'],
      evs=[ev('Anúncio do anjo a Maria', 'Anuncio del ángel a María', 'Luke 1:26-38'),
           ev('Jesus cresce em Nazaré', 'Jesús crece en Nazaret', 'Luke 2:39-52'),
           ev('Jesus é rejeitado na sinagoga', 'Jesús es rechazado en la sinagoga', 'Luke 4:16-30')])
lugar('cafarnaum', 'Capernaum', 'Cafarnaum', 'Capernaúm', orig='Καφαρναούμ',
      hoje=('Tell Hum (Kfar Nahum), Israel', 'Tell Hum (Kfar Nahum), Israel'),
      ctx=('Vila de pescadores na margem norte do mar da Galileia, perto da fronteira entre os territórios de Herodes Antipas e de Filipe.',
           'Pueblo de pescadores en la orilla norte del mar de Galilea, cerca de la frontera entre los territorios de Herodes Antipas y de Felipe.'),
      imp=('Centro do ministério de Jesus na Galileia, chamada "sua cidade". Ali ele ensinou na sinagoga e fez muitos milagres.',
           'Centro del ministerio de Jesús en Galilea, llamada "su ciudad". Allí enseñó en la sinagoga e hizo muchos milagros.'),
      pes=['Jesus', 'Peter', 'Andrew', 'Centurion', 'Jairus'],
      evs=[ev('Jesus passa a morar em Cafarnaum', 'Jesús pasa a vivir en Capernaúm', 'Matt 4:13'),
           ev('Cura do servo do centurião', 'Sanidad del siervo del centurión', 'Luke 7:1-10'),
           ev('Cura do paralítico descido pelo teto', 'Sanidad del paralítico bajado por el techo', 'Mark 2:1-12'),
           ev('Discurso do pão da vida', 'Discurso del pan de vida', 'John 6:24-59')])
lugar('cana', 'Cana', 'Caná da Galileia', 'Caná de Galilea', orig='Κανά',
      hoje=('Khirbet Qana, Israel (identificação mais aceita)', 'Khirbet Qana, Israel (identificación más aceptada)'),
      ctx=('Aldeia da Galileia, terra de Natanael.', 'Aldea de Galilea, tierra de Natanael.'),
      imp=('Lugar do primeiro sinal de Jesus, a água transformada em vinho, e da cura à distância do filho de um oficial.',
           'Lugar de la primera señal de Jesús, el agua convertida en vino, y de la sanidad a distancia del hijo de un oficial.'),
      pes=['Jesus', 'Mary', 'Nathanael'],
      evs=[ev('Bodas de Caná', 'Bodas de Caná', 'John 2:1-11'),
           ev('Cura do filho do oficial', 'Sanidad del hijo del oficial', 'John 4:46-54')],
      disc=('Os estudiosos se dividem principalmente entre Khirbet Qana e Kafr Kanna, perto de Nazaré.',
            'Los estudiosos se dividen principalmente entre Khirbet Qana y Kafr Kanna, cerca de Nazaret.'))
lugar('betsaida', 'Bethsaida 1', 'Betsaida', 'Betsaida', orig='Βηθσαϊδά',
      hoje=('et-Tell ou el-Araj, perto do mar da Galileia', 'et-Tell o el-Araj, cerca del mar de Galilea'),
      ctx=('Vila na margem nordeste do mar da Galileia, a leste do rio Jordão.', 'Pueblo en la orilla noreste del mar de Galilea, al este del río Jordán.'),
      imp=('Cidade de Pedro, André e Filipe. Perto dali Jesus curou um cego e alimentou a multidão.',
           'Ciudad de Pedro, Andrés y Felipe. Cerca de allí Jesús sanó a un ciego y alimentó a la multitud.'),
      pes=['Peter', 'Andrew', 'Philip', 'Jesus'],
      evs=[ev('Terra de Pedro, André e Filipe', 'Tierra de Pedro, Andrés y Felipe', 'John 1:44'),
           ev('Cura do cego', 'Sanidad del ciego', 'Mark 8:22-26'),
           ev('Jesus lamenta sua incredulidade', 'Jesús lamenta su incredulidad', 'Matt 11:21')],
      disc=('A localização exata é discutida: et-Tell e el-Araj são os dois sítios mais defendidos pelos arqueólogos.',
            'La ubicación exacta se discute: et-Tell y el-Araj son los dos sitios más defendidos por los arqueólogos.'))
lugar('corazim', 'Chorazin', 'Corazim', 'Corazín', hoje=('Khirbet Karazeh, Israel', 'Khirbet Karazeh, Israel'),
      ctx=('Vila nas colinas ao norte de Cafarnaum.', 'Pueblo en las colinas al norte de Capernaúm.'),
      imp=('Uma das cidades onde Jesus fez muitos milagres e que não se arrependeu.', 'Una de las ciudades donde Jesús hizo muchos milagros y que no se arrepintió.'),
      pes=['Jesus'], evs=[ev('Ai de ti, Corazim', 'Ay de ti, Corazín', 'Matt 11:21')])
lugar('magdala', 'Magdala', 'Magdala', 'Magdala', hoje=('Migdal, Israel', 'Migdal, Israel'),
      ctx=('Cidade de pescadores na margem oeste do mar da Galileia.', 'Ciudad de pescadores en la orilla oeste del mar de Galilea.'),
      imp=('Provável terra de Maria Madalena, testemunha da crucificação e da ressurreição.', 'Probable tierra de María Magdalena, testigo de la crucifixión y de la resurrección.'),
      pes=['MaryMagdalene', 'Jesus'], evs=[ev('Maria Madalena segue Jesus', 'María Magdalena sigue a Jesús', 'Luke 8:1-3')])
lugar('naim', 'Nain', 'Naim', 'Naín', hoje=('Nein, Israel', 'Nein, Israel'),
      ctx=('Aldeia ao sul do monte Tabor, na encosta do monte Moré.', 'Aldea al sur del monte Tabor, en la ladera del monte More.'),
      imp=('Jesus ressuscitou ali o filho único de uma viúva.', 'Jesús resucitó allí al hijo único de una viuda.'),
      pes=['Jesus', 'Widow'], evs=[ev('Ressurreição do filho da viúva', 'Resurrección del hijo de la viuda', 'Luke 7:11-17')])
lugar('jerico_nt', 'Jericho 2', 'Jericó (do tempo de Jesus)', 'Jericó (del tiempo de Jesús)',
      hoje=('Tulul Abu el-Alayiq, perto de Jericó, Cisjordânia', 'Tulul Abu el-Alayiq, cerca de Jericó, Cisjordania'),
      ctx=('No século I, Jericó ficava junto aos palácios de inverno de Herodes, um pouco ao sul da Jericó do Antigo Testamento.',
           'En el siglo I, Jericó estaba junto a los palacios de invierno de Herodes, un poco al sur de la Jericó del Antiguo Testamento.'),
      imp=('Na passagem por Jericó, Jesus curou o cego Bartimeu e visitou a casa de Zaqueu.', 'Al pasar por Jericó, Jesús sanó al ciego Bartimeo y visitó la casa de Zaqueo.'),
      pes=['Jesus', 'Bartimaeus', 'Zacchaeus'],
      evs=[ev('Cura de Bartimeu', 'Sanidad de Bartimeo', 'Mark 10:46-52'), ev('Zaqueu', 'Zaqueo', 'Luke 19:1-10'),
           ev('Parábola do bom samaritano (caminho de Jericó)', 'Parábola del buen samaritano (camino de Jericó)', 'Luke 10:30-37')])
lugar('betania', 'Bethany 1', 'Betânia', 'Betania', hoje=('al-Eizariya, Cisjordânia', 'al-Eizariya, Cisjordania'),
      ctx=('Aldeia na encosta leste do monte das Oliveiras, a uns 3 km de Jerusalém.', 'Aldea en la ladera este del monte de los Olivos, a unos 3 km de Jerusalén.'),
      imp=('Casa de Marta, Maria e Lázaro. Ali Jesus ressuscitou Lázaro e foi ungido antes da Paixão.', 'Casa de Marta, María y Lázaro. Allí Jesús resucitó a Lázaro y fue ungido antes de la Pasión.'),
      pes=['Lazarus', 'Martha', 'Mary', 'Jesus'],
      evs=[ev('Ressurreição de Lázaro', 'Resurrección de Lázaro', 'John 11:1-44'), ev('Unção em Betânia', 'Unción en Betania', 'Mark 14:3-9'),
           ev('Ascensão perto de Betânia', 'Ascensión cerca de Betania', 'Luke 24:50-51')])
lugar('emaus', 'Emmaus', 'Emaús', 'Emaús', hoje=('identificação discutida', 'identificación discutida'),
      ctx=('Aldeia a "sessenta estádios" (cerca de 11 km) de Jerusalém, segundo a maioria dos manuscritos de Lucas.',
           'Aldea a "sesenta estadios" (unos 11 km) de Jerusalén, según la mayoría de los manuscritos de Lucas.'),
      imp=('No caminho de Emaús, Jesus ressuscitado explicou as Escrituras a dois discípulos e foi reconhecido ao partir o pão.',
           'En el camino de Emaús, Jesús resucitado explicó las Escrituras a dos discípulos y fue reconocido al partir el pan.'),
      pes=['Jesus', 'Cleopas'], evs=[ev('O caminho de Emaús', 'El camino de Emaús', 'Luke 24:13-35')],
      disc=('Não se sabe com segurança onde ficava. Os candidatos mais citados são Qalunya (Motza), Emaús Nicópolis e el-Qubeibeh.',
            'No se sabe con seguridad dónde estaba. Los candidatos más citados son Qalunya (Motza), Emaús Nicópolis y el-Qubeibeh.'))
lugar('sicar', 'Sychar', 'Sicar', 'Sicar', hoje=('Askar, perto de Nablus, Cisjordânia', 'Askar, cerca de Nablus, Cisjordania'),
      ctx=('Cidade de Samaria perto do poço de Jacó, entre os montes Ebal e Gerizim.', 'Ciudad de Samaria cerca del pozo de Jacob, entre los montes Ebal y Gerizim.'),
      imp=('Junto ao poço de Jacó, Jesus conversou com a mulher samaritana e muitos samaritanos creram.', 'Junto al pozo de Jacob, Jesús conversó con la mujer samaritana y muchos samaritanos creyeron.'),
      pes=['Jesus', 'SamaritanWoman', 'Jacob'], evs=[ev('Jesus e a mulher samaritana', 'Jesús y la mujer samaritana', 'John 4:1-42')],
      disc=('A maioria identifica Sicar com Askar; alguns a identificam com a antiga Siquém (Tell Balata).', 'La mayoría identifica Sicar con Askar; algunos la identifican con la antigua Siquem (Tell Balata).'))
lugar('cesareia_filipe', 'Caesarea Philippi', 'Cesareia de Filipe', 'Cesarea de Filipo', hoje=('Banias, Colinas de Golã', 'Banias, Altos del Golán'),
      ctx=('Cidade junto a uma das nascentes do Jordão, ao pé do monte Hermom, reconstruída por Filipe, filho de Herodes.',
           'Ciudad junto a uno de los manantiales del Jordán, al pie del monte Hermón, reconstruida por Felipe, hijo de Herodes.'),
      imp=('Na região de Cesareia de Filipe, Pedro confessou que Jesus é o Cristo, o Filho do Deus vivo.', 'En la región de Cesarea de Filipo, Pedro confesó que Jesús es el Cristo, el Hijo del Dios viviente.'),
      pes=['Jesus', 'Peter'], evs=[ev('Confissão de Pedro', 'Confesión de Pedro', 'Matt 16:13-20')])
lugar('cesareia', 'Caesarea', 'Cesareia', 'Cesarea', orig='Καισάρεια', hoje=('Cesareia (Qesarya), Israel', 'Cesarea (Qesarya), Israel'),
      ctx=('Porto construído por Herodes, o Grande, no mar Mediterrâneo; sede dos governadores romanos da Judeia.',
           'Puerto construido por Herodes el Grande en el mar Mediterráneo; sede de los gobernadores romanos de Judea.'),
      imp=('Ali Pedro pregou a Cornélio e o Espírito veio sobre os gentios. Paulo ficou preso ali dois anos antes de ir a Roma.',
           'Allí Pedro predicó a Cornelio y el Espíritu vino sobre los gentiles. Pablo estuvo preso allí dos años antes de ir a Roma.'),
      pes=['Cornelius', 'Peter', 'PhilipEvangelist', 'Paul', 'Felix', 'Festus', 'Agrippa'],
      evs=[ev('Pedro na casa de Cornélio', 'Pedro en casa de Cornelio', 'Acts 10:1-48'), ev('Paulo preso em Cesareia', 'Pablo preso en Cesarea', 'Acts 23:23-26:32'),
           ev('Paulo volta da 2ª viagem', 'Pablo vuelve del 2.º viaje', 'Acts 18:22')])
lugar('tiberiades', 'Tiberias', 'Tiberíades', 'Tiberíades', hoje=('Tiberíades, Israel', 'Tiberíades, Israel'),
      ctx=('Cidade fundada por Herodes Antipas por volta de 20 d.C. na margem oeste do lago, em honra do imperador Tibério.',
           'Ciudad fundada por Herodes Antipas hacia el año 20 d.C. en la orilla oeste del lago, en honor del emperador Tiberio.'),
      imp=('Deu nome ao "mar de Tiberíades". Os Evangelhos não dizem que Jesus entrou nela.', 'Dio nombre al "mar de Tiberíades". Los Evangelios no dicen que Jesús entrara en ella.'),
      pes=['Herod'], evs=[ev('Barcos vindos de Tiberíades', 'Barcas venidas de Tiberíades', 'John 6:23')])
lugar('gadara', 'Gadara', 'Gadara', 'Gadara', hoje=('Umm Qais, Jordânia', 'Umm Qais, Jordania'),
      ctx=('Cidade grega da Decápolis, a sudeste do mar da Galileia.', 'Ciudad griega de la Decápolis, al sureste del mar de Galilea.'),
      imp=('Mateus situa na "terra dos gadarenos" a libertação de endemoninhados.', 'Mateo sitúa en la "tierra de los gadarenos" la liberación de endemoniados.'),
      pes=['Jesus', 'Legion'], evs=[ev('Libertação dos endemoninhados', 'Liberación de los endemoniados', 'Matt 8:28-34')],
      disc=('Os Evangelhos trazem "gadarenos", "gerasenos" e "gergesenos" (variações dos manuscritos). O lugar exato do milagre, na margem leste do lago, é discutido.',
            'Los Evangelios traen "gadarenos", "gerasenos" y "gergesenos" (variantes de los manuscritos). El lugar exacto del milagro, en la orilla este del lago, se discute.'))
lugar('gerasa', 'Gerasa', 'Gerasa', 'Gerasa', hoje=('Jerash, Jordânia', 'Jerash, Jordania'),
      ctx=('Grande cidade greco-romana da Decápolis, com ruínas muito preservadas.', 'Gran ciudad grecorromana de la Decápolis, con ruinas muy conservadas.'),
      imp=('Marcos e Lucas falam da "terra dos gerasenos" no relato do endemoninhado.', 'Marcos y Lucas hablan de la "tierra de los gerasenos" en el relato del endemoniado.'),
      pes=['Jesus', 'Legion'], evs=[ev('O endemoninhado geraseno', 'El endemoniado gadareno', 'Mark 5:1-20')],
      disc=('A cidade de Gerasa fica a mais de 50 km do lago; muitos entendem "terra dos gerasenos" como a região, e o milagre perto da margem leste.',
            'La ciudad de Gerasa está a más de 50 km del lago; muchos entienden "tierra de los gerasenos" como la región, y el milagro cerca de la orilla este.'))
lugar('tiro', 'Tyre', 'Tiro', 'Tiro', hoje=('Tiro (Sur), Líbano', 'Tiro (Sur), Líbano'),
      ctx=('Grande porto fenício, antes numa ilha, ligado ao continente desde o cerco de Alexandre, o Grande.', 'Gran puerto fenicio, antes en una isla, unido al continente desde el asedio de Alejandro Magno.'),
      imp=('O rei Hirão de Tiro ajudou na construção do Templo. Jesus esteve na região de Tiro e Sidom.', 'El rey Hiram de Tiro ayudó en la construcción del Templo. Jesús estuvo en la región de Tiro y Sidón.'),
      pes=['Hiram', 'Jesus', 'SyroPhoenician', 'Paul'],
      evs=[ev('Hirão envia cedros', 'Hiram envía cedros', '1Kgs 5:1-12'), ev('A mulher siro-fenícia', 'La mujer sirofenicia', 'Mark 7:24-30'),
           ev('Profecia contra Tiro', 'Profecía contra Tiro', 'Ezek 26:1-21'), ev('Paulo passa por Tiro', 'Pablo pasa por Tiro', 'Acts 21:3-6')])
lugar('sidom', 'Sidon', 'Sidom', 'Sidón', hoje=('Sidon (Saida), Líbano', 'Sidón (Saida), Líbano'),
      ctx=('Antiga cidade portuária fenícia ao norte de Tiro.', 'Antigua ciudad portuaria fenicia al norte de Tiro.'),
      imp=('Jesus esteve na região de Tiro e Sidom. Na viagem a Roma, Paulo pôde visitar os amigos em Sidom.', 'Jesús estuvo en la región de Tiro y Sidón. En el viaje a Roma, Pablo pudo visitar a sus amigos en Sidón.'),
      pes=['Jesus', 'Paul', 'Julius'],
      evs=[ev('Jesus na região de Tiro e Sidom', 'Jesús en la región de Tiro y Sidón', 'Matt 15:21-28'), ev('Paulo visita os amigos', 'Pablo visita a sus amigos', 'Acts 27:3')])
lugar('betania_jordao', 'Bethany 2', 'Betânia além do Jordão', 'Betania al otro lado del Jordán', hoje=('provavelmente al-Maghtas, Jordânia', 'probablemente al-Maghtas, Jordania'),
      ctx=('Lugar a leste do Jordão onde João batizava; alguns manuscritos trazem "Betábara".', 'Lugar al este del Jordán donde Juan bautizaba; algunos manuscritos traen "Betábara".'),
      imp=('Ali João Batista apresentou Jesus como o Cordeiro de Deus.', 'Allí Juan el Bautista presentó a Jesús como el Cordero de Dios.'),
      pes=['John', 'Jesus', 'Andrew'], evs=[ev('O testemunho de João', 'El testimonio de Juan', 'John 1:28-34')],
      disc=('A localização é discutida. A tradição e muitos estudiosos apontam al-Maghtas, perto da foz do Jordão; outros propõem lugares mais ao norte.',
            'La ubicación se discute. La tradición y muchos estudiosos señalan al-Maghtas, cerca de la desembocadura del Jordán; otros proponen lugares más al norte.'))
lugar('betfage', 'Bethphage', 'Betfagé', 'Betfagé', hoje=('at-Tur, monte das Oliveiras', 'at-Tur, monte de los Olivos'),
      ctx=('Aldeia no monte das Oliveiras, no caminho de Betânia a Jerusalém.', 'Aldea en el monte de los Olivos, en el camino de Betania a Jerusalén.'),
      imp=('Dali Jesus mandou buscar o jumentinho para a entrada em Jerusalém.', 'Desde allí Jesús mandó traer el pollino para la entrada en Jerusalén.'),
      pes=['Jesus'], evs=[ev('Preparação da entrada triunfal', 'Preparación de la entrada triunfal', 'Matt 21:1-7')])
lugar('mar_galileia', 'Sea of Galilee', 'Mar da Galileia', 'Mar de Galilea', tipo='agua', hoje=('Lago de Tiberíades (Kinneret), Israel', 'Lago de Tiberíades (Kinéret), Israel'),
      ctx=('Lago de água doce a cerca de 210 m abaixo do nível do mar, com uns 21 km de comprimento. Também chamado Quinerete, Genesaré e mar de Tiberíades.',
           'Lago de agua dulce a unos 210 m bajo el nivel del mar, de unos 21 km de largo. También llamado Cineret, Genesaret y mar de Tiberíades.'),
      imp=('Cenário de grande parte do ministério de Jesus: chamado dos pescadores, tempestade acalmada, Jesus andando sobre as águas.',
           'Escenario de gran parte del ministerio de Jesús: llamado de los pescadores, tempestad calmada, Jesús caminando sobre las aguas.'),
      pes=['Jesus', 'Peter', 'Andrew', 'John'],
      evs=[ev('Chamado dos pescadores', 'Llamado de los pescadores', 'Mark 1:16-20'), ev('A tempestade acalmada', 'La tempestad calmada', 'Mark 4:35-41'),
           ev('Jesus anda sobre as águas', 'Jesús camina sobre las aguas', 'Matt 14:22-33'), ev('A pesca depois da ressurreição', 'La pesca después de la resurrección', 'John 21:1-14')])
lugar('jordao', 'Jordan', 'Rio Jordão', 'Río Jordán', tipo='agua', hoje=('Rio Jordão', 'Río Jordán'),
      ctx=('Rio que desce do monte Hermom, passa pelo mar da Galileia e termina no mar Morto, no vale mais profundo da Terra.',
           'Río que baja del monte Hermón, pasa por el mar de Galilea y termina en el mar Muerto, en el valle más profundo de la Tierra.'),
      imp=('Israel o atravessou para entrar em Canaã; nele Jesus foi batizado por João.', 'Israel lo cruzó para entrar en Canaán; en él Jesús fue bautizado por Juan.'),
      pes=['Joshua', 'Elijah', 'Elisha', 'Naaman', 'John', 'Jesus'],
      evs=[ev('Travessia do Jordão', 'Cruce del Jordán', 'Josh 3:14-17'), ev('Naamã é curado', 'Naamán es sanado', '2Kgs 5:14'),
           ev('Batismo de Jesus', 'Bautismo de Jesús', 'Matt 3:13-17')])
lugar('mar_morto', 'Salt Sea', 'Mar Morto (mar Salgado)', 'Mar Muerto (mar Salado)', tipo='agua', hoje=('Mar Morto', 'Mar Muerto'),
      ctx=('Lago salgado no ponto mais baixo da superfície da Terra. A forma atual do mar Morto é bem menor que a antiga: o nível baixou muito no último século.',
           'Lago salado en el punto más bajo de la superficie de la Tierra. La forma actual del mar Muerto es mucho menor que la antigua: el nivel bajó mucho en el último siglo.'),
      imp=('Na Bíblia é o "mar Salgado" ou "mar da Arabá". Ezequiel viu suas águas saradas pelo rio que sai do Templo.', 'En la Biblia es el "mar Salado" o "mar del Arabá". Ezequiel vio sus aguas sanadas por el río que sale del Templo.'),
      pes=['Abraham', 'Ezekiel'], evs=[ev('Vale de Sidim, o mar Salgado', 'Valle de Sidim, el mar Salado', 'Gen 14:3'), ev('Visão do rio que dá vida', 'Visión del río que da vida', 'Ezek 47:8-10')])
lugar('hermom', 'Mount Hermon', 'Monte Hermom', 'Monte Hermón', tipo='monte', hoje=('Monte Hermom (Jabal al-Shaykh), fronteira Síria-Líbano', 'Monte Hermón (Jabal al-Shaykh), frontera Siria-Líbano'),
      ctx=('Maciço de cerca de 2.800 m, coberto de neve no inverno; suas águas alimentam o Jordão.', 'Macizo de unos 2.800 m, cubierto de nieve en invierno; sus aguas alimentan el Jordán.'),
      imp=('Limite norte da terra conquistada por Josué; o salmista compara a unidade ao orvalho do Hermom.', 'Límite norte de la tierra conquistada por Josué; el salmista compara la unidad con el rocío del Hermón.'),
      pes=['Joshua'], evs=[ev('Limite norte da conquista', 'Límite norte de la conquista', 'Josh 11:17'), ev('O orvalho do Hermom', 'El rocío del Hermón', 'Ps 133:3')])

# ===== Jerusalém no tempo de Jesus =====
lugar('monte_templo', 'Mount Moriah', 'Monte do Templo (monte Moriá)', 'Monte del Templo (monte Moriah)', tipo='monte',
      hoje=('Monte do Templo / Haram al-Sharif, Jerusalém', 'Monte del Templo / Haram al-Sharif, Jerusalén'),
      ctx=('Colina onde Salomão construiu o Templo. No século I, Herodes ampliou a esplanada e reconstruiu o santuário; os romanos o destruíram em 70 d.C.',
           'Colina donde Salomón construyó el Templo. En el siglo I, Herodes amplió la explanada y reconstruyó el santuario; los romanos lo destruyeron en el año 70 d.C.'),
      imp=('Jesus ensinou nos átrios do Templo, expulsou os vendilhões e anunciou sua destruição.', 'Jesús enseñó en los atrios del Templo, expulsó a los mercaderes y anunció su destrucción.'),
      pes=['Solomon', 'Jesus', 'Peter', 'John'],
      evs=[ev('Salomão constrói no monte Moriá', 'Salomón construye en el monte Moriah', '2Chr 3:1'), ev('Purificação do Templo', 'Purificación del Templo', 'Mark 11:15-18'),
           ev('Jesus anuncia a destruição do Templo', 'Jesús anuncia la destrucción del Templo', 'Mark 13:1-2'), ev('Cura na porta Formosa', 'Sanidad en la puerta la Hermosa', 'Acts 3:1-10')])
lugar('siloe', 'Siloam', 'Tanque de Siloé', 'Estanque de Siloé', tipo='agua', hoje=('Tanque de Siloé, Cidade de Davi, Jerusalém', 'Estanque de Siloé, Ciudad de David, Jerusalén'),
      ctx=('Tanque no extremo sul da Cidade de Davi, alimentado pelo túnel de Ezequias. Um tanque do século I foi escavado ali a partir de 2004.',
           'Estanque en el extremo sur de la Ciudad de David, alimentado por el túnel de Ezequías. Un estanque del siglo I fue excavado allí desde 2004.'),
      imp=('Jesus mandou o cego de nascença lavar-se no tanque de Siloé, e ele voltou vendo.', 'Jesús mandó al ciego de nacimiento lavarse en el estanque de Siloé, y volvió viendo.'),
      pes=['Jesus', 'Hezekiah', 'Nehemiah'], evs=[ev('Cura do cego de nascença', 'Sanidad del ciego de nacimiento', 'John 9:1-11'), ev('A torre de Siloé', 'La torre de Siloé', 'Luke 13:4')])
lugar('betesda', 'Bethesda', 'Tanque de Betesda', 'Estanque de Betesda', tipo='agua', hoje=('junto à igreja de Santa Ana, Jerusalém', 'junto a la iglesia de Santa Ana, Jerusalén'),
      ctx=('Tanque com cinco pórticos junto à porta das Ovelhas, ao norte do Templo; escavações revelaram dois tanques no local.',
           'Estanque con cinco pórticos junto a la puerta de las Ovejas, al norte del Templo; las excavaciones revelaron dos estanques en el lugar.'),
      imp=('Ali Jesus curou um homem doente havia trinta e oito anos.', 'Allí Jesús sanó a un hombre enfermo desde hacía treinta y ocho años.'),
      pes=['Jesus'], evs=[ev('Cura do paralítico de Betesda', 'Sanidad del paralítico de Betesda', 'John 5:1-15')])
lugar('getsemani', 'Gethsemane', 'Getsêmani', 'Getsemaní', tipo='jardim', hoje=('Getsêmani, ao pé do monte das Oliveiras', 'Getsemaní, al pie del monte de los Olivos'),
      ctx=('Horto ("lagar de azeite") além do vale do Cedrom, ao pé do monte das Oliveiras.', 'Huerto ("prensa de aceite") al otro lado del valle del Cedrón, al pie del monte de los Olivos.'),
      imp=('Jesus orou ali na noite em que foi traído e preso.', 'Jesús oró allí la noche en que fue traicionado y arrestado.'),
      pes=['Jesus', 'Peter', 'John', 'Judas'], evs=[ev('A oração no Getsêmani', 'La oración en Getsemaní', 'Matt 26:36-46'), ev('A prisão de Jesus', 'El arresto de Jesús', 'Mark 14:32-50')])
lugar('oliveiras', 'Mount of Olives', 'Monte das Oliveiras', 'Monte de los Olivos', tipo='monte', hoje=('Monte das Oliveiras, Jerusalém', 'Monte de los Olivos, Jerusalén'),
      ctx=('Elevação a leste de Jerusalém, separada da cidade pelo vale do Cedrom, com vista sobre o Templo.', 'Elevación al este de Jerusalén, separada de la ciudad por el valle del Cedrón, con vista sobre el Templo.'),
      imp=('Jesus chorou sobre Jerusalém, ensinou sobre os últimos tempos e subiu ao céu a partir dali.', 'Jesús lloró sobre Jerusalén, enseñó sobre los últimos tiempos y ascendió al cielo desde allí.'),
      pes=['David', 'Jesus'], evs=[ev('Davi foge de Absalão', 'David huye de Absalón', '2Sam 15:30'), ev('Sermão profético', 'Sermón profético', 'Matt 24:3'),
           ev('A ascensão', 'La ascensión', 'Acts 1:9-12'), ev('Profecia de Zacarias', 'Profecía de Zacarías', 'Zech 14:4')])
lugar('golgota', 'Golgotha', 'Gólgota (Calvário)', 'Gólgota (Calvario)', tipo='lugar', orig='Γολγοθᾶ',
      hoje=('Igreja do Santo Sepulcro (identificação tradicional)', 'Iglesia del Santo Sepulcro (identificación tradicional)'),
      ctx=('"Lugar da Caveira", fora da muralha mas perto da cidade, junto a um horto com um sepulcro novo.', '"Lugar de la Calavera", fuera del muro pero cerca de la ciudad, junto a un huerto con un sepulcro nuevo.'),
      imp=('Lugar da crucificação de Jesus; o sepulcro ficava perto dali.', 'Lugar de la crucifixión de Jesús; el sepulcro estaba cerca de allí.'),
      pes=['Jesus', 'Mary', 'John', 'JosephArimathea', 'Nicodemus', 'Simon'],
      evs=[ev('A crucificação', 'La crucifixión', 'John 19:16-30'), ev('O sepultamento', 'La sepultura', 'John 19:38-42'), ev('O túmulo vazio', 'La tumba vacía', 'John 20:1-18')],
      disc=('A Igreja do Santo Sepulcro é a identificação mais aceita pelos estudiosos. O "Jardim do Túmulo" (Calvário de Gordon) é uma proposta do século XIX com pouco apoio arqueológico.',
            'La Iglesia del Santo Sepulcro es la identificación más aceptada por los estudiosos. El "Jardín de la Tumba" (Calvario de Gordon) es una propuesta del siglo XIX con poco apoyo arqueológico.'))
lugar('cedrom', 'Kidron', 'Vale do Cedrom', 'Valle del Cedrón', tipo='vale', hoje=('Vale do Cedrom, Jerusalém', 'Valle del Cedrón, Jerusalén'),
      ctx=('Vale entre a cidade e o monte das Oliveiras; só tem água na estação das chuvas.', 'Valle entre la ciudad y el monte de los Olivos; solo tiene agua en la temporada de lluvias.'),
      imp=('Davi o atravessou fugindo de Absalão; Jesus o atravessou na noite da prisão.', 'David lo cruzó huyendo de Absalón; Jesús lo cruzó la noche del arresto.'),
      pes=['David', 'Jesus'], evs=[ev('Davi atravessa o Cedrom', 'David cruza el Cedrón', '2Sam 15:23'), ev('Jesus atravessa o Cedrom', 'Jesús cruza el Cedrón', 'John 18:1')])
lugar('hinom', 'Valley of Hinnom', 'Vale de Hinom', 'Valle de Hinom', tipo='vale', hoje=('Vale de Hinom (Ge-Hinnom), Jerusalém', 'Valle de Hinom (Ge-Hinnom), Jerusalén'),
      ctx=('Vale ao sul e a oeste da cidade antiga.', 'Valle al sur y al oeste de la ciudad antigua.'),
      imp=('Lugar de sacrifícios idólatras condenados pelos profetas; seu nome deu origem à palavra "Geena".', 'Lugar de sacrificios idólatras condenados por los profetas; su nombre dio origen a la palabra "Gehena".'),
      evs=[ev('Jeremias denuncia Tofete', 'Jeremías denuncia Tofet', 'Jer 7:31-32'), ev('Limite entre Judá e Benjamim', 'Límite entre Judá y Benjamín', 'Josh 15:8')])
lugar('palacio_herodes', 'Herod’s palace', 'Palácio de Herodes', 'Palacio de Herodes', tipo='lugar', hoje=('Cidadela (Torre de Davi), Jerusalém', 'Ciudadela (Torre de David), Jerusalén'),
      ctx=('Palácio fortificado construído por Herodes, o Grande, no lado oeste da cidade alta; os governadores romanos ficavam ali quando vinham a Jerusalém.',
           'Palacio fortificado construido por Herodes el Grande en el lado oeste de la ciudad alta; los gobernadores romanos se alojaban allí cuando venían a Jerusalén.'),
      imp=('Provável lugar do pretório e do Pavimento (Gabatá), onde Pilatos se sentou no tribunal e entregou Jesus para ser crucificado.', 'Probable lugar del pretorio y del Enlosado (Gabata), donde Pilato se sentó en el tribunal y entregó a Jesús para ser crucificado.'),
      pes=['Herod', 'Pilate', 'Jesus'], evs=[ev('Jesus no pretório', 'Jesús en el pretorio', 'Mark 15:16-20'), ev('Gabatá: Pilatos no tribunal', 'Gabata: Pilato en el tribunal', 'John 19:13-16')],
      disc=('Muitos estudiosos situam o pretório e o Pavimento (Gabatá) neste palácio, a oeste; a tradição antiga os situava na fortaleza Antônia, junto ao Templo.',
            'Muchos estudiosos sitúan el pretorio y el Enlosado (Gabata) en este palacio, al oeste; la tradición antigua los situaba en la fortaleza Antonia, junto al Templo.'))
lugar('acedama', 'Akeldama', 'Campo de Sangue (Aceldama)', 'Campo de Sangre (Acéldama)', tipo='lugar', hoje=('vale de Hinom (tradicional)', 'valle de Hinom (tradicional)'),
      ctx=('Campo comprado com as trinta moedas de prata, usado para sepultar estrangeiros.', 'Campo comprado con las treinta piezas de plata, usado para sepultar a extranjeros.'),
      imp=('Lembra o fim de Judas e o cumprimento das Escrituras.', 'Recuerda el fin de Judas y el cumplimiento de las Escrituras.'),
      pes=['Judas'], evs=[ev('O campo do oleiro', 'El campo del alfarero', 'Matt 27:3-10'), ev('Aceldama', 'Acéldama', 'Acts 1:18-19')],
      disc=('O lugar mostrado segue a tradição cristã antiga, no encontro dos vales de Hinom e do Cedrom. O texto bíblico não dá a localização exata do campo.',
            'El lugar mostrado sigue la tradición cristiana antigua, en el encuentro de los valles de Hinom y del Cedrón. El texto bíblico no da la ubicación exacta del campo.'))

# ===== Êxodo =====
DISC_EXODO = ('A rota do Êxodo e a maior parte dos lugares do deserto não são identificados com segurança. O mapa mostra hipóteses de estudiosos, não um trajeto comprovado.',
              'La ruta del Éxodo y la mayor parte de los lugares del desierto no están identificados con seguridad. El mapa muestra hipótesis de estudiosos, no un trayecto comprobado.')
lugar('ramesses', 'Rameses', 'Ramessés', 'Ramesés', hoje=('Qantir (Pi-Ramessés), delta do Nilo, Egito', 'Qantir (Pi-Ramsés), delta del Nilo, Egipto'),
      ctx=('Cidade-armazém no delta oriental do Nilo, na região de Gósen.', 'Ciudad de almacenaje en el delta oriental del Nilo, en la región de Gosén.'),
      imp=('Os israelitas trabalharam na construção de Ramessés; dali partiu o Êxodo.', 'Los israelitas trabajaron en la construcción de Ramesés; de allí partió el Éxodo.'),
      pes=['Moses', 'Pharaoh', 'Israelites'], evs=[ev('Cidades-armazéns de Pitom e Ramessés', 'Ciudades de almacenaje Pitón y Ramesés', 'Ex 1:11'), ev('Partida de Ramessés', 'Salida de Ramesés', 'Ex 12:37')],
      disc=('A maioria dos egiptólogos identifica Ramessés com Pi-Ramessés (Qantir); outros propuseram Tânis.', 'La mayoría de los egiptólogos identifica Ramesés con Pi-Ramsés (Qantir); otros propusieron Tanis.'))
lugar('sucote', 'Succoth 2', 'Sucote', 'Sucot', hoje=('Tell el-Maskhuta, Egito (proposta)', 'Tell el-Maskhuta, Egipto (propuesta)'),
      ctx=('Primeiro acampamento depois de Ramessés.', 'Primer campamento después de Ramesés.'), imp=('Ali os israelitas assaram os pães sem fermento.', 'Allí los israelitas cocieron los panes sin levadura.'),
      pes=['Israelites'], evs=[ev('Primeiro acampamento', 'Primer campamento', 'Ex 12:37-39')], disc=DISC_EXODO)
lugar('eta', 'Etham', 'Etã', 'Etam', hoje=('não identificado', 'no identificado'),
      ctx=('Acampamento "à beira do deserto".', 'Campamento "a la entrada del desierto".'), imp=('Ali Deus guiou o povo com a coluna de nuvem e de fogo.', 'Allí Dios guió al pueblo con la columna de nube y de fuego.'),
      pes=['Israelites'], evs=[ev('Coluna de nuvem e de fogo', 'Columna de nube y de fuego', 'Ex 13:20-22')], disc=DISC_EXODO)
lugar('pi_hairote', 'Pi-hahiroth', 'Pi-Hairote', 'Pi-hahirot', hoje=('não identificado', 'no identificado'),
      ctx=('Acampamento junto ao mar, entre Migdol e o mar, diante de Baal-Zefom.', 'Campamento junto al mar, entre Migdol y el mar, frente a Baal-zefón.'),
      imp=('Último acampamento antes da travessia do mar.', 'Último campamento antes del cruce del mar.'), pes=['Moses', 'Pharaoh'],
      evs=[ev('Acampamento junto ao mar', 'Campamento junto al mar', 'Ex 14:1-9')], disc=DISC_EXODO)
lugar('mar_vermelho', 'Red Sea 1', 'Mar Vermelho (Yam Suf)', 'Mar Rojo (Yam Suf)', tipo='agua', hoje=('local da travessia discutido', 'lugar del cruce discutido'),
      ctx=('O hebraico "Yam Suf" significa literalmente "mar de juncos"; a mesma expressão designa o golfo de Ácaba em outros textos.',
           'El hebreo "Yam Suf" significa literalmente "mar de juncos"; la misma expresión designa el golfo de Áqaba en otros textos.'),
      imp=('Deus abriu o mar e Israel passou a pé enxuto; o cântico de Moisés celebra essa libertação.', 'Dios abrió el mar e Israel pasó en seco; el cántico de Moisés celebra esa liberación.'),
      pes=['Moses', 'Miriam', 'Pharaoh', 'Israelites'], evs=[ev('A travessia do mar', 'El cruce del mar', 'Ex 14:21-31'), ev('O cântico de Moisés', 'El cántico de Moisés', 'Ex 15:1-21')],
      disc=('O local da travessia é muito discutido: lagos do istmo de Suez, golfo de Suez ou golfo de Ácaba são as principais propostas.',
            'El lugar del cruce es muy discutido: lagos del istmo de Suez, golfo de Suez o golfo de Áqaba son las principales propuestas.'))
lugar('mara', 'Marah', 'Mara', 'Mara', hoje=('Ain Hawarah, Sinai (proposta)', 'Ain Hawarah, Sinaí (propuesta)'),
      ctx=('Fonte de água amarga a três dias do mar.', 'Fuente de agua amarga a tres días del mar.'), imp=('Deus tornou doce a água amarga e se revelou como "o Senhor que te sara".', 'Dios endulzó el agua amarga y se reveló como "el Señor tu sanador".'),
      pes=['Moses', 'Israelites'], evs=[ev('Águas amargas tornadas doces', 'Aguas amargas endulzadas', 'Ex 15:22-26')], disc=DISC_EXODO)
lugar('elim', 'Elim', 'Elim', 'Elim', hoje=('Wadi Gharandal, Sinai (proposta)', 'Wadi Gharandal, Sinaí (propuesta)'),
      ctx=('Oásis com doze fontes e setenta palmeiras.', 'Oasis con doce fuentes y setenta palmeras.'), imp=('Lugar de descanso depois de Mara.', 'Lugar de descanso después de Mara.'),
      pes=['Israelites'], evs=[ev('Doze fontes e setenta palmeiras', 'Doce fuentes y setenta palmeras', 'Ex 15:27')], disc=DISC_EXODO)
lugar('refidim', 'Rephidim', 'Refidim', 'Refidim', hoje=('Wadi Rufaiyil, Sinai (proposta)', 'Wadi Rufaiyil, Sinaí (propuesta)'),
      ctx=('Acampamento antes do monte Sinai.', 'Campamento antes del monte Sinaí.'), imp=('Água da rocha e vitória sobre Amaleque enquanto Moisés orava com as mãos levantadas.', 'Agua de la roca y victoria sobre Amalec mientras Moisés oraba con las manos levantadas.'),
      pes=['Moses', 'Aaron', 'Joshua'], evs=[ev('Água da rocha', 'Agua de la roca', 'Ex 17:1-7'), ev('Vitória sobre Amaleque', 'Victoria sobre Amalec', 'Ex 17:8-16')], disc=DISC_EXODO)
lugar('sinai', 'Mount Sinai', 'Monte Sinai (Horebe)', 'Monte Sinaí (Horeb)', tipo='monte', hoje=('Jebel Musa, Sinai (tradicional)', 'Jebel Musa, Sinaí (tradicional)'),
      ctx=('Monte também chamado Horebe, onde Israel acampou quase um ano.', 'Monte también llamado Horeb, donde Israel acampó casi un año.'),
      imp=('Deus fez aliança com Israel e deu os Dez Mandamentos. Ali Moisés viu a sarça ardente e, séculos depois, Elias ouviu a voz suave de Deus.',
           'Dios hizo pacto con Israel y dio los Diez Mandamientos. Allí Moisés vio la zarza ardiente y, siglos después, Elías oyó la voz suave de Dios.'),
      pes=['Moses', 'Aaron', 'Elijah', 'Israelites'],
      evs=[ev('A sarça ardente', 'La zarza ardiente', 'Ex 3:1-6'), ev('Os Dez Mandamentos', 'Los Diez Mandamientos', 'Ex 20:1-17'), ev('Elias no Horebe', 'Elías en Horeb', '1Kgs 19:8-13')],
      disc=('A localização do Sinai é discutida. Jebel Musa é a tradição desde a Antiguidade cristã; outras propostas incluem Har Karkom, Jebel Sin Bishar e montes na Arábia (Midiã).',
            'La ubicación del Sinaí se discute. Jebel Musa es la tradición desde la Antigüedad cristiana; otras propuestas incluyen Har Karkom, Jebel Sin Bishar y montes en Arabia (Madián).'))
lugar('cades', 'Kadesh-barnea', 'Cades-Barneia', 'Cades-barnea', hoje=('Ain el-Qudeirat, Sinai, Egito', 'Ain el-Qudeirat, Sinaí, Egipto'),
      ctx=('Oásis no deserto de Zim/Parã, na fronteira sul de Canaã.', 'Oasis en el desierto de Zin/Parán, en la frontera sur de Canaán.'),
      imp=('De Cades foram enviados os doze espias; ali Israel se rebelou e passou grande parte dos quarenta anos.', 'Desde Cades fueron enviados los doce espías; allí Israel se rebeló y pasó gran parte de los cuarenta años.'),
      pes=['Moses', 'Aaron', 'Miriam', 'Joshua'], evs=[ev('Os doze espias', 'Los doce espías', 'Num 13:1-33'), ev('Águas de Meribá', 'Aguas de Meriba', 'Num 20:1-13')])
lugar('eziom', 'Ezion-geber', 'Eziom-Geber', 'Ezión-geber', hoje=('golfo de Ácaba (local exato discutido)', 'golfo de Áqaba (lugar exacto discutido)'),
      ctx=('Porto no extremo norte do golfo de Ácaba.', 'Puerto en el extremo norte del golfo de Áqaba.'), imp=('Acampamento do Êxodo; depois, porto da frota de Salomão.', 'Campamento del Éxodo; después, puerto de la flota de Salomón.'),
      pes=['Moses', 'Solomon'], evs=[ev('Acampamento em Eziom-Geber', 'Campamento en Ezión-geber', 'Num 33:35'), ev('A frota de Salomão', 'La flota de Salomón', '1Kgs 9:26')],
      disc=('Propostas: ilha de Jezirat Faraun, Tell el-Kheleifeh e a área da atual Ácaba/Eilat.', 'Propuestas: isla de Jezirat Faraun, Tell el-Kheleifeh y el área de la actual Áqaba/Eilat.'))
lugar('nebo', 'Mount Nebo', 'Monte Nebo', 'Monte Nebo', tipo='monte', hoje=('Monte Nebo, Jordânia', 'Monte Nebo, Jordania'),
      ctx=('Monte das montanhas de Abarim, em Moabe, diante de Jericó.', 'Monte de las montañas de Abarim, en Moab, frente a Jericó.'),
      imp=('Dali Moisés viu a Terra Prometida antes de morrer.', 'Desde allí Moisés vio la Tierra Prometida antes de morir.'),
      pes=['Moses'], evs=[ev('Moisés vê a terra e morre', 'Moisés ve la tierra y muere', 'Deut 34:1-6')],
      disc=('A Bíblia situa o Nebo nos montes de Abarim, diante de Jericó. A identificação com a serra de Siyagha, na Jordânia, é tradicional; as obras de referência indicam pontos um pouco diferentes da mesma serra.',
            'La Biblia sitúa el Nebo en los montes de Abarim, frente a Jericó. La identificación con la sierra de Siyagha, en Jordania, es tradicional; las obras de referencia indican puntos un poco diferentes de la misma sierra.'))
lugar('jerico', 'Jericho 1', 'Jericó', 'Jericó', hoje=('Tell es-Sultan, Jericó, Cisjordânia', 'Tell es-Sultán, Jericó, Cisjordania'),
      ctx=('Cidade-oásis no vale do Jordão, uma das cidades mais antigas habitadas do mundo.', 'Ciudad oasis en el valle del Jordán, una de las ciudades habitadas más antiguas del mundo.'),
      imp=('Primeira cidade conquistada por Israel em Canaã; Raabe escondeu os espias.', 'Primera ciudad conquistada por Israel en Canaán; Rahab escondió a los espías.'),
      pes=['Joshua', 'Rahab', 'Elisha'], evs=[ev('Raabe e os espias', 'Rahab y los espías', 'Josh 2:1-21'), ev('A queda de Jericó', 'La caída de Jericó', 'Josh 6:1-27'), ev('Eliseu sara as águas', 'Eliseo sana las aguas', '2Kgs 2:19-22')])
lugar('gosen', 'Goshen 1', 'Gósen', 'Gosén', tipo='regiao', hoje=('delta oriental do Nilo, Egito', 'delta oriental del Nilo, Egipto'),
      ctx=('Região de pastagens no delta oriental do Nilo.', 'Región de pastos en el delta oriental del Nilo.'), imp=('Ali Jacó e seus filhos se estabeleceram no tempo de José.', 'Allí Jacob y sus hijos se establecieron en tiempos de José.'),
      pes=['Jacob', 'Joseph2'], evs=[ev('Israel se estabelece em Gósen', 'Israel se establece en Gosén', 'Gen 47:1-6'), ev('Gósen poupada das pragas', 'Gosén librada de las plagas', 'Ex 8:22')])
lugar('egito', 'Egypt', 'Egito', 'Egipto', tipo='regiao', hoje=('Egito', 'Egipto'),
      ctx=('Reino ao longo do Nilo, uma das civilizações mais antigas.', 'Reino a lo largo del Nilo, una de las civilizaciones más antiguas.'),
      imp=('Terra da escravidão de Israel e do Êxodo; também refúgio de Jesus quando criança.', 'Tierra de la esclavitud de Israel y del Éxodo; también refugio de Jesús cuando era niño.'),
      pes=['Joseph2', 'Moses', 'Pharaoh', 'Jesus'], evs=[ev('José no Egito', 'José en Egipto', 'Gen 41:41-43'), ev('Fuga para o Egito', 'Huida a Egipto', 'Matt 2:13-15')])
lugar('midia', 'Midian', 'Midiã', 'Madián', tipo='regiao', hoje=('noroeste da Arábia (região)', 'noroeste de Arabia (región)'),
      ctx=('Terra dos midianitas, a leste do golfo de Ácaba.', 'Tierra de los madianitas, al este del golfo de Áqaba.'), imp=('Moisés viveu ali quarenta anos com Jetro.', 'Moisés vivió allí cuarenta años con Jetro.'),
      pes=['Moses', 'Jethro'], evs=[ev('Moisés foge para Midiã', 'Moisés huye a Madián', 'Ex 2:15-22')])

# ===== Viagens de Paulo =====
lugar('antioquia', 'Antioch 1', 'Antioquia da Síria', 'Antioquía de Siria', hoje=('Antáquia (Antakya), Turquia', 'Antakya, Turquía'),
      ctx=('Capital da província romana da Síria e uma das maiores cidades do Império.', 'Capital de la provincia romana de Siria y una de las mayores ciudades del Imperio.'),
      imp=('Ali os discípulos foram chamados cristãos pela primeira vez. A igreja de Antioquia enviou Paulo e Barnabé e foi a base das viagens missionárias.',
           'Allí los discípulos fueron llamados cristianos por primera vez. La iglesia de Antioquía envió a Pablo y Bernabé y fue la base de los viajes misioneros.'),
      pes=['Barnabas', 'Paul', 'Peter'], evs=[ev('Chamados cristãos', 'Llamados cristianos', 'Acts 11:19-26'), ev('Envio de Paulo e Barnabé', 'Envío de Pablo y Bernabé', 'Acts 13:1-3'),
           ev('Início da 2ª viagem', 'Inicio del 2.º viaje', 'Acts 15:35-41')])
lugar('seleucia', 'Seleucia', 'Selêucia', 'Seleucia', hoje=('Çevlik, perto de Samandağ, Turquia', 'Çevlik, cerca de Samandağ, Turquía'),
      ctx=('Porto de Antioquia, na foz do rio Orontes.', 'Puerto de Antioquía, en la desembocadura del río Orontes.'), imp=('Dali Paulo e Barnabé embarcaram para Chipre.', 'Desde allí Pablo y Bernabé embarcaron hacia Chipre.'),
      pes=['Paul', 'Barnabas'], evs=[ev('Embarque para Chipre', 'Embarque hacia Chipre', 'Acts 13:4')])
lugar('salamina', 'Salamis', 'Salamina', 'Salamina', hoje=('ruínas perto de Famagusta, Chipre', 'ruinas cerca de Famagusta, Chipre'),
      ctx=('Principal porto da costa leste de Chipre.', 'Principal puerto de la costa este de Chipre.'), imp=('Paulo e Barnabé pregaram nas sinagogas de Salamina.', 'Pablo y Bernabé predicaron en las sinagogas de Salamina.'),
      pes=['Paul', 'Barnabas', 'JohnMark'], evs=[ev('Pregação nas sinagogas', 'Predicación en las sinagogas', 'Acts 13:5')])
lugar('pafos', 'Paphos', 'Pafos', 'Pafos', hoje=('Pafos, Chipre', 'Pafos, Chipre'),
      ctx=('Sede do procônsul romano de Chipre, na costa oeste da ilha.', 'Sede del procónsul romano de Chipre, en la costa oeste de la isla.'),
      imp=('O procônsul Sérgio Paulo creu depois que o mago Elimas ficou cego.', 'El procónsul Sergio Paulo creyó después de que el mago Elimas quedó ciego.'),
      pes=['Paul', 'Barnabas', 'Sergius', 'Elymas'], evs=[ev('Conversão de Sérgio Paulo', 'Conversión de Sergio Paulo', 'Acts 13:6-12')])
lugar('perge', 'Perga', 'Perge', 'Perge', hoje=('ruínas perto de Antália, Turquia', 'ruinas cerca de Antalya, Turquía'),
      ctx=('Cidade da Panfília, perto da costa sul da Ásia Menor.', 'Ciudad de Panfilia, cerca de la costa sur de Asia Menor.'),
      imp=('Ali João Marcos deixou a equipe; na volta Paulo pregou em Perge.', 'Allí Juan Marcos dejó al equipo; al volver, Pablo predicó en Perge.'),
      pes=['Paul', 'Barnabas', 'JohnMark'], evs=[ev('João Marcos volta a Jerusalém', 'Juan Marcos vuelve a Jerusalén', 'Acts 13:13'), ev('Pregação em Perge', 'Predicación en Perge', 'Acts 14:25')])
lugar('antioquia_pisidia', 'Antioch 2', 'Antioquia da Pisídia', 'Antioquía de Pisidia', hoje=('ruínas perto de Yalvaç, Turquia', 'ruinas cerca de Yalvaç, Turquía'),
      ctx=('Colônia romana no planalto da Ásia Menor, na província da Galácia.', 'Colonia romana en la meseta de Asia Menor, en la provincia de Galacia.'),
      imp=('Paulo pregou na sinagoga o grande sermão de Atos 13 e se voltou para os gentios.', 'Pablo predicó en la sinagoga el gran sermón de Hechos 13 y se volvió a los gentiles.'),
      pes=['Paul', 'Barnabas'], evs=[ev('Sermão na sinagoga', 'Sermón en la sinagoga', 'Acts 13:14-41'), ev('"Nos voltamos para os gentios"', '"Nos volvemos a los gentiles"', 'Acts 13:44-52')])
lugar('iconio', 'Iconium', 'Icônio', 'Iconio', hoje=('Cônia (Konya), Turquia', 'Konya, Turquía'),
      ctx=('Cidade da Licaônia/Frígia, no planalto da Ásia Menor.', 'Ciudad de Licaonia/Frigia, en la meseta de Asia Menor.'), imp=('Muitos judeus e gregos creram, mas houve uma tentativa de apedrejar os apóstolos.', 'Muchos judíos y griegos creyeron, pero hubo un intento de apedrear a los apóstoles.'),
      pes=['Paul', 'Barnabas'], evs=[ev('Pregação em Icônio', 'Predicación en Iconio', 'Acts 14:1-6')])
lugar('listra', 'Lystra', 'Listra', 'Listra', hoje=('Hatunsaray, perto de Cônia, Turquia', 'Hatunsaray, cerca de Konya, Turquía'),
      ctx=('Colônia romana na Licaônia.', 'Colonia romana en Licaonia.'),
      imp=('Paulo curou um coxo, foi confundido com um deus e depois apedrejado. Era a cidade de Timóteo.', 'Pablo sanó a un cojo, fue confundido con un dios y después apedreado. Era la ciudad de Timoteo.'),
      pes=['Paul', 'Barnabas', 'Timothy', 'Eunice', 'Lois'], evs=[ev('Cura do coxo e apedrejamento', 'Sanidad del cojo y apedreamiento', 'Acts 14:8-20'), ev('Timóteo se une a Paulo', 'Timoteo se une a Pablo', 'Acts 16:1-3')])
lugar('derbe', 'Derbe', 'Derbe', 'Derbe', hoje=('Kerti Hüyük, Turquia (provável)', 'Kerti Hüyük, Turquía (probable)'),
      ctx=('Cidade da Licaônia, o ponto mais a leste da primeira viagem.', 'Ciudad de Licaonia, el punto más al este del primer viaje.'), imp=('Ali Paulo e Barnabé fizeram muitos discípulos antes de voltar.', 'Allí Pablo y Bernabé hicieron muchos discípulos antes de volver.'),
      pes=['Paul', 'Barnabas'], evs=[ev('Muitos discípulos em Derbe', 'Muchos discípulos en Derbe', 'Acts 14:20-21'), ev('Paulo volta a Derbe', 'Pablo vuelve a Derbe', 'Acts 16:1')])
lugar('atalia', 'Attalia', 'Atália', 'Atalia', hoje=('Antália (Antalya), Turquia', 'Antalya, Turquía'),
      ctx=('Porto da Panfília.', 'Puerto de Panfilia.'), imp=('Dali Paulo e Barnabé navegaram de volta a Antioquia.', 'Desde allí Pablo y Bernabé navegaron de regreso a Antioquía.'),
      pes=['Paul', 'Barnabas'], evs=[ev('Volta a Antioquia', 'Regreso a Antioquía', 'Acts 14:25-26')])
lugar('tarso', 'Tarsus', 'Tarso', 'Tarso', hoje=('Tarso, Turquia', 'Tarso, Turquía'),
      ctx=('Principal cidade da Cilícia, centro de cultura grega.', 'Principal ciudad de Cilicia, centro de cultura griega.'), imp=('Cidade natal de Paulo, "cidade não insignificante".', 'Ciudad natal de Pablo, "ciudad no insignificante".'),
      pes=['Paul', 'Barnabas'], evs=[ev('Paulo, cidadão de Tarso', 'Pablo, ciudadano de Tarso', 'Acts 21:39'), ev('Barnabé busca Saulo em Tarso', 'Bernabé busca a Saulo en Tarso', 'Acts 11:25-26')])
lugar('troade', 'Troas', 'Trôade', 'Troas', hoje=('Alexandria Troas, perto de Dalyan, Turquia', 'Alejandría de Troas, cerca de Dalyan, Turquía'),
      ctx=('Porto na costa noroeste da Ásia Menor, perto da antiga Troia.', 'Puerto en la costa noroeste de Asia Menor, cerca de la antigua Troya.'),
      imp=('Ali Paulo teve a visão do homem macedônio; mais tarde, ressuscitou Êutico.', 'Allí Pablo tuvo la visión del varón macedonio; más tarde resucitó a Eutico.'),
      pes=['Paul', 'Luke', 'Eutychus'], evs=[ev('A visão do macedônio', 'La visión del macedonio', 'Acts 16:8-10'), ev('Êutico', 'Eutico', 'Acts 20:6-12')])
lugar('samotracia', 'Samothrace', 'Samotrácia', 'Samotracia', tipo='ilha', hoje=('Samotrácia, Grécia', 'Samotracia, Grecia'),
      ctx=('Ilha montanhosa no norte do mar Egeu.', 'Isla montañosa en el norte del mar Egeo.'), imp=('Escala da viagem de Trôade a Neápolis.', 'Escala del viaje de Troas a Neápolis.'),
      pes=['Paul'], evs=[ev('Escala em Samotrácia', 'Escala en Samotracia', 'Acts 16:11')])
lugar('neapolis', 'Neapolis', 'Neápolis', 'Neápolis', hoje=('Kavala, Grécia', 'Kavala, Grecia'),
      ctx=('Porto de Filipos.', 'Puerto de Filipos.'), imp=('Primeiro lugar da Europa onde Paulo desembarcou.', 'Primer lugar de Europa donde Pablo desembarcó.'),
      pes=['Paul'], evs=[ev('Desembarque em Neápolis', 'Desembarco en Neápolis', 'Acts 16:11')])
lugar('filipos', 'Philippi', 'Filipos', 'Filipos', orig='Φίλιπποι', hoje=('ruínas de Filipos, perto de Kavala, Grécia', 'ruinas de Filipos, cerca de Kavala, Grecia'),
      ctx=('Colônia romana na Macedônia, na Via Egnácia; seus cidadãos tinham direitos de cidadãos romanos.', 'Colonia romana en Macedonia, en la Vía Egnatia; sus ciudadanos tenían derechos de ciudadanos romanos.'),
      imp=('Primeira igreja fundada por Paulo na Europa. Ali Lídia creu e o carcereiro foi convertido; mais tarde Paulo escreveu aos Filipenses.',
           'Primera iglesia fundada por Pablo en Europa. Allí Lidia creyó y el carcelero fue convertido; más tarde Pablo escribió a los Filipenses.'),
      pes=['Paul', 'Silas', 'Lydia', 'Luke', 'Timothy'],
      evs=[ev('Conversão de Lídia', 'Conversión de Lidia', 'Acts 16:12-15'), ev('Paulo e Silas na prisão', 'Pablo y Silas en la cárcel', 'Acts 16:16-34'),
           ev('Carta aos Filipenses', 'Carta a los Filipenses', 'Phil 1:1-11')])
lugar('anfipolis', 'Amphipolis', 'Anfípolis', 'Anfípolis', hoje=('Anfípolis, Grécia', 'Anfípolis, Grecia'),
      ctx=('Cidade da Macedônia junto ao rio Estrimão, na Via Egnácia.', 'Ciudad de Macedonia junto al río Estrimón, en la Vía Egnatia.'), imp=('Paulo passou por ela a caminho de Tessalônica.', 'Pablo pasó por ella camino a Tesalónica.'),
      pes=['Paul', 'Silas'], evs=[ev('De passagem', 'De paso', 'Acts 17:1')])
lugar('apolonia', 'Apollonia', 'Apolônia', 'Apolonia', hoje=('Apolônia, Grécia', 'Apolonia, Grecia'),
      ctx=('Parada na Via Egnácia entre Anfípolis e Tessalônica.', 'Parada en la Vía Egnatia entre Anfípolis y Tesalónica.'), imp=('Paulo passou por ela a caminho de Tessalônica.', 'Pablo pasó por ella camino a Tesalónica.'),
      pes=['Paul', 'Silas'], evs=[ev('De passagem', 'De paso', 'Acts 17:1')])
lugar('tessalonica', 'Thessalonica', 'Tessalônica', 'Tesalónica', hoje=('Tessalônica, Grécia', 'Tesalónica, Grecia'),
      ctx=('Capital da província romana da Macedônia e grande porto.', 'Capital de la provincia romana de Macedonia y gran puerto.'),
      imp=('Paulo pregou três sábados na sinagoga; a igreja nascida ali recebeu as duas cartas aos Tessalonicenses.', 'Pablo predicó tres sábados en la sinagoga; la iglesia nacida allí recibió las dos cartas a los Tesalonicenses.'),
      pes=['Paul', 'Silas', 'Jason'], evs=[ev('Pregação e tumulto', 'Predicación y alboroto', 'Acts 17:1-9'), ev('Carta aos Tessalonicenses', 'Carta a los Tesalonicenses', '1Thess 1:1-10')])
lugar('bereia', 'Berea', 'Bereia', 'Berea', hoje=('Véria, Grécia', 'Veria, Grecia'),
      ctx=('Cidade da Macedônia, a oeste de Tessalônica.', 'Ciudad de Macedonia, al oeste de Tesalónica.'), imp=('Os bereanos examinavam as Escrituras todos os dias para ver se as coisas eram assim.', 'Los de Berea escudriñaban cada día las Escrituras para ver si estas cosas eran así.'),
      pes=['Paul', 'Silas', 'Timothy'], evs=[ev('Os nobres bereanos', 'Los nobles de Berea', 'Acts 17:10-14')])
lugar('atenas', 'Athens', 'Atenas', 'Atenas', hoje=('Atenas, Grécia', 'Atenas, Grecia'),
      ctx=('Centro da filosofia e da cultura grega, então cidade livre na província da Acaia.', 'Centro de la filosofía y la cultura griega, entonces ciudad libre en la provincia de Acaya.'),
      imp=('Paulo pregou no Areópago sobre o "Deus desconhecido"; Dionísio e Dâmaris creram.', 'Pablo predicó en el Areópago sobre el "Dios no conocido"; Dionisio y Dámaris creyeron.'),
      pes=['Paul', 'Dionysius', 'Damaris'], evs=[ev('O discurso no Areópago', 'El discurso en el Areópago', 'Acts 17:16-34')])
lugar('corinto', 'Corinth', 'Corinto', 'Corinto', hoje=('Corinto Antiga, Grécia', 'Corinto Antiguo, Grecia'),
      ctx=('Capital da província da Acaia, no istmo entre dois mares, com portos em Lequeu e Cencreia.', 'Capital de la provincia de Acaya, en el istmo entre dos mares, con puertos en Lequeo y Cencrea.'),
      imp=('Paulo ficou ali um ano e meio com Áquila e Priscila. A igreja recebeu as cartas aos Coríntios.', 'Pablo se quedó allí un año y medio con Aquila y Priscila. La iglesia recibió las cartas a los Corintios.'),
      pes=['Paul', 'Aquila', 'Priscilla', 'Silas', 'Timothy', 'Gallio', 'Apollos'],
      evs=[ev('Paulo com Áquila e Priscila', 'Pablo con Aquila y Priscila', 'Acts 18:1-11'), ev('Paulo diante de Gálio', 'Pablo ante Galión', 'Acts 18:12-17'), ev('Cartas aos Coríntios', 'Cartas a los Corintios', '1Cor 1:1-9')])
lugar('cencreia', 'Cenchreae', 'Cencreia', 'Cencrea', hoje=('Kechries, Grécia', 'Kechries, Grecia'),
      ctx=('Porto oriental de Corinto.', 'Puerto oriental de Corinto.'), imp=('Paulo raspou a cabeça por um voto; Febe servia na igreja de Cencreia.', 'Pablo se rapó la cabeza por un voto; Febe servía en la iglesia de Cencrea.'),
      pes=['Paul', 'Phoebe'], evs=[ev('O voto de Paulo', 'El voto de Pablo', 'Acts 18:18'), ev('Febe', 'Febe', 'Rom 16:1')])
lugar('efeso', 'Ephesus', 'Éfeso', 'Éfeso', orig='Ἔφεσος', hoje=('ruínas de Éfeso, perto de Selçuk, Turquia', 'ruinas de Éfeso, cerca de Selçuk, Turquía'),
      ctx=('Grande porto e principal cidade da província da Ásia, famosa pelo templo de Ártemis. O porto antigo foi assoreado e hoje as ruínas ficam a vários quilômetros do mar.',
           'Gran puerto y principal ciudad de la provincia de Asia, famosa por el templo de Artemisa. El puerto antiguo se colmató y hoy las ruinas están a varios kilómetros del mar.'),
      imp=('Paulo ensinou ali mais de dois anos; a igreja recebeu a carta aos Efésios e a primeira das sete cartas do Apocalipse.',
           'Pablo enseñó allí más de dos años; la iglesia recibió la carta a los Efesios y la primera de las siete cartas del Apocalipsis.'),
      pes=['Paul', 'Aquila', 'Priscilla', 'Apollos', 'Timothy', 'Demetrius'],
      evs=[ev('Paulo em Éfeso', 'Pablo en Éfeso', 'Acts 19:1-20'), ev('O tumulto dos ourives', 'El alboroto de los plateros', 'Acts 19:23-41'),
           ev('Carta aos Efésios', 'Carta a los Efesios', 'Eph 1:1-14'), ev('Mensagem a Éfeso', 'Mensaje a Éfeso', 'Rev 2:1-7')])
lugar('mirra', 'Myra', 'Mirra', 'Mira', hoje=('Demre, Turquia', 'Demre, Turquía'),
      ctx=('Porto da Lícia, escala dos navios de trigo do Egito.', 'Puerto de Licia, escala de los barcos de trigo de Egipto.'), imp=('Ali Paulo foi transferido para um navio de Alexandria rumo à Itália.', 'Allí Pablo fue trasladado a una nave de Alejandría rumbo a Italia.'),
      pes=['Paul', 'Julius'], evs=[ev('Troca de navio', 'Cambio de nave', 'Acts 27:5-6')])
lugar('cnido', 'Cnidus', 'Cnido', 'Gnido', hoje=('ruínas perto de Datça, Turquia', 'ruinas cerca de Datça, Turquía'),
      ctx=('Cidade num promontório do sudoeste da Ásia Menor.', 'Ciudad en un promontorio del suroeste de Asia Menor.'), imp=('O vento contrário impediu o navio de seguir além de Cnido.', 'El viento contrario impidió a la nave seguir más allá de Gnido.'),
      pes=['Paul'], evs=[ev('Vento contrário', 'Viento contrario', 'Acts 27:7')])
lugar('bons_portos', 'Fair Havens', 'Bons Portos', 'Buenos Puertos', hoje=('Kaloi Limenes, Creta, Grécia', 'Kaloi Limenes, Creta, Grecia'),
      ctx=('Pequena baía no sul de Creta, perto de Laseia.', 'Pequeña bahía en el sur de Creta, cerca de Lasea.'), imp=('Paulo aconselhou passar o inverno ali; não foi ouvido.', 'Pablo aconsejó pasar el invierno allí; no fue escuchado.'),
      pes=['Paul', 'Julius'], evs=[ev('Conselho de Paulo', 'Consejo de Pablo', 'Acts 27:8-12')])
lugar('malta', 'Malta', 'Malta', 'Malta', tipo='ilha', hoje=('Malta', 'Malta'),
      ctx=('Ilha no centro do Mediterrâneo, chamada Melita no texto grego.', 'Isla en el centro del Mediterráneo, llamada Melita en el texto griego.'),
      imp=('Depois do naufrágio, Paulo sobreviveu à picada da víbora e curou o pai de Públio.', 'Después del naufragio, Pablo sobrevivió a la mordedura de la víbora y sanó al padre de Publio.'),
      pes=['Paul', 'Luke', 'Publius'], evs=[ev('O naufrágio', 'El naufragio', 'Acts 27:39-44'), ev('A víbora e as curas', 'La víbora y las sanidades', 'Acts 28:1-10')],
      disc=('O lugar exato do naufrágio em Malta é discutido; a "baía de São Paulo" é a tradição mais conhecida.', 'El lugar exacto del naufragio en Malta se discute; la "bahía de San Pablo" es la tradición más conocida.'))
lugar('siracusa', 'Syracuse', 'Siracusa', 'Siracusa', hoje=('Siracusa, Sicília, Itália', 'Siracusa, Sicilia, Italia'),
      ctx=('Principal cidade da Sicília.', 'Principal ciudad de Sicilia.'), imp=('Paulo ficou ali três dias.', 'Pablo se quedó allí tres días.'),
      pes=['Paul'], evs=[ev('Três dias em Siracusa', 'Tres días en Siracusa', 'Acts 28:12')])
lugar('regio', 'Rhegium', 'Régio', 'Regio', hoje=('Reggio Calabria, Itália', 'Reggio Calabria, Italia'),
      ctx=('Porto no estreito entre a Sicília e a Itália.', 'Puerto en el estrecho entre Sicilia e Italia.'), imp=('Escala da viagem a Roma.', 'Escala del viaje a Roma.'),
      pes=['Paul'], evs=[ev('Escala em Régio', 'Escala en Regio', 'Acts 28:13')])
lugar('puteoli', 'Puteoli', 'Putéoli', 'Puteoli', hoje=('Pozzuoli, perto de Nápoles, Itália', 'Pozzuoli, cerca de Nápoles, Italia'),
      ctx=('Grande porto do trigo de Roma, na baía de Nápoles.', 'Gran puerto del trigo de Roma, en la bahía de Nápoles.'), imp=('Paulo encontrou irmãos ali e ficou sete dias.', 'Pablo encontró hermanos allí y se quedó siete días.'),
      pes=['Paul'], evs=[ev('Irmãos em Putéoli', 'Hermanos en Puteoli', 'Acts 28:13-14')])
lugar('foro_apio', 'Forum of Appius', 'Foro de Ápio', 'Foro de Apio', hoje=('perto de Borgo Faiti, Itália', 'cerca de Borgo Faiti, Italia'),
      ctx=('Parada na Via Ápia, a uns 65 km de Roma.', 'Parada en la Vía Apia, a unos 65 km de Roma.'), imp=('Irmãos de Roma vieram ao encontro de Paulo, que deu graças a Deus e criou ânimo.', 'Hermanos de Roma salieron al encuentro de Pablo, quien dio gracias a Dios y cobró aliento.'),
      pes=['Paul'], evs=[ev('Os irmãos de Roma', 'Los hermanos de Roma', 'Acts 28:15')])
lugar('tres_vendas', 'Three Taverns', 'Três Vendas', 'Tres Tabernas', hoje=('perto de Cisterna di Latina, Itália', 'cerca de Cisterna di Latina, Italia'),
      ctx=('Parada na Via Ápia, a uns 50 km de Roma.', 'Parada en la Vía Apia, a unos 50 km de Roma.'), imp=('Segundo grupo de irmãos que recebeu Paulo.', 'Segundo grupo de hermanos que recibió a Pablo.'),
      pes=['Paul'], evs=[ev('Os irmãos de Roma', 'Los hermanos de Roma', 'Acts 28:15')])
lugar('roma', 'Rome', 'Roma', 'Roma', hoje=('Roma, Itália', 'Roma, Italia'),
      ctx=('Capital do Império Romano, com talvez perto de um milhão de habitantes no século I.', 'Capital del Imperio romano, con quizá cerca de un millón de habitantes en el siglo I.'),
      imp=('Paulo escreveu aos Romanos antes de ir; chegou preso e pregou dois anos em casa alugada.', 'Pablo escribió a los Romanos antes de ir; llegó preso y predicó dos años en casa alquilada.'),
      pes=['Paul', 'Aquila', 'Priscilla', 'Luke'], evs=[ev('Carta aos Romanos', 'Carta a los Romanos', 'Rom 1:7-15'), ev('Paulo em Roma', 'Pablo en Roma', 'Acts 28:16-31')])
lugar('creta', 'Crete', 'Creta', 'Creta', tipo='ilha', hoje=('Creta, Grécia', 'Creta, Grecia'),
      ctx=('Grande ilha no sul do mar Egeu.', 'Gran isla en el sur del mar Egeo.'), imp=('Paulo passou por Creta na viagem a Roma e deixou Tito ali para organizar as igrejas.', 'Pablo pasó por Creta en el viaje a Roma y dejó a Tito allí para organizar las iglesias.'),
      pes=['Paul', 'Titus'], evs=[ev('A viagem pela costa de Creta', 'El viaje por la costa de Creta', 'Acts 27:7-13'), ev('Tito em Creta', 'Tito en Creta', 'Titus 1:5')])
lugar('chipre', 'Cyprus', 'Chipre', 'Chipre', tipo='ilha', hoje=('Chipre', 'Chipre'),
      ctx=('Ilha do Mediterrâneo oriental, terra de Barnabé.', 'Isla del Mediterráneo oriental, tierra de Bernabé.'), imp=('Primeira etapa da primeira viagem missionária.', 'Primera etapa del primer viaje misionero.'),
      pes=['Barnabas', 'Paul'], evs=[ev('Barnabé, natural de Chipre', 'Bernabé, natural de Chipre', 'Acts 4:36'), ev('Pregação em Chipre', 'Predicación en Chipre', 'Acts 13:4-12')])
lugar('alexandria', 'Alexandria', 'Alexandria', 'Alejandría', hoje=('Alexandria, Egito', 'Alejandría, Egipto'),
      ctx=('Grande porto fundado por Alexandre, o Grande, centro de cultura e de uma grande comunidade judaica.', 'Gran puerto fundado por Alejandro Magno, centro de cultura y de una gran comunidad judía.'),
      imp=('Terra de Apolo; o navio de Paulo para a Itália era de Alexandria.', 'Tierra de Apolos; la nave de Pablo hacia Italia era de Alejandría.'),
      pes=['Apollos', 'Paul'], evs=[ev('Apolo, natural de Alexandria', 'Apolos, natural de Alejandría', 'Acts 18:24'), ev('Navio de Alexandria', 'Nave de Alejandría', 'Acts 27:6')])
lugar('damasco', 'Damascus', 'Damasco', 'Damasco', hoje=('Damasco, Síria', 'Damasco, Siria'),
      ctx=('Antiga cidade-oásis, capital de Arã no Antigo Testamento.', 'Antigua ciudad oasis, capital de Aram en el Antiguo Testamento.'), imp=('No caminho de Damasco, Saulo encontrou o Cristo ressuscitado.', 'En el camino a Damasco, Saulo se encontró con Cristo resucitado.'),
      pes=['Saul', 'Ananias', 'Naaman'], evs=[ev('A conversão de Saulo', 'La conversión de Saulo', 'Acts 9:1-19'), ev('Fuga num cesto', 'Huida en una canasta', '2Cor 11:32-33')])
lugar('cirene', 'Cyrene', 'Cirene', 'Cirene', hoje=('Shahhat, Líbia', 'Shahhat, Libia'),
      ctx=('Cidade grega no norte da África, com comunidade judaica.', 'Ciudad griega en el norte de África, con comunidad judía.'), imp=('Simão de Cirene levou a cruz de Jesus; cireneus estavam no Pentecostes.', 'Simón de Cirene llevó la cruz de Jesús; cireneos estaban en Pentecostés.'),
      pes=['Simon'], evs=[ev('Simão leva a cruz', 'Simón lleva la cruz', 'Mark 15:21'), ev('Cireneus em Antioquia', 'Cireneos en Antioquía', 'Acts 11:20')])

# ===== Sete igrejas =====
lugar('patmos', 'Patmos', 'Patmos', 'Patmos', tipo='ilha', hoje=('Patmos, Grécia', 'Patmos, Grecia'),
      ctx=('Pequena ilha rochosa no mar Egeu.', 'Pequeña isla rocosa en el mar Egeo.'), imp=('João estava em Patmos "por causa da palavra de Deus" quando recebeu o Apocalipse.', 'Juan estaba en Patmos "por causa de la palabra de Dios" cuando recibió el Apocalipsis.'),
      pes=['John'], evs=[ev('A visão de João', 'La visión de Juan', 'Rev 1:9-11')])
lugar('esmirna', 'Smyrna', 'Esmirna', 'Esmirna', hoje=('Izmir, Turquia', 'Esmirna (İzmir), Turquía'),
      ctx=('Grande porto da província da Ásia, rival de Éfeso.', 'Gran puerto de la provincia de Asia, rival de Éfeso.'), imp=('Igreja pobre e perseguida, chamada a ser fiel até a morte.', 'Iglesia pobre y perseguida, llamada a ser fiel hasta la muerte.'),
      evs=[ev('Mensagem a Esmirna', 'Mensaje a Esmirna', 'Rev 2:8-11')])
lugar('pergamo', 'Pergamum', 'Pérgamo', 'Pérgamo', hoje=('Bergama, Turquia', 'Bérgamo (Bergama), Turquía'),
      ctx=('Antiga capital do reino de Pérgamo, com grandes templos e o famoso altar de Zeus.', 'Antigua capital del reino de Pérgamo, con grandes templos y el famoso altar de Zeus.'),
      imp=('"Onde está o trono de Satanás"; ali morreu Antipas, testemunha fiel.', '"Donde está el trono de Satanás"; allí murió Antipas, testigo fiel.'), pes=['Antipas'],
      evs=[ev('Mensagem a Pérgamo', 'Mensaje a Pérgamo', 'Rev 2:12-17')])
lugar('tiatira', 'Thyatira', 'Tiatira', 'Tiatira', hoje=('Akhisar, Turquia', 'Akhisar, Turquía'),
      ctx=('Cidade de comércio e guildas de artesãos.', 'Ciudad de comercio y gremios de artesanos.'), imp=('Lídia, vendedora de púrpura, era de Tiatira. A igreja foi advertida sobre "Jezabel".', 'Lidia, vendedora de púrpura, era de Tiatira. La iglesia fue advertida sobre "Jezabel".'),
      pes=['Lydia', 'Jezebel'], evs=[ev('Lídia de Tiatira', 'Lidia de Tiatira', 'Acts 16:14'), ev('Mensagem a Tiatira', 'Mensaje a Tiatira', 'Rev 2:18-29')])
lugar('sardes', 'Sardis', 'Sardes', 'Sardis', hoje=('Sart, Turquia', 'Sart, Turquía'),
      ctx=('Antiga capital da Lídia, numa acrópole considerada inexpugnável.', 'Antigua capital de Lidia, en una acrópolis considerada inexpugnable.'), imp=('"Tens nome de que vives e estás morto": chamado a vigiar.', '"Tienes nombre de que vives, y estás muerto": llamado a velar.'),
      evs=[ev('Mensagem a Sardes', 'Mensaje a Sardis', 'Rev 3:1-6')])
lugar('filadelfia', 'Philadelphia', 'Filadélfia', 'Filadelfia', hoje=('Alaşehir, Turquia', 'Alaşehir, Turquía'),
      ctx=('Cidade da Lídia numa região sujeita a terremotos.', 'Ciudad de Lidia en una región sujeta a terremotos.'), imp=('Igreja de pouca força que guardou a palavra; recebeu a "porta aberta".', 'Iglesia de poca fuerza que guardó la palabra; recibió la "puerta abierta".'),
      evs=[ev('Mensagem a Filadélfia', 'Mensaje a Filadelfia', 'Rev 3:7-13')])
lugar('laodiceia', 'Laodicea', 'Laodiceia', 'Laodicea', hoje=('ruínas perto de Denizli, Turquia', 'ruinas cerca de Denizli, Turquía'),
      ctx=('Cidade rica do vale do Lico, perto de Hierápolis e Colossos.', 'Ciudad rica del valle del Lico, cerca de Hierápolis y Colosas.'), imp=('Igreja "morna", chamada a comprar ouro refinado e colírio do Senhor.', 'Iglesia "tibia", llamada a comprar oro refinado y colirio del Señor.'),
      pes=['Epaphras'], evs=[ev('Carta aos de Laodiceia', 'Carta a los de Laodicea', 'Col 4:13-16'), ev('Mensagem a Laodiceia', 'Mensaje a Laodicea', 'Rev 3:14-22')])
lugar('colossos', 'Colossae', 'Colossos', 'Colosas', hoje=('ruínas perto de Honaz, Turquia', 'ruinas cerca de Honaz, Turquía'),
      ctx=('Cidade do vale do Lico.', 'Ciudad del valle del Lico.'), imp=('Igreja fundada por Epafras, destinatária da carta aos Colossenses; Filemom e Onésimo eram dali.', 'Iglesia fundada por Epafras, destinataria de la carta a los Colosenses; Filemón y Onésimo eran de allí.'),
      pes=['Epaphras', 'Philemon', 'Onesimus'], evs=[ev('Carta aos Colossenses', 'Carta a los Colosenses', 'Col 1:1-8')])
lugar('hierapolis', 'Hierapolis', 'Hierápolis', 'Hierápolis', hoje=('Pamukkale, Turquia', 'Pamukkale, Turquía'),
      ctx=('Cidade de fontes termais no vale do Lico.', 'Ciudad de aguas termales en el valle del Lico.'), imp=('Epafras trabalhava também pelos irmãos de Hierápolis.', 'Epafras trabajaba también por los hermanos de Hierápolis.'),
      pes=['Epaphras'], evs=[ev('Epafras e Hierápolis', 'Epafras y Hierápolis', 'Col 4:13')])
lugar('mileto', 'Miletus', 'Mileto', 'Mileto', hoje=('ruínas de Mileto, Turquia', 'ruinas de Mileto, Turquía'),
      ctx=('Porto ao sul de Éfeso; o rio Meandro assoreou a baía e hoje as ruínas ficam longe do mar.', 'Puerto al sur de Éfeso; el río Meandro colmató la bahía y hoy las ruinas están lejos del mar.'),
      imp=('Paulo se despediu ali dos presbíteros de Éfeso.', 'Pablo se despidió allí de los ancianos de Éfeso.'),
      pes=['Paul', 'Trophimus'], evs=[ev('Despedida dos presbíteros', 'Despedida de los ancianos', 'Acts 20:17-38')])

# ===== Abraão e os patriarcas =====
lugar('ur', 'Ur 1', 'Ur dos caldeus', 'Ur de los caldeos', hoje=('Tell el-Muqayyar, sul do Iraque', 'Tell el-Muqayyar, sur de Irak'),
      ctx=('Cidade suméria junto ao Eufrates, uma das mais antigas e ricas da Mesopotâmia.', 'Ciudad sumeria junto al Éufrates, una de las más antiguas y ricas de Mesopotamia.'),
      imp=('Terra natal de Abrão, de onde Deus o tirou para levá-lo a Canaã.', 'Tierra natal de Abram, de donde Dios lo sacó para llevarlo a Canaán.'),
      pes=['Terah', 'Abraham', 'Sarah', 'Lot'],
      evs=[ev('Terá sai de Ur com a família', 'Taré sale de Ur con su familia', 'Gen 11:27-31'), ev('"Eu te tirei de Ur dos caldeus"', '"Yo te saqué de Ur de los caldeos"', 'Gen 15:7'), ev('Lembrado na oração dos levitas', 'Recordado en la oración de los levitas', 'Neh 9:7')],
      disc=('A identificação com Tell el-Muqayyar, no sul do Iraque, é a mais aceita. Alguns estudiosos propõem uma "Ur" no norte da Mesopotâmia, mais perto de Harã.',
            'La identificación con Tell el-Muqayyar, en el sur de Irak, es la más aceptada. Algunos estudiosos proponen una "Ur" en el norte de Mesopotamia, más cerca de Harán.'))
lugar('hara', 'Haran', 'Harã', 'Harán', hoje=('Harran, sudeste da Turquia', 'Harran, sudeste de Turquía'),
      ctx=('Cidade de caravanas no alto Eufrates (rio Balikh), na rota entre a Mesopotâmia e a Síria.', 'Ciudad de caravanas en el alto Éufrates (río Balikh), en la ruta entre Mesopotamia y Siria.'),
      imp=('Lugar onde Terá morreu e de onde Abrão partiu para Canaã. Jacó viveu ali anos com Labão.', 'Lugar donde murió Taré y de donde Abram partió hacia Canaán. Jacob vivió allí años con Labán.'),
      pes=['Terah', 'Abraham', 'Lot', 'Rebekah', 'Laban', 'Jacob'],
      evs=[ev('Terá morre em Harã', 'Taré muere en Harán', 'Gen 11:31-32'), ev('Abrão parte com 75 anos', 'Abram parte a los 75 años', 'Gen 12:4-5'), ev('Jacó foge para Harã', 'Jacob huye a Harán', 'Gen 28:10'), ev('Estêvão recorda o chamado', 'Esteban recuerda el llamado', 'Acts 7:2-4')])
lugar('siquem', 'Shechem', 'Siquém', 'Siquem', hoje=('Tell Balata, Nablus, Cisjordânia', 'Tell Balata, Nablus, Cisjordania'),
      ctx=('Cidade cananeia no passo entre os montes Ebal e Gerizim, no centro da região montanhosa.', 'Ciudad cananea en el paso entre los montes Ebal y Gerizim, en el centro de la región montañosa.'),
      imp=('Primeira parada de Abrão em Canaã, onde Deus prometeu dar a terra à sua descendência. Ali Josué renovou a aliança.', 'Primera parada de Abram en Canaán, donde Dios prometió dar la tierra a su descendencia. Allí Josué renovó el pacto.'),
      pes=['Abraham', 'Jacob', 'Dinah', 'Joshua', 'Rehoboam', 'Jeroboam'],
      evs=[ev('Promessa e altar de Abrão', 'Promesa y altar de Abram', 'Gen 12:6-7'), ev('Jacó compra um campo', 'Jacob compra un campo', 'Gen 33:18-20'), ev('Renovação da aliança', 'Renovación del pacto', 'Josh 24:1-28'), ev('Divisão do reino', 'División del reino', '1Kgs 12:1-20')])
lugar('betel', 'Bethel 1', 'Betel', 'Betel', hoje=('Beitin, Cisjordânia (identificação usual)', 'Beitin, Cisjordania (identificación usual)'),
      ctx=('Cidade cananeia chamada antes Luz, ao norte de Jerusalém.', 'Ciudad cananea llamada antes Luz, al norte de Jerusalén.'),
      imp=('Abrão levantou um altar entre Betel e Ai. Jacó viu ali a escada e chamou o lugar de "casa de Deus".', 'Abram levantó un altar entre Betel y Hai. Jacob vio allí la escalera y llamó al lugar "casa de Dios".'),
      pes=['Abraham', 'Jacob', 'Samuel', 'Jeroboam'],
      evs=[ev('Altar entre Betel e Ai', 'Altar entre Betel y Hai', 'Gen 12:8'), ev('O sonho de Jacó', 'El sueño de Jacob', 'Gen 28:10-22'), ev('Jacó volta a Betel', 'Jacob vuelve a Betel', 'Gen 35:1-15'), ev('Bezerro de ouro de Jeroboão', 'Becerro de oro de Jeroboam', '1Kgs 12:28-33')])
lugar('ai', 'Ai 1', 'Ai', 'Hai', hoje=('et-Tell, Cisjordânia (identificação tradicional)', 'et-Tell, Cisjordania (identificación tradicional)'),
      ctx=('Cidade a leste de Betel; o nome significa "a ruína".', 'Ciudad al este de Betel; el nombre significa "la ruina".'),
      imp=('Abrão acampou entre Betel e Ai. Na conquista, Israel foi derrotado ali por causa do pecado de Acã, e depois venceu.', 'Abram acampó entre Betel y Hai. En la conquista, Israel fue derrotado allí por el pecado de Acán, y después venció.'),
      pes=['Abraham', 'Joshua', 'Achan'],
      evs=[ev('Abrão acampa perto de Ai', 'Abram acampa cerca de Hai', 'Gen 12:8'), ev('Derrota e vitória em Ai', 'Derrota y victoria en Hai', 'Josh 7:1-8:29')],
      disc=('A identificação com et-Tell é tradicional, mas o sítio parece desabitado na época de Josué. Por isso alguns arqueólogos propõem Khirbet el-Maqatir.',
            'La identificación con et-Tell es tradicional, pero el sitio parece deshabitado en la época de Josué. Por eso algunos arqueólogos proponen Khirbet el-Maqatir.'))
lugar('hebrom', 'Hebron', 'Hebrom', 'Hebrón', hoje=('Hebron, Cisjordânia', 'Hebrón, Cisjordania'),
      ctx=('Cidade na parte alta da Judeia, também chamada Quiriate-Arba; perto ficavam os carvalhos de Manre.', 'Ciudad en la parte alta de Judea, también llamada Quiriat-arba; cerca estaban los encinares de Mamre.'),
      imp=('Abraão morou junto a Manre e comprou ali a caverna de Macpela, sepultura dos patriarcas. Davi reinou em Hebrom sete anos.', 'Abraham vivió junto a Mamre y compró allí la cueva de Macpela, sepultura de los patriarcas. David reinó en Hebrón siete años.'),
      pes=['Abraham', 'Sarah', 'Isaac', 'Jacob', 'David'],
      evs=[ev('Abrão muda-se para Manre', 'Abram se muda a Mamre', 'Gen 13:18'), ev('Os três visitantes', 'Los tres visitantes', 'Gen 18:1-15'), ev('Sepultura de Sara em Macpela', 'Sepultura de Sara en Macpela', 'Gen 23:1-20'), ev('Davi ungido rei em Hebrom', 'David ungido rey en Hebrón', '2Sam 2:1-4')])
lugar('berseba', 'Beersheba 1', 'Berseba', 'Beerseba', hoje=('Tel Sheva, perto de Beer-Sheva, Israel', 'Tel Sheva, cerca de Beerseba, Israel'),
      ctx=('Poço e cidade no Neguebe, limite sul da terra ("de Dã a Berseba").', 'Pozo y ciudad en el Néguev, límite sur de la tierra ("desde Dan hasta Beerseba").'),
      imp=('Abraão fez aliança ali e plantou uma tamargueira. Isaque e Jacó também ouviram Deus em Berseba.', 'Abraham hizo pacto allí y plantó un tamarisco. Isaac y Jacob también oyeron a Dios en Beerseba.'),
      pes=['Abraham', 'Isaac', 'Jacob', 'Hagar', 'Elijah'],
      evs=[ev('Aliança junto ao poço', 'Pacto junto al pozo', 'Gen 21:22-34'), ev('Deus aparece a Isaque', 'Dios se aparece a Isaac', 'Gen 26:23-25'), ev('Jacó desce ao Egito', 'Jacob desciende a Egipto', 'Gen 46:1-5'), ev('Elias foge para Berseba', 'Elías huye a Beerseba', '1Kgs 19:3')],
      disc=('A cidade de Berseba é o tel de Tel Sheva. Os poços de Abraão e Isaque citados no Gênesis podem ficar ali ou em Bir es-Seba, na cidade moderna, a poucos quilômetros.',
            'La ciudad de Beerseba es el tel de Tel Sheva. Los pozos de Abraham e Isaac citados en Génesis pueden estar allí o en Bir es-Seba, en la ciudad moderna, a pocos kilómetros.'),
      cert='p')
lugar('gerar', 'Gerar', 'Gerar', 'Gerar', hoje=('Tel Haror, Israel (proposta)', 'Tel Haror, Israel (propuesta)'),
      ctx=('Cidade no sudoeste de Canaã, entre Gaza e Berseba.', 'Ciudad en el suroeste de Canaán, entre Gaza y Beerseba.'),
      imp=('Abraão e depois Isaque viveram ali como estrangeiros, sob o rei Abimeleque.', 'Abraham y después Isaac vivieron allí como extranjeros, bajo el rey Abimelec.'),
      pes=['Abraham', 'Sarah', 'Isaac', 'Rebekah', 'Abimelech'],
      evs=[ev('Abraão em Gerar', 'Abraham en Gerar', 'Gen 20:1-18'), ev('Isaque em Gerar', 'Isaac en Gerar', 'Gen 26:1-22')])
lugar('moria', 'Mount Moriah', 'Monte Moriá', 'Monte Moriah', tipo='monte', hoje=('Monte do Templo, Jerusalém (segundo 2 Crônicas 3:1)', 'Monte del Templo, Jerusalén (según 2 Crónicas 3:1)'),
      ctx=('Gênesis fala da "terra de Moriá"; 2 Crônicas chama de monte Moriá o lugar onde Salomão construiu o templo.', 'Génesis habla de la "tierra de Moriah"; 2 Crónicas llama monte Moriah al lugar donde Salomón construyó el templo.'),
      imp=('Lugar onde Abraão foi provado com Isaque e Deus proveu o cordeiro.', 'Lugar donde Abraham fue probado con Isaac y Dios proveyó el cordero.'),
      pes=['Abraham', 'Isaac', 'Solomon', 'David'],
      evs=[ev('O sacrifício de Isaque', 'El sacrificio de Isaac', 'Gen 22:1-19'), ev('Salomão constrói o templo', 'Salomón construye el templo', '2Chr 3:1')],
      disc=('O texto não diz em qual monte da "terra de Moriá" aconteceu Gênesis 22. A ligação com o monte do templo vem de 2 Crônicas 3:1 e da tradição judaica e cristã.',
            'El texto no dice en qué monte de la "tierra de Moriah" ocurrió Génesis 22. La relación con el monte del templo viene de 2 Crónicas 3:1 y de la tradición judía y cristiana.'),
      cert='d')

# ===== Exílio e Império Persa =====
lugar('babilonia', 'Babylon 1', 'Babilônia', 'Babilonia', hoje=('Ruínas de Babil, perto de Hilla, Iraque', 'Ruinas de Babil, cerca de Hilla, Irak'),
      ctx=('Capital do império neobabilônico às margens do Eufrates. Caiu diante de Ciro, o persa, em 539 a.C.', 'Capital del imperio neobabilónico a orillas del Éufrates. Cayó ante Ciro el persa en el 539 a.C.'),
      imp=('Para lá Nabucodonosor levou o povo de Judá ao exílio. Ali Daniel serviu ao rei e os exilados choraram junto aos rios.', 'Allí Nabucodonosor llevó al pueblo de Judá al exilio. Allí Daniel sirvió al rey y los exiliados lloraron junto a los ríos.'),
      pes=['Nebuchadnezzar', 'Daniel', 'Jehoiachin', 'Belshazzar', 'Cyrus', 'Ezekiel'],
      evs=[ev('Queda de Jerusalém e exílio', 'Caída de Jerusalén y exilio', '2Kgs 25:1-21'), ev('Junto aos rios da Babilônia', 'Junto a los ríos de Babilonia', 'Ps 137:1-6'), ev('A escrita na parede', 'La escritura en la pared', 'Dan 5:1-31'), ev('Decreto de Ciro e volta dos exilados', 'Decreto de Ciro y regreso de los exiliados', 'Ezra 1:1-11')])
lugar('susa', 'Susa', 'Susã', 'Susa', hoje=('Shush, sudoeste do Irã', 'Shush, suroeste de Irán'),
      ctx=('Antiga capital de Elão e uma das residências dos reis persas.', 'Antigua capital de Elam y una de las residencias de los reyes persas.'),
      imp=('Cenário do livro de Ester. Ali Neemias servia como copeiro do rei Artaxerxes.', 'Escenario del libro de Ester. Allí Nehemías servía como copero del rey Artajerjes.'),
      pes=['Esther', 'Mordecai', 'Ahasuerus', 'Nehemiah', 'Artaxerxes', 'Daniel'],
      evs=[ev('Neemias ora em Susã', 'Nehemías ora en Susa', 'Neh 1:1-11'), ev('Ester se torna rainha', 'Ester llega a ser reina', 'Esth 2:1-18'), ev('A visão de Daniel', 'La visión de Daniel', 'Dan 8:1-2')])
lugar('ecbatana', 'Ecbatana', 'Ecbátana', 'Ecbatana', hoje=('Hamadã, oeste do Irã', 'Hamadán, oeste de Irán'),
      ctx=('Capital da Média e residência de verão dos reis persas.', 'Capital de Media y residencia de verano de los reyes persas.'),
      imp=('Ali foi achado o decreto de Ciro que autorizava a reconstrução do templo.', 'Allí se halló el decreto de Ciro que autorizaba la reconstrucción del templo.'),
      pes=['Darius', 'Cyrus'], evs=[ev('O decreto é encontrado', 'Se encuentra el decreto', 'Ezra 6:1-12')])
lugar('ninive', 'Nineveh', 'Nínive', 'Nínive', hoje=('Mossul, norte do Iraque', 'Mosul, norte de Irak'),
      ctx=('Capital do império assírio, destruída em 612 a.C., antes do domínio persa.', 'Capital del imperio asirio, destruida en el 612 a.C., antes del dominio persa.'),
      imp=('Jonas pregou ali e a cidade se arrependeu. Naum anunciou sua queda.', 'Jonás predicó allí y la ciudad se arrepintió. Nahúm anunció su caída.'),
      pes=['Jonah', 'Sennacherib'], evs=[ev('Jonas prega em Nínive', 'Jonás predica en Nínive', 'Jonah 3:1-10'), ev('Senaqueribe volta a Nínive', 'Senaquerib vuelve a Nínive', '2Kgs 19:36'), ev('Profecia de Naum', 'Profecía de Nahúm', 'Nah 1:1')])

# ===== Ministério de Jesus =====
lugar('efraim', 'Ephraim 2', 'Efraim', 'Efraín', hoje=('Taybeh, Cisjordânia (identificação provável)', 'Taybeh, Cisjordania (identificación probable)'),
      ctx=('Aldeia perto do deserto, ao norte de Jerusalém.', 'Aldea cerca del desierto, al norte de Jerusalén.'),
      imp=('Jesus retirou-se para lá com os discípulos depois de ressuscitar Lázaro.', 'Jesús se retiró allí con los discípulos después de resucitar a Lázaro.'),
      pes=['Jesus'], evs=[ev('Jesus se retira para Efraim', 'Jesús se retira a Efraín', 'John 11:54')])
lugar('tabor', 'Mount Tabor', 'Monte Tabor', 'Monte Tabor', tipo='monte', hoje=('Monte Tabor, Israel', 'Monte Tabor, Israel'),
      ctx=('Monte isolado de cerca de 575 m na planície de Jezreel.', 'Monte aislado de unos 575 m en la llanura de Jezreel.'),
      imp=('Ali Débora e Baraque reuniram o exército contra Sísera. Uma tradição antiga situa ali a transfiguração, que os Evangelhos não nomeiam.', 'Allí Débora y Barac reunieron el ejército contra Sísara. Una tradición antigua sitúa allí la transfiguración, que los Evangelios no nombran.'),
      pes=['Deborah', 'Barak'], evs=[ev('Débora e Baraque', 'Débora y Barac', 'Judg 4:6-16')])
lugar('carmelo', 'Mount Carmel', 'Monte Carmelo', 'Monte Carmelo', tipo='monte', hoje=('Monte Carmelo, Haifa, Israel', 'Monte Carmelo, Haifa, Israel'),
      ctx=('Cadeia de montes que desce até o Mediterrâneo.', 'Cadena de montes que desciende hasta el Mediterráneo.'),
      imp=('Elias desafiou ali os profetas de Baal.', 'Elías desafió allí a los profetas de Baal.'),
      pes=['Elijah', 'Ahab', 'Elisha'], evs=[ev('Elias no Carmelo', 'Elías en el Carmelo', '1Kgs 18:19-40')])

# Regiões (rótulos). Posição: AWMC (linework de nomes) quando há, senão ponto representativo do OpenBible.
R = {
    'neguebe': ('Neguebe', 'Néguev', 'ob', 'Negeb'),
    'caldeia': ('Caldeia', 'Caldea', 'ob', 'Chaldea'),
    'ara': ('Arã', 'Aram', 'ob', 'Aram'),
    'babilonia_r': ('Babilônia', 'Babilonia', 'ob', 'Babylonia'),
    'assiria': ('Assíria', 'Asiria', 'ob', 'Assyria'),
    'media_r': ('Média', 'Media', 'ob', 'Media'),
    'persia_r': ('Pérsia', 'Persia', 'ob', 'Persia'),
    'elao': ('Elão', 'Elam', 'ob', 'Elam'),
    # slug: (pt, es, fonte, chave)  fonte 'awmc' -> TITLE no regional_names_linework; 'ob' -> friendly_id
    'galileia': ('Galileia', 'Galilea', 'awmc', 'Galilaea'),
    'samaria': ('Samaria', 'Samaria', 'awmc', 'Samaria'),
    'judeia': ('Judeia', 'Judea', 'ob', 'Judea 1'),
    'idumeia': ('Idumeia', 'Idumea', 'ob', 'Idumea'),
    'pereia': ('Pereia', 'Perea', 'awmc', 'Peraea'),
    'decapolis': ('Decápolis', 'Decápolis', 'ob', 'Decapolis'),
    'gaulanitide': ('Gaulanítide', 'Gaulanítide', 'awmc', 'Gaulanitis'),
    'traconitide': ('Traconítide', 'Traconite', 'awmc', 'Trachon(itis)'),
    'abilene': ('Abilene', 'Abilinia', 'awmc', 'Abilene'),
    'fenicia': ('Fenícia', 'Fenicia', 'awmc', 'Phoenice'),
    'siria': ('Síria', 'Siria', 'ob', 'Syria 1'),
    'cilicia': ('Cilícia', 'Cilicia', 'awmc', 'Cilicia'),
    'panfilia': ('Panfília', 'Panfilia', 'ob', 'Pamphylia'),
    'pisidia': ('Pisídia', 'Pisidia', 'awmc', 'Pisidia'),
    'licaonia': ('Licaônia', 'Licaonia', 'awmc', 'Lycaonia'),
    'galacia': ('Galácia', 'Galacia', 'awmc', 'Galatia'),
    'frigia': ('Frígia', 'Frigia', 'ob', 'Phrygia'),
    'misia': ('Mísia', 'Misia', 'ob', 'Mysia'),
    'bitinia': ('Bitínia', 'Bitinia', 'awmc', 'Bithynia'),
    'asia': ('Ásia', 'Asia', 'ob', 'Asia'),
    'macedonia': ('Macedônia', 'Macedonia', 'awmc', 'Macedonia'),
    'acaia': ('Acaia', 'Acaya', 'ob', 'Achaia'),
    'tracia': ('Trácia', 'Tracia', 'awmc', 'Thracia'),
    'capadocia': ('Capadócia', 'Capadocia', 'awmc', 'Cappadocia'),
    'ponto': ('Ponto', 'Ponto', 'awmc', 'Pontus'),
    'licia': ('Lícia', 'Licia', 'awmc', 'Lycia'),
    'italia': ('Itália', 'Italia', 'ob', 'Italy'),
    'egito_r': ('Egito', 'Egipto', 'ob', 'Egypt'),
    'arabia': ('Arábia', 'Arabia', 'awmc', 'Arabia Petraia'),
    'cirenaica': ('Cirenaica', 'Cirenaica', 'awmc', 'Cyrenaica'),
    'mesopotamia': ('Mesopotâmia', 'Mesopotamia', 'awmc', 'Mesopotamia'),
    'sinai_r': ('Península do Sinai', 'Península del Sinaí', 'awmc', 'Sinai'),
    'gosen_r': ('Gósen', 'Gosén', 'ob', 'Goshen 1'),
    'midia_r': ('Midiã', 'Madián', 'ob', 'Midian'),
    'moabe': ('Moabe', 'Moab', 'ob', 'Moab 1'),
    'edom': ('Edom', 'Edom', 'ob', 'Edom'),
    'cana_r': ('Canaã', 'Canaán', 'ob', 'Canaan'),
}

# Mapas. bbox = [oeste, sul, leste, norte]. lugares: (slug, importância 1-3).
# rotas: arquivos do UBS/Ritmeyer + paradas (lugar, referência) na ordem do texto bíblico.
MAPAS = [
    dict(id='palestina-jesus', cat='nt', free=True, cats=['nt', 'jesus', 'israel'],
         t=('Terra de Israel no tempo de Jesus', 'Tierra de Israel en tiempos de Jesús'),
         sub=('Regiões, cidades e lagos dos Evangelhos', 'Regiones, ciudades y lagos de los Evangelios'),
         bbox=[34.2, 30.9, 36.6, 33.6], zmin=7, zmax=12,
         lugares=[('jerusalem', 1), ('belem', 1), ('nazare', 1), ('cafarnaum', 1), ('mar_galileia', 1), ('jordao', 1), ('mar_morto', 1),
                  ('cana', 2), ('betsaida', 2), ('corazim', 3), ('magdala', 2), ('naim', 3), ('jerico_nt', 2), ('betania', 2), ('emaus', 3),
                  ('sicar', 2), ('cesareia_filipe', 2), ('cesareia', 1), ('tiberiades', 2), ('gadara', 3), ('gerasa', 3), ('tiro', 2), ('sidom', 2),
                  ('betania_jordao', 3), ('hermom', 2)],
         regioes=['galileia', 'samaria', 'judeia', 'idumeia', 'pereia', 'decapolis', 'gaulanitide', 'traconitide', 'abilene', 'fenicia'],
         poligonos=[('awmc:herod', ('Reino de Herodes, o Grande (até 4 a.C.)', 'Reino de Herodes el Grande (hasta 4 a.C.)'))],
         estradas=True,
         nota=('As regiões são rótulos de posição (AWMC/Barrington Atlas e OpenBible), não fronteiras exatas. O contorno do reino de Herodes, o Grande, é anterior ao ministério de Jesus: depois de 4 a.C. o reino foi dividido entre seus filhos.',
               'Las regiones son rótulos de posición (AWMC/Barrington Atlas y OpenBible), no fronteras exactas. El contorno del reino de Herodes el Grande es anterior al ministerio de Jesús: después de 4 a.C. el reino fue dividido entre sus hijos.'),
         caps=['Matt 2-28', 'Mark 1-16', 'Luke 1-24', 'John 1-21', 'Acts 1-12']),
    dict(id='jerusalem-jesus', cat='jerusalem', free=True, cats=['jerusalem', 'nt', 'jesus'],
         t=('Jerusalém no tempo de Jesus', 'Jerusalén en tiempos de Jesús'),
         sub=('Templo, tanques, vales e lugares da Paixão', 'Templo, estanques, valles y lugares de la Pasión'),
         bbox=[35.218, 31.762, 35.262, 31.790], zmin=13, zmax=17,
         lugares=[('monte_templo', 1), ('siloe', 1), ('betesda', 1), ('getsemani', 1), ('oliveiras', 1), ('golgota', 1), ('cedrom', 2), ('hinom', 2),
                  ('palacio_herodes', 2), ('acedama', 3), ('betfage', 3), ('betania', 3)],
         nota=('O relevo é real (dados de satélite), mas as muralhas do século I não foram desenhadas: o traçado do "segundo muro" e de partes do "terceiro muro" é discutido pelos arqueólogos.',
               'El relieve es real (datos satelitales), pero las murallas del siglo I no fueron dibujadas: el trazado del "segundo muro" y de partes del "tercer muro" es discutido por los arqueólogos.'),
         caps=['Matt 21-28', 'Mark 11-16', 'Luke 19-24', 'John 2', 'John 5', 'John 7-12', 'John 18-20', 'Acts 1-7']),
    dict(id='paulo-2', cat='paulo', free=True, cats=['paulo', 'nt'],
         t=('Segunda viagem missionária de Paulo', 'Segundo viaje misionero de Pablo'),
         sub=('Atos 15:36 a 18:22: o evangelho chega à Europa', 'Hechos 15:36 a 18:22: el evangelio llega a Europa'),
         bbox=[21.5, 31.5, 37.0, 42.0], zmin=5, zmax=10,
         lugares=[('antioquia', 1), ('tarso', 2), ('derbe', 2), ('listra', 1), ('iconio', 2), ('troade', 1), ('samotracia', 2), ('neapolis', 2), ('filipos', 1),
                  ('anfipolis', 3), ('apolonia', 3), ('tessalonica', 1), ('bereia', 2), ('atenas', 1), ('corinto', 1), ('cencreia', 3), ('efeso', 1),
                  ('cesareia', 2), ('jerusalem', 2)],
         regioes=['siria', 'cilicia', 'licaonia', 'galacia', 'frigia', 'misia', 'bitinia', 'asia', 'macedonia', 'acaia'],
         rotas=[dict(arq='203. Second Missionary Journey.geojson', t=('Rota da 2ª viagem', 'Ruta del 2.º viaje'), paradas=[
             ('antioquia', 'Acts 15:35-40'), ('derbe', 'Acts 16:1'), ('listra', 'Acts 16:1-3'), ('troade', 'Acts 16:8-10'), ('samotracia', 'Acts 16:11'),
             ('neapolis', 'Acts 16:11'), ('filipos', 'Acts 16:12-40'), ('anfipolis', 'Acts 17:1'), ('apolonia', 'Acts 17:1'), ('tessalonica', 'Acts 17:1-9'),
             ('bereia', 'Acts 17:10-14'), ('atenas', 'Acts 17:15-34'), ('corinto', 'Acts 18:1-17'), ('cencreia', 'Acts 18:18'), ('efeso', 'Acts 18:19-21'),
             ('cesareia', 'Acts 18:22'), ('antioquia', 'Acts 18:22')])],
         estradas=True,
         nota=('A ordem das cidades segue o texto de Atos. O traçado entre elas é uma reconstrução do arqueólogo Leen Ritmeyer (UBS): Atos não descreve as estradas exatas. Atos 16:6-7 diz apenas que passaram pela Frígia e Galácia e foram impedidos de pregar na Ásia e na Bitínia.',
               'El orden de las ciudades sigue el texto de Hechos. El trazado entre ellas es una reconstrucción del arqueólogo Leen Ritmeyer (UBS): Hechos no describe los caminos exactos. Hechos 16:6-7 dice solo que pasaron por Frigia y Galacia y les fue impedido predicar en Asia y en Bitinia.'),
         caps=['Acts 15-18', 'Phil 1-4', '1Thess 1-5', '2Thess 1-3', '1Cor 1-16']),
    dict(id='exodo', cat='exodo', free=True, cats=['exodo', 'at'],
         t=('O Êxodo: do Egito a Canaã', 'El Éxodo: de Egipto a Canaán'),
         sub=('Uma reconstrução da rota, com os lugares propostos', 'Una reconstrucción de la ruta, con los lugares propuestos'),
         bbox=[30.5, 27.3, 36.5, 32.2], zmin=6, zmax=10,
         lugares=[('ramesses', 1), ('sucote', 2), ('eta', 3), ('pi_hairote', 2), ('mar_vermelho', 1), ('mara', 2), ('elim', 2), ('refidim', 2),
                  ('sinai', 1), ('cades', 1), ('eziom', 2), ('nebo', 1), ('jerico', 1), ('mar_morto', 2), ('jordao', 3)],
         regioes=['gosen_r', 'sinai_r', 'midia_r', 'moabe', 'edom', 'cana_r', 'egito_r'],
         rotas=[dict(arq='042. Exodus Route1.geojson', t=('Do Egito ao Sinai (reconstrução)', 'De Egipto al Sinaí (reconstrucción)'), hip=True, de='ramesses', paradas=[]),
                dict(arq='043. Exodus Route2.geojson', t=('Do Sinai a Cades (reconstrução)', 'Del Sinaí a Cades (reconstrucción)'), hip=True, de='sinai', paradas=[]),
                dict(arq='046. 38 years wandering.geojson', t=('Anos no deserto (reconstrução)', 'Años en el desierto (reconstrucción)'), hip=True, de='cades', paradas=[]),
                dict(arq='047. Transjordan.geojson', t=('Pela Transjordânia (reconstrução)', 'Por Transjordania (reconstrucción)'), hip=True, de='cades', paradas=[])],
         paradas=[('ramesses', 'Ex 12:37'), ('sucote', 'Ex 12:37'), ('eta', 'Ex 13:20'), ('pi_hairote', 'Ex 14:2'), ('mar_vermelho', 'Ex 14:21-31'),
                  ('mara', 'Ex 15:22-26'), ('elim', 'Ex 15:27'), ('refidim', 'Ex 17:1-16'), ('sinai', 'Ex 19:1-2'), ('cades', 'Num 13:26'),
                  ('eziom', 'Num 33:35'), ('nebo', 'Deut 34:1-5'), ('jerico', 'Josh 6:1-27')],
         nota=('Nenhuma rota do Êxodo é comprovada. A linha mostra uma reconstrução de Leen Ritmeyer (UBS) que segue a localização tradicional do monte Sinai, no sul da península (Jebel Musa). Outros estudiosos situam o Sinai no norte da península ou na Arábia. A maioria dos lugares do deserto são propostas. Litoral, lagos e rios são os de hoje: o istmo de Suez e o delta do Nilo eram diferentes na Antiguidade.',
               'Ninguna ruta del Éxodo está comprobada. La línea muestra una reconstrucción de Leen Ritmeyer (UBS) que sigue la ubicación tradicional del monte Sinaí, en el sur de la península (Jebel Musa). Otros estudiosos sitúan el Sinaí en el norte de la península o en Arabia. La mayoría de los lugares del desierto son propuestas. Costa, lagos y ríos son los de hoy: el istmo de Suez y el delta del Nilo eran diferentes en la Antigüedad.'),
         caps=['Ex 1-40', 'Num 10-36', 'Deut 1-34', 'Josh 1-6']),
    dict(id='imperio-romano', cat='roma', free=True, cats=['roma', 'nt'],
         t=('O Império Romano e o mundo do Novo Testamento', 'El Imperio romano y el mundo del Nuevo Testamento'),
         sub=('Extensão, regiões e estradas romanas', 'Extensión, regiones y caminos romanos'),
         bbox=[-8.0, 24.0, 47.0, 50.0], zmin=3, zmax=8,
         lugares=[('roma', 1), ('jerusalem', 1), ('antioquia', 1), ('alexandria', 1), ('efeso', 1), ('corinto', 1), ('atenas', 1), ('tessalonica', 2),
                  ('filipos', 2), ('tarso', 2), ('damasco', 2), ('cesareia', 2), ('cirene', 2), ('creta', 2), ('chipre', 2), ('malta', 3), ('patmos', 3)],
         regioes=['italia', 'macedonia', 'acaia', 'asia', 'galacia', 'capadocia', 'ponto', 'bitinia', 'cilicia', 'siria', 'egito_r', 'cirenaica', 'arabia', 'tracia', 'licia', 'mesopotamia'],
         poligonos=[('awmc:rome117', ('Império Romano por volta de 117 d.C. (máxima extensão)', 'Imperio romano hacia el 117 d.C. (máxima extensión)')),
                    ('awmc:rome60', ('Território romano em 60 a.C.', 'Territorio romano en el 60 a.C.'))],
         linhas=[('awmc:provincias200', ('Limites de províncias por volta de 200 d.C.', 'Límites de provincias hacia el 200 d.C.'))],
         estradas=True,
         nota=('Os contornos vêm do Ancient World Mapping Center (Barrington Atlas). Não há um contorno publicado para o ano exato de Jesus ou de Paulo: o mapa mostra 60 a.C. e 117 d.C., e as províncias por volta de 200 d.C. Os nomes de regiões indicam posição, não fronteiras.',
               'Los contornos vienen del Ancient World Mapping Center (Barrington Atlas). No hay un contorno publicado para el año exacto de Jesús o de Pablo: el mapa muestra el 60 a.C. y el 117 d.C., y las provincias hacia el 200 d.C. Los nombres de regiones indican posición, no fronteras.'),
         caps=['Acts 1-28', 'Rom 1', 'Rom 15-16', 'Luke 2']),
    dict(id='sete-igrejas', cat='apocalipse', free=True, cats=['apocalipse', 'nt'],
         t=('As sete igrejas do Apocalipse', 'Las siete iglesias del Apocalipsis'),
         sub=('Apocalipse 1 a 3: Patmos e a província da Ásia', 'Apocalipsis 1 a 3: Patmos y la provincia de Asia'),
         bbox=[25.6, 36.5, 30.0, 39.5], zmin=7, zmax=11,
         lugares=[('patmos', 1), ('efeso', 1), ('esmirna', 1), ('pergamo', 1), ('tiatira', 1), ('sardes', 1), ('filadelfia', 1), ('laodiceia', 1),
                  ('colossos', 2), ('hierapolis', 2), ('mileto', 2)],
         regioes=['asia', 'misia', 'frigia', 'licia'],
         ordem=[('efeso', 'Rev 2:1-7'), ('esmirna', 'Rev 2:8-11'), ('pergamo', 'Rev 2:12-17'), ('tiatira', 'Rev 2:18-29'), ('sardes', 'Rev 3:1-6'),
                ('filadelfia', 'Rev 3:7-13'), ('laodiceia', 'Rev 3:14-22')],
         nota=('Os números indicam a ordem das cartas em Apocalipse 2 e 3, não uma rota descrita no texto. O litoral é o de hoje: no século I o mar chegava a Éfeso e a Mileto.',
               'Los números indican el orden de las cartas en Apocalipsis 2 y 3, no una ruta descrita en el texto. La costa es la de hoy: en el siglo I el mar llegaba a Éfeso y a Mileto.'),
         caps=['Rev 1-3', 'Col 1-4', 'Eph 1-6']),
    # ===== Premium =====
    dict(id='paulo-1', cat='paulo', free=False, cats=['paulo', 'nt'],
         t=('Primeira viagem missionária de Paulo', 'Primer viaje misionero de Pablo'),
         sub=('Atos 13 e 14: Chipre e a Galácia do sul', 'Hechos 13 y 14: Chipre y el sur de Galacia'),
         bbox=[29.5, 33.8, 37.0, 38.8], zmin=6, zmax=10,
         lugares=[('antioquia', 1), ('seleucia', 2), ('chipre', 2), ('salamina', 1), ('pafos', 1), ('perge', 1), ('antioquia_pisidia', 1), ('iconio', 1),
                  ('listra', 1), ('derbe', 1), ('atalia', 2), ('tarso', 3)],
         regioes=['siria', 'cilicia', 'panfilia', 'pisidia', 'licaonia', 'galacia'],
         rotas=[dict(arq='202. First Missionary Journey.geojson', t=('Rota da 1ª viagem', 'Ruta del 1.er viaje'), paradas=[
             ('antioquia', 'Acts 13:1-3'), ('seleucia', 'Acts 13:4'), ('salamina', 'Acts 13:5'), ('pafos', 'Acts 13:6-12'), ('perge', 'Acts 13:13'),
             ('antioquia_pisidia', 'Acts 13:14-52'), ('iconio', 'Acts 14:1-6'), ('listra', 'Acts 14:8-20'), ('derbe', 'Acts 14:20-21'),
             ('listra', 'Acts 14:21'), ('iconio', 'Acts 14:21'), ('antioquia_pisidia', 'Acts 14:21-23'), ('perge', 'Acts 14:24-25'),
             ('atalia', 'Acts 14:25'), ('antioquia', 'Acts 14:26-28')])],
         estradas=True,
         nota=('A ordem das cidades segue Atos 13 e 14. O traçado é uma reconstrução de Leen Ritmeyer (UBS).', 'El orden de las ciudades sigue Hechos 13 y 14. El trazado es una reconstrucción de Leen Ritmeyer (UBS).'),
         caps=['Acts 13-14', 'Gal 1-6']),
    dict(id='paulo-roma', cat='paulo', free=False, cats=['paulo', 'roma', 'nt'],
         t=('A viagem de Paulo a Roma', 'El viaje de Pablo a Roma'),
         sub=('Atos 27 e 28: tempestade, naufrágio e chegada a Roma', 'Hechos 27 y 28: tempestad, naufragio y llegada a Roma'),
         bbox=[11.5, 31.5, 36.0, 42.5], zmin=5, zmax=9,
         lugares=[('cesareia', 1), ('sidom', 2), ('mirra', 1), ('cnido', 2), ('creta', 2), ('bons_portos', 1), ('malta', 1), ('siracusa', 1), ('regio', 2),
                  ('puteoli', 1), ('foro_apio', 3), ('tres_vendas', 3), ('roma', 1), ('chipre', 3)],
         regioes=['italia', 'macedonia', 'acaia', 'asia', 'licia', 'cilicia', 'siria'],
         rotas=[dict(arq="205. Paul's Voyage to Rome.geojson", t=('Rota da viagem a Roma', 'Ruta del viaje a Roma'), paradas=[
             ('cesareia', 'Acts 27:1-2'), ('sidom', 'Acts 27:3'), ('mirra', 'Acts 27:4-6'), ('cnido', 'Acts 27:7'), ('bons_portos', 'Acts 27:8-13'),
             ('malta', 'Acts 27:14-28:10'), ('siracusa', 'Acts 28:11-12'), ('regio', 'Acts 28:13'), ('puteoli', 'Acts 28:13-14'),
             ('foro_apio', 'Acts 28:15'), ('tres_vendas', 'Acts 28:15'), ('roma', 'Acts 28:16-31')])],
         nota=('A ordem dos portos segue Atos 27 e 28. O trajeto no mar, sobretudo durante os 14 dias de tempestade, é uma reconstrução (Leen Ritmeyer, UBS).',
               'El orden de los puertos sigue Hechos 27 y 28. El trayecto en el mar, sobre todo durante los 14 días de tempestad, es una reconstrucción (Leen Ritmeyer, UBS).'),
         caps=['Acts 27-28', 'Rom 1']),
    dict(id='abraao', cat='at', free=False, cats=['at', 'israel'],
         t=('A jornada de Abraão', 'El viaje de Abraham'),
         sub=('Gênesis 11 a 22: de Ur a Canaã e ao Egito', 'Génesis 11 a 22: de Ur a Canaán y a Egipto'),
         bbox=[30.5, 29.0, 47.5, 38.0], zmin=4, zmax=8,
         lugares=[('ur', 1), ('hara', 1), ('damasco', 2), ('siquem', 1), ('betel', 1), ('ai', 2), ('egito', 2), ('hebrom', 1), ('gerar', 2),
                  ('berseba', 1), ('moria', 1), ('mar_morto', 3), ('jordao', 3)],
         regioes=['caldeia', 'mesopotamia', 'ara', 'cana_r', 'neguebe', 'egito_r'],
         rotas=[dict(arq="001. Abram's Journey to Haran.geojson", t=('Viagens de Abraão (reconstrução)', 'Viajes de Abraham (reconstrucción)'), paradas=[
                    ('ur', 'Gen 11:31'), ('hara', 'Gen 11:31-12:4'), ('siquem', 'Gen 12:6-7'), ('betel', 'Gen 12:8'),
                    ('egito', 'Gen 12:10-20'), ('betel', 'Gen 13:3-4'), ('hebrom', 'Gen 13:18'), ('gerar', 'Gen 20:1'), ('berseba', 'Gen 21:31-33'),
                    ('moria', 'Gen 22:2-14'), ('berseba', 'Gen 22:19'), ('hebrom', 'Gen 23:2-19')]),
                dict(arq="002. Abram's Journey to Damascus.geojson", t=('', ''), de='hara', paradas=[]),
                dict(arq="003. Abram's Journey to Shechem.geojson", t=('', ''), de='damasco', paradas=[]),
                dict(arq="005. Abram's Journey to Egypt.geojson", t=('', ''), de='berseba', paradas=[]),
                dict(arq='018. GEN 20 Hebron to Gerar.geojson', t=('', ''), de='hebrom', paradas=[]),
                dict(arq='019. GEN 22 Gerar to Moriah.geojson', t=('', ''), de='gerar', paradas=[]),
                dict(arq='021. GEN 22 Moriah to Beersheba.geojson', t=('', ''), de='moria', paradas=[])],
         nota=('A ordem dos lugares segue Gênesis. O texto não descreve os caminhos: os traçados são reconstruções de Leen Ritmeyer (UBS), e a passagem por Damasco é uma suposição comum (Gênesis 15:2 cita Eliézer de Damasco). A localização de Ur e a de Moriá são discutidas.',
               'El orden de los lugares sigue Génesis. El texto no describe los caminos: los trazados son reconstrucciones de Leen Ritmeyer (UBS), y el paso por Damasco es una suposición común (Génesis 15:2 menciona a Eliezer de Damasco). La ubicación de Ur y la de Moriah son discutidas.'),
         caps=['Gen 11-25', 'Josh 24', 'Acts 7', 'Heb 11']),
    dict(id='jesus-ministerio', cat='jesus', free=False, cats=['jesus', 'nt', 'israel'],
         t=('As viagens de Jesus', 'Los viajes de Jesús'),
         sub=('Do batismo a Betânia: Galileia, Samaria e Judeia', 'Del bautismo a Betania: Galilea, Samaria y Judea'),
         bbox=[34.6, 31.4, 36.0, 33.4], zmin=8, zmax=12,
         lugares=[('nazare', 1), ('cana', 1), ('cafarnaum', 1), ('mar_galileia', 1), ('jordao', 2), ('betania_jordao', 2), ('sicar', 1), ('jerusalem', 1),
                  ('betania', 1), ('efraim', 2), ('jerico_nt', 1), ('naim', 2), ('emaus', 2), ('belem', 2), ('tabor', 3), ('carmelo', 3), ('hermom', 3),
                  ('mar_morto', 3), ('cesareia_filipe', 2), ('betsaida', 3), ('magdala', 3)],
         regioes=['galileia', 'samaria', 'judeia', 'pereia', 'decapolis'],
         rotas=[dict(arq='161. First miracle in Cana.geojson', t=('Viagens de Jesus (reconstrução)', 'Viajes de Jesús (reconstrucción)'), paradas=[
                    ('betania_jordao', 'John 1:28-34'), ('cana', 'John 2:1-11'), ('cafarnaum', 'John 2:12'), ('jerusalem', 'John 2:13-25'), ('sicar', 'John 4:4-42'),
                    ('cana', 'John 4:46-54'), ('nazare', 'Luke 4:16-30'), ('cafarnaum', 'Luke 4:31-37'), ('naim', 'Luke 7:11-17'), ('cesareia_filipe', 'Matt 16:13-20'),
                    ('betania', 'John 11:1-44'), ('efraim', 'John 11:54'), ('jerico_nt', 'Luke 19:1-10'), ('jerusalem', 'Luke 19:28-44'), ('emaus', 'Luke 24:13-35'),
                    ('betania', 'Luke 24:50-51')]),
                dict(arq='162. Jesus to Samaria.geojson', t=('', ''), de='jerusalem', paradas=[]),
                dict(arq='165. Nazareth to Capernaum.geojson', t=('', ''), de='nazare', paradas=[]),
                dict(arq='169. Capernaum to Jerusalem.geojson', t=('', ''), de='cafarnaum', paradas=[]),
                dict(arq='177. Raising Lazarus.geojson', t=('', ''), de='betania_jordao', paradas=[]),
                dict(arq='178. Ephraim.geojson', t=('', ''), de='betania', paradas=[]),
                dict(arq='179. Last Journey to Jerusalem.geojson', t=('', ''), de='efraim', paradas=[]),
                dict(arq='192. Road to Emmaus.geojson', t=('', ''), de='jerusalem', paradas=[])],
         nota=('Os Evangelhos não dão um itinerário completo, e a ordem dos acontecimentos varia entre eles. A sequência numerada combina João e os Sinóticos como uma harmonia possível. Os traçados são reconstruções de Leen Ritmeyer (UBS). Emaús e Betânia além do Jordão têm localização incerta.',
               'Los Evangelios no dan un itinerario completo, y el orden de los acontecimientos varía entre ellos. La secuencia numerada combina Juan y los Sinópticos como una armonía posible. Los trazados son reconstrucciones de Leen Ritmeyer (UBS). Emaús y Betania al otro lado del Jordán tienen ubicación incierta.'),
         caps=['Matt 4-28', 'Mark 1-16', 'Luke 4-24', 'John 1-21']),
    dict(id='imperio-persa', cat='at', free=False, cats=['at', 'roma'],
         t=('Exílio e Império Persa', 'Exilio e Imperio persa'),
         sub=('De Jerusalém à Babilônia, e o retorno sob os persas', 'De Jerusalén a Babilonia, y el regreso bajo los persas'),
         bbox=[24.0, 23.0, 60.0, 42.0], zmin=3, zmax=6,
         lugares=[('jerusalem', 1), ('babilonia', 1), ('susa', 1), ('ecbatana', 2), ('ninive', 2), ('hara', 3), ('damasco', 3), ('egito', 3)],
         regioes=['babilonia_r', 'assiria', 'media_r', 'persia_r', 'elao', 'egito_r', 'arabia'],
         rotas=[dict(arq='151. Babylonian Exile.geojson', t=('Caminho do exílio pelo Crescente Fértil (reconstrução UBS)', 'Camino del exilio por la Media Luna Fértil (reconstrucción UBS)'), de='jerusalem', paradas=[])],
         poligonos=[('awmc:persia', ('Império Persa em sua maior extensão (cerca de 500 a.C.)', 'Imperio persa en su máxima extensión (hacia el 500 a.C.)'))],
         nota=('O contorno do Império Persa vem do Ancient World Mapping Center e mostra a extensão máxima, não um ano exato. A linha é a reconstrução da UBS (Leen Ritmeyer) para o caminho do exílio pelas estradas do Crescente Fértil; ela começa na região montanhosa de Samaria e termina perto da Babilônia, e o texto bíblico não descreve o trajeto. Susã e Ecbátana aparecem como lugares do período persa, não como paradas de uma viagem.',
               'El contorno del Imperio persa viene del Ancient World Mapping Center y muestra la extensión máxima, no un año exacto. La línea es la reconstrucción de la UBS (Leen Ritmeyer) del camino del exilio por los caminos de la Media Luna Fértil; comienza en la región montañosa de Samaria y termina cerca de Babilonia, y el texto bíblico no describe el trayecto. Susa y Ecbatana aparecen como lugares del período persa, no como paradas de un viaje.'),
         caps=['2Kgs 24-25', '2Chr 36', 'Jer 39-52', 'Ezra 1-10', 'Neh 1-13', 'Esth 1-10', 'Dan 1-12', 'Ps 137', 'Ezek 1']),
]

CATEGORIAS = [
    ('at', 'Antigo Testamento', 'Antiguo Testamento'),
    ('nt', 'Novo Testamento', 'Nuevo Testamento'),
    ('israel', 'Israel e Canaã', 'Israel y Canaán'),
    ('jerusalem', 'Jerusalém e cidades bíblicas', 'Jerusalén y ciudades bíblicas'),
    ('paulo', 'Viagens missionárias de Paulo', 'Viajes misioneros de Pablo'),
    ('jesus', 'Viagens e ministério de Jesus', 'Viajes y ministerio de Jesús'),
    ('exodo', 'Êxodo e jornada pelo deserto', 'Éxodo y travesía por el desierto'),
    ('roma', 'Império Romano e mundo bíblico', 'Imperio romano y mundo bíblico'),
    ('apocalipse', 'Profecias e regiões do Apocalipse', 'Profecías y regiones del Apocalipsis'),
]
