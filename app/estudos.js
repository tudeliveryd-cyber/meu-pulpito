/* Meu Púlpito · Central de Estudos Bíblicos
   Página inicial da Central, busca integrada, Estudo da Passagem e Biblioteca de Estudos
   (personagens, livros, temas, lugares e linha do tempo). Mapas Bíblicos: app/mapas.js (window.mpMapas), quando existir.
   Usa só a ponte window.mpApp do app.js. Dados estáticos em estudos/ (gerados por tools/estudos-build.py).
   Nada é gravado na conta: o histórico «Continuar estudando» fica neste aparelho. */
(function(){'use strict';
const A=window.mpApp;if(!A)return;
const {$,$$,esc,ic,norm,t,I18N,toast,openSheet,closeSheet}=A;
const L=()=>A.lang(),PT=()=>L()==='pt';
/* Texto bíblico: usa o leitor do app e, se a referência não for reconhecida pelo núcleo (ex.: Isaías), lê o arquivo da Bíblia padrão do idioma */
const BF={},BFP={},BFILE={pt:'pt-livre',es:'es-rv1909'};
function bibRaw(l){if(BF[l])return Promise.resolve(BF[l]);return BFP[l]||(BFP[l]=fetch('biblia/'+BFILE[l]+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(x=>BF[l]=x).catch(e=>{BFP[l]=null;throw e}))}
function vText(b,c,vs,l){l=l||L();const tx=A.bibleText(A.refName(b,c,vs,l),l)||'';if(tx)return tx;const ch=BF[l]&&BF[l][b]&&BF[l][b][c-1];return ch?vs.filter(v=>ch[v-1]).map(v=>v+' '+ch[v-1]).join(' '):''}
async function vNeed(b,c,l){l=l||L();if(A.bibleText(A.refName(b,c,[1],l),l))return;try{await bibRaw(l)}catch(_){}}

Object.assign(I18N.es,{es_t:'Central de Estudios Bíblicos',es_d:'Todo para estudiar la Palabra y preparar la predicación, en un solo lugar.',es_ph:'Pasaje, persona, lugar',
  es_areas:'Áreas de estudio',es_more:'Más herramientas',es_cont:'Siga estudiando',es_reading:'Estudie lo que está leyendo',es_reading_d:'Personas, lugares, mapas y palabras originales de {r}.',
  ea_atlas:'Mapas Bíblicos',ea_atlas_d:'Atlas interactivo: ciudades, regiones, imperios y viajes bíblicos.',ea_dic:'Diccionarios Bíblicos',ea_dic_d:'Hebreo, arameo y griego, con el Diccionario Bíblico y el del Predicador.',
  ea_cur:'Curiosidades Bíblicas',ea_cur_d:'Preguntas y respuestas históricas, culturales y geográficas, con referencias.',ea_bibl:'Temas y lugares',ea_bibl_d:'Palabras clave de la predicación, con el original, y los lugares de la Biblia.',
  et_psg:'Estudio del pasaje',et_psg_d:'Escriba una cita y vea personas, lugares, palabras originales y contexto.',et_time:'Línea de tiempo',et_time_d:'Los acontecimientos de la Biblia en orden, con fechas aproximadas.',
  et_people:'Personajes',et_people_d:'Más de 3.000 personas de la Biblia, con familia, época y pasajes.',et_books:'Libros de la Biblia',et_books_d:'Elija un libro y un capítulo para estudiar.',
  et_themes:'Temas y asuntos',et_themes_d:'Palabras clave de la predicación, con el original hebreo y griego.',et_places:'Lugares',et_places_d:'Ciudades, regiones, montes y ríos, con los pasajes donde aparecen.',
  es_r_psg:'Pasaje',es_r_people:'Personas',es_r_places:'Lugares',es_r_events:'Acontecimientos',es_r_cur:'Curiosidades',es_r_dic:'En los diccionarios',es_r_dic_b:'Buscar «{q}» en los diccionarios',
  es_r_book:'Libro',es_study_x:'Estudiar {r}',es_none:'No encontré nada con eso. Pruebe con una cita (Hechos 16), un nombre (Pablo) o una palabra (gracia).',
  es_study:'Estudiar',es_study_ch:'Estudiar el capítulo',es_s_text:'Texto',es_s_maps:'Lugares y mapas',es_s_people:'Personas',es_s_events:'Acontecimientos y época',es_s_words:'Palabras originales',
  es_s_cur:'Curiosidades',es_s_xr:'Textos relacionados',es_words_n:'Toque una palabra para ver el significado completo en el diccionario.',es_open_b:'Abrir en la Biblia',es_cmp:'Comparar versiones',
  es_serm:'Llevar al sermón',es_serm_t:'Estudio de {r}',es_prev:'Capítulo anterior',es_next:'Capítulo siguiente',es_ref_ph:'Ej.: Hechos 16 o Juan 3:16',es_go:'Estudiar',es_bad:'No reconocí esa cita. Escriba, por ejemplo, Hechos 16 o Juan 3:16.',
  es_nodata:'Sin datos para este pasaje.',es_era:'Época aproximada: {y}',es_bc:'a. C.',es_ad:'d. C.',es_c:'c.',es_all:'Ver todos ({n})',es_maps_none:'Los mapas de este pasaje aparecerán aquí cuando el Atlas esté listo.',
  es_map_open:'Ver en el mapa',es_load:'Abriendo…',es_err:'No pude abrir los datos. Revise su internet e intente de nuevo.',es_retry:'Intentar de nuevo',
  es_also:'También llamado',es_fam:'Familia',es_father:'Padre',es_mother:'Madre',es_spouse:'Cónyuge',es_children:'Hijos',es_sib:'Hermanos',es_time:'Época',es_where:'Dónde aparece',es_where_n:'Aparece en {n} capítulos. Estos son los principales:',
  es_evs:'Acontecimientos',es_art:'Leer el artículo de la enciclopedia',es_date:'Fecha aproximada',es_nodate:'Sin fecha segura',es_who:'Quién participó',es_wherev:'Dónde',es_psg:'Pasaje',es_study_psg:'Estudiar el pasaje',
  es_type:'Tipo',es_coord:'Coordenadas aproximadas',es_open_atlas:'Abrir en el Atlas',es_names_n:'Los nombres poco citados aparecen como en la fuente (inglés).',
  es_tl_note:'Todas las fechas son aproximadas y siguen la cronología tradicional (tipo Ussher). «Fecha discutida» indica que hay otras propuestas: toque el acontecimiento para verlas. Antes de Abraham se muestra solo el orden.',es_dv_tag:'Fecha discutida',es_dates_n:'Fechas aproximadas, según la cronología tradicional. Antes de Abraham no hay fechas seguras: se muestra solo el orden.',
  es_src:'Fuentes: Theographic Bible Metadata (CC BY-SA 4.0), STEPBible.org (CC BY 4.0) y las fuentes de cada diccionario.',
  es_atlas_wait:'El Atlas Bíblico se está preparando. Mientras tanto, busque abajo un lugar o vea los lugares de cada pasaje en el Estudio del pasaje.',
  es_people_ph:'Buscar personaje',es_places_ph:'Buscar lugar',es_themes_ph:'Buscar tema',es_ot:'Antiguo Testamento',es_nt:'Nuevo Testamento',es_chaps:'Capítulos',es_top:'Los más citados',
  es_vc:'{n} versículos',es_hist_clr:'Borrar',es_period_all:'Todos',es_cur_all:'Ver todas las curiosidades',es_book_people:'Personas principales del libro',
  es_per:['Orígenes','Patriarcas','Egipto y Éxodo','Conquista y Jueces','Reino unido','Reino dividido','Exilio','Regreso del exilio','Entre los Testamentos','Vida de Jesús','Iglesia primitiva'],
  es_ft:{City:'Ciudad',Region:'Región',Landmark:'Lugar',Mountain:'Monte',Water:'Río, mar o fuente',Valley:'Valle',Island:'Isla',Path:'Camino'}});
Object.assign(I18N.pt,{es_t:'Central de Estudos Bíblicos',es_d:'Tudo para estudar a Palavra e preparar a pregação, num só lugar.',es_ph:'Passagem, pessoa, lugar',
  es_areas:'Áreas de estudo',es_more:'Mais ferramentas',es_cont:'Continuar estudando',es_reading:'Estude o que está lendo',es_reading_d:'Pessoas, lugares, mapas e palavras originais de {r}.',
  ea_atlas:'Mapas Bíblicos',ea_atlas_d:'Atlas interativo: cidades, regiões, impérios e viagens bíblicas.',ea_dic:'Dicionários Bíblicos',ea_dic_d:'Hebraico, aramaico e grego, com o Dicionário Bíblico e o do Pregador.',
  ea_cur:'Curiosidades Bíblicas',ea_cur_d:'Perguntas e respostas históricas, culturais e geográficas, com referências.',ea_bibl:'Temas e lugares',ea_bibl_d:'Palavras-chave da pregação, com o original, e os lugares da Bíblia.',
  et_psg:'Estudo da passagem',et_psg_d:'Digite uma referência e veja pessoas, lugares, palavras originais e contexto.',et_time:'Linha do tempo',et_time_d:'Os acontecimentos da Bíblia em ordem, com datas aproximadas.',
  et_people:'Personagens',et_people_d:'Mais de 3.000 pessoas da Bíblia, com família, época e passagens.',et_books:'Livros da Bíblia',et_books_d:'Escolha um livro e um capítulo para estudar.',
  et_themes:'Temas e assuntos',et_themes_d:'Palavras-chave da pregação, com o original hebraico e grego.',et_places:'Lugares',et_places_d:'Cidades, regiões, montes e rios, com as passagens onde aparecem.',
  es_r_psg:'Passagem',es_r_people:'Pessoas',es_r_places:'Lugares',es_r_events:'Acontecimentos',es_r_cur:'Curiosidades',es_r_dic:'Nos dicionários',es_r_dic_b:'Buscar «{q}» nos dicionários',
  es_r_book:'Livro',es_study_x:'Estudar {r}',es_none:'Não encontrei nada com isso. Tente uma referência (Atos 16), um nome (Paulo) ou uma palavra (graça).',
  es_study:'Estudar',es_study_ch:'Estudar o capítulo',es_s_text:'Texto',es_s_maps:'Lugares e mapas',es_s_people:'Pessoas',es_s_events:'Acontecimentos e época',es_s_words:'Palavras originais',
  es_s_cur:'Curiosidades',es_s_xr:'Textos relacionados',es_words_n:'Toque numa palavra para ver o significado completo no dicionário.',es_open_b:'Abrir na Bíblia',es_cmp:'Comparar versões',
  es_serm:'Levar para o sermão',es_serm_t:'Estudo de {r}',es_prev:'Capítulo anterior',es_next:'Próximo capítulo',es_ref_ph:'Ex.: Atos 16 ou João 3:16',es_go:'Estudar',es_bad:'Não reconheci essa referência. Digite, por exemplo, Atos 16 ou João 3:16.',
  es_nodata:'Sem dados para este trecho.',es_era:'Época aproximada: {y}',es_bc:'a.C.',es_ad:'d.C.',es_c:'c.',es_all:'Ver todos ({n})',es_maps_none:'Os mapas desta passagem aparecem aqui quando o Atlas estiver pronto.',
  es_map_open:'Ver no mapa',es_load:'Abrindo…',es_err:'Não consegui abrir os dados. Verifique a internet e tente de novo.',es_retry:'Tentar de novo',
  es_also:'Também chamado',es_fam:'Família',es_father:'Pai',es_mother:'Mãe',es_spouse:'Cônjuge',es_children:'Filhos',es_sib:'Irmãos',es_time:'Época',es_where:'Onde aparece',es_where_n:'Aparece em {n} capítulos. Estes são os principais:',
  es_evs:'Acontecimentos',es_art:'Ler o artigo da enciclopédia',es_date:'Data aproximada',es_nodate:'Sem data segura',es_who:'Quem participou',es_wherev:'Onde',es_psg:'Passagem',es_study_psg:'Estudar a passagem',
  es_type:'Tipo',es_coord:'Coordenadas aproximadas',es_open_atlas:'Abrir no Atlas',es_names_n:'Os nomes pouco citados aparecem como na fonte (inglês).',
  es_tl_note:'Todas as datas são aproximadas e seguem a cronologia tradicional (tipo Ussher). «Data discutida» indica que há outras propostas: toque no acontecimento para vê-las. Antes de Abraão mostramos só a ordem.',es_dv_tag:'Data discutida',es_dates_n:'Datas aproximadas, pela cronologia tradicional. Antes de Abraão não há datas seguras: mostramos só a ordem.',
  es_src:'Fontes: Theographic Bible Metadata (CC BY-SA 4.0), STEPBible.org (CC BY 4.0) e as fontes de cada dicionário.',
  es_atlas_wait:'O Atlas Bíblico está sendo preparado. Enquanto isso, procure um lugar abaixo ou veja os lugares de cada passagem no Estudo da passagem.',
  es_people_ph:'Buscar personagem',es_places_ph:'Buscar lugar',es_themes_ph:'Buscar tema',es_ot:'Antigo Testamento',es_nt:'Novo Testamento',es_chaps:'Capítulos',es_top:'Os mais citados',
  es_vc:'{n} versículos',es_hist_clr:'Limpar',es_period_all:'Todos',es_cur_all:'Ver todas as curiosidades',es_book_people:'Pessoas principais do livro',
  es_per:['Origens','Patriarcas','Egito e Êxodo','Conquista e Juízes','Reino unido','Reino dividido','Exílio','Volta do exílio','Entre os Testamentos','Vida de Jesus','Igreja primitiva'],
  es_ft:{City:'Cidade',Region:'Região',Landmark:'Local',Mountain:'Monte',Water:'Rio, mar ou fonte',Valley:'Vale',Island:'Ilha',Path:'Caminho'}});
/* textos do conteúdo de estudo (fichas detalhadas, introdução dos livros, contexto da passagem) */
Object.assign(I18N.es,{es_bio:'Biografía',es_bio_auto:'Resumen preparado a partir de los datos bíblicos de este personaje.',es_ctxh:'Contexto histórico',es_lic:'Lecciones y aplicaciones ministeriales',
  es_books:'Libros',es_fase_b:'Ver esta fase en el mapa ({n} etapas)',es_largo:'navegó frente a ella',es_stops_f:'Itinerario revisado versículo por versículo, en fases. En cada fase los números empiezan de nuevo y coinciden con el mapa de la fase. El mapa completo numera todas las etapas en secuencia. Las líneas unen las etapas; no muestran el camino recorrido.',es_start:'Inicio',es_end:'Destino',es_stops:'Etapas en orden',es_stops_n:'Lugares en el orden en que aparecen en los acontecimientos de la Biblia. Las líneas del mapa unen las etapas; no muestran el camino recorrido.',es_rotas_n:'Rutas trazadas por fuentes académicas, en el Atlas:',es_rota_abraao:'El viaje de Abraham',es_rota_exodo:'El Éxodo: de Egipto a Canaán',es_rota_jesus_ministerio:'Los viajes de Jesús',es_rota_paulo_1:'Primer viaje misionero',es_rota_paulo_2:'Segundo viaje misionero',es_rota_paulo_roma:'El viaje de Pablo a Roma',es_others:'Otros lugares citados con esta persona',es_main_ev:'Principales acontecimientos',es_places_life:'Lugares relacionados',es_traj:'Trayectoria de {n}',es_traj_b:'Ver la trayectoria en el mapa',es_traj_sub:'Lugares de su vida, en orden de los acontecimientos.',
  es_refs:'Referencias bíblicas',es_active:'Época de actuación',es_life:'Época de vida',es_dv:'Fecha discutida',es_ctx_b:'Contexto histórico y bíblico',es_per_ctx:'El periodo',es_per_map:'Ver el mapa del periodo',
  es_ev_map:'Ver en el mapa',es_ev_text:'Lo que dice el texto',es_ev_prev:'Acontecimiento anterior',es_ev_next:'Acontecimiento siguiente',es_rel_ev:'Acontecimientos relacionados',
  es_auto1:'{n} aparece en {v} versículos, en {c} capítulos de la Biblia, sobre todo en {l}.',es_auto2:'Participa de {k} acontecimientos registrados, entre ellos: {e}.',es_auto3:'Lugares ligados a su historia: {l}.',
  es_auto4:'Familia registrada: {f}.',es_book_intro:'Introducción al libro',es_author:'Autoría',es_dest:'Destinatarios',es_bdate:'Fecha',es_bmsg:'Mensaje y propósito',es_struct:'Estructura del libro',es_bap:'Aplicaciones ministeriales',
  es_s_ctx:'Contexto histórico y cultural',es_s_lit:'Contexto anterior y posterior',es_before:'Antes',es_here:'Este pasaje',es_after:'Después',es_s_mean:'Significado e interpretación',es_s_app:'Aplicaciones prácticas y ministeriales',
  es_mean_sec:'En este bloque del libro',es_mean_book:'El mensaje del libro',es_mean_ev:'Lo que sucede aquí',es_mean_n:'Notas de estudio del Meu Púlpito. Compare siempre con el texto y con buenos comentarios.',
  es_app_book:'Del libro',es_app_people:'De los personajes',es_s_book:'Libro de {b}',es_chs:'caps. {a}-{z}',es_ch1:'cap. {a}',es_map_psg:'Ver los lugares de este pasaje en el mapa',es_map_err:'No pude abrir el mapa. Revise su internet e intente de nuevo.',
  es_serm_p:'Llevar al sermón',es_serm_pt:'Personaje: {n}',es_serm_et:'Acontecimiento: {n}',es_period:'Periodo',es_src2:'Textos de estudio del Meu Púlpito. Datos: Theographic Bible Metadata (CC BY-SA 4.0) y STEPBible.org (CC BY 4.0).',
  es_sem_dv:'Sobre las fechas'});
Object.assign(I18N.pt,{es_bio:'Biografia',es_bio_auto:'Resumo preparado a partir dos dados bíblicos deste personagem.',es_ctxh:'Contexto histórico',es_lic:'Lições e aplicações ministeriais',
  es_books:'Livros',es_fase_b:'Ver esta fase no mapa ({n} etapas)',es_largo:'navegou ao largo',es_stops_f:'Roteiro conferido versículo a versículo, em fases. Em cada fase os números recomeçam e correspondem ao mapa da fase. O mapa completo numera todas as etapas em sequência. As linhas ligam as etapas; não mostram o caminho percorrido.',es_start:'Início',es_end:'Destino',es_stops:'Etapas em ordem',es_stops_n:'Lugares na ordem em que aparecem nos acontecimentos da Bíblia. As linhas do mapa ligam as etapas; não mostram o caminho percorrido.',es_rotas_n:'Rotas traçadas por fontes acadêmicas, no Atlas:',es_rota_abraao:'A jornada de Abraão',es_rota_exodo:'O Êxodo: do Egito a Canaã',es_rota_jesus_ministerio:'As viagens de Jesus',es_rota_paulo_1:'Primeira viagem missionária',es_rota_paulo_2:'Segunda viagem missionária',es_rota_paulo_roma:'A viagem de Paulo a Roma',es_others:'Outros lugares citados com esta pessoa',es_main_ev:'Principais acontecimentos',es_places_life:'Lugares relacionados',es_traj:'Trajetória de {n}',es_traj_b:'Ver a trajetória no mapa',es_traj_sub:'Lugares da sua vida, na ordem dos acontecimentos.',
  es_refs:'Referências bíblicas',es_active:'Época de atuação',es_life:'Época de vida',es_dv:'Data discutida',es_ctx_b:'Contexto histórico e bíblico',es_per_ctx:'O período',es_per_map:'Ver o mapa do período',
  es_ev_map:'Ver no mapa',es_ev_text:'O que diz o texto',es_ev_prev:'Acontecimento anterior',es_ev_next:'Próximo acontecimento',es_rel_ev:'Acontecimentos relacionados',
  es_auto1:'{n} aparece em {v} versículos, em {c} capítulos da Bíblia, sobretudo em {l}.',es_auto2:'Participa de {k} acontecimentos registrados, entre eles: {e}.',es_auto3:'Lugares ligados à sua história: {l}.',
  es_auto4:'Família registrada: {f}.',es_book_intro:'Introdução ao livro',es_author:'Autoria',es_dest:'Destinatários',es_bdate:'Data',es_bmsg:'Mensagem e propósito',es_struct:'Estrutura do livro',es_bap:'Aplicações ministeriais',
  es_s_ctx:'Contexto histórico e cultural',es_s_lit:'Contexto anterior e posterior',es_before:'Antes',es_here:'Esta passagem',es_after:'Depois',es_s_mean:'Significado e interpretação',es_s_app:'Aplicações práticas e ministeriais',
  es_mean_sec:'Neste bloco do livro',es_mean_book:'A mensagem do livro',es_mean_ev:'O que acontece aqui',es_mean_n:'Notas de estudo do Meu Púlpito. Compare sempre com o texto e com bons comentários.',
  es_app_book:'Do livro',es_app_people:'Dos personagens',es_s_book:'Livro de {b}',es_chs:'caps. {a}-{z}',es_ch1:'cap. {a}',es_map_psg:'Ver os lugares desta passagem no mapa',es_map_err:'Não consegui abrir o mapa. Verifique a internet e tente de novo.',
  es_serm_p:'Levar para o sermão',es_serm_pt:'Personagem: {n}',es_serm_et:'Acontecimento: {n}',es_period:'Período',es_src2:'Textos de estudo do Meu Púlpito. Dados: Theographic Bible Metadata (CC BY-SA 4.0) e STEPBible.org (CC BY 4.0).',
  es_sem_dv:'Sobre as datas'});
Object.assign(I18N.es,{et_writ:'Cómo se escribió la Biblia',et_writ_d:'Los 66 libros en el orden aproximado en que fueron escritos, con autor y fecha.',es_writ_n:'Orden aproximado de la escritura, según la datación tradicional. Muchas fechas y autorías se discuten: toque un libro para ver autor, destinatarios, contexto y las otras opiniones. Para leer en el orden de los acontecimientos, use el plan «Biblia cronológica» en el Inicio.',es_writ_eras:['Moisés y la Ley','De la conquista a la monarquía','Profetas de los siglos IX y VIII a.C.','Caída de Judá y exilio (s. VII–VI a.C.)','Regreso del exilio (s. VI–V a.C.)','Iglesia primitiva (años 40 a 62 d.C.)','Fin del siglo I (años 62 a 95 d.C.)'],es_writ_c:'{n} libros'});
Object.assign(I18N.pt,{et_writ:'Como a Bíblia foi escrita',et_writ_d:'Os 66 livros na ordem aproximada em que foram escritos, com autor e data.',es_writ_n:'Ordem aproximada da escrita, pela datação tradicional. Muitas datas e autorias são discutidas: toque num livro para ver autor, destinatários, contexto e as outras opiniões. Para ler na ordem dos acontecimentos, use o plano «Bíblia cronológica» no Início.',es_writ_eras:['Moisés e a Lei','Da conquista à monarquia','Profetas dos séculos IX e VIII a.C.','Queda de Judá e exílio (séc. VII–VI a.C.)','Volta do exílio (séc. VI–V a.C.)','Igreja primitiva (anos 40 a 62 d.C.)','Fim do século I (anos 62 a 95 d.C.)'],es_writ_c:'{n} livros'});
const WRIT=[[0,0,"séc. XV ou XIII a.C.","s. XV o XIII a.C.","Moisés (tradição)","Moisés (tradición)"],[1,0,"séc. XV ou XIII a.C.","s. XV o XIII a.C.","Moisés (tradição)","Moisés (tradición)"],[2,0,"séc. XV ou XIII a.C.","s. XV o XIII a.C.","Moisés (tradição)","Moisés (tradición)"],[3,0,"séc. XV ou XIII a.C.","s. XV o XIII a.C.","Moisés (tradição)","Moisés (tradición)"],[4,0,"séc. XV ou XIII a.C.","s. XV o XIII a.C.","Moisés (tradição)","Moisés (tradición)"],[5,1,"séc. XIV–XII a.C.","s. XIV–XII a.C.","Josué (tradição)","Josué (tradición)"],[6,1,"séc. XI a.C.","s. XI a.C.","Samuel (tradição judaica)","Samuel (tradición judía)"],[7,1,"séc. XI–X a.C.","s. XI–X a.C.","Autor desconhecido","Autor desconocido"],[17,1,"Data incerta (a história se passa na época dos patriarcas)","Fecha incierta (la historia ocurre en la época de los patriarcas)","Autor desconhecido","Autor desconocido"],[8,1,"séc. X a.C. ou depois","s. X a.C. o después","Samuel, Natã e Gade (tradição)","Samuel, Natán y Gad (tradición)"],[9,1,"séc. X a.C. ou depois","s. X a.C. o después","Samuel, Natã e Gade (tradição)","Samuel, Natán y Gad (tradición)"],[18,1,"séc. X–V a.C. (coletânea)","s. X–V a.C. (colección)","Davi, Asafe, os filhos de Corá, Salomão, Moisés e outros","David, Asaf, los hijos de Coré, Salomón, Moisés y otros"],[19,1,"séc. X–VIII a.C. (coletânea)","s. X–VIII a.C. (colección)","Salomão e outros sábios","Salomón y otros sabios"],[20,1,"séc. X a.C. (tradição)","s. X a.C. (tradición)","Salomão (tradição)","Salomón (tradición)"],[21,1,"séc. X a.C. (tradição)","s. X a.C. (tradición)","Salomão (tradição)","Salomón (tradición)"],[28,2,"Data discutida (séc. IX ou V a.C.)","Fecha discutida (s. IX o V a.C.)","Joel","Joel"],[31,2,"séc. VIII a.C.","s. VIII a.C.","Jonas (tradição)","Jonás (tradición)"],[29,2,"c. 760 a.C.","c. 760 a.C.","Amós","Amós"],[27,2,"c. 755–715 a.C.","c. 755–715 a.C.","Oseias","Oseas"],[22,2,"c. 740–680 a.C.","c. 740–680 a.C.","Isaías","Isaías"],[32,2,"c. 735–700 a.C.","c. 735–700 a.C.","Miqueias","Miqueas"],[33,3,"c. 660–612 a.C.","c. 660–612 a.C.","Naum","Nahúm"],[35,3,"c. 630 a.C.","c. 630 a.C.","Sofonias","Sofonías"],[34,3,"c. 610–600 a.C.","c. 610–600 a.C.","Habacuque","Habacuc"],[23,3,"c. 627–580 a.C.","c. 627–580 a.C.","Jeremias (com Baruque)","Jeremías (con Baruc)"],[24,3,"c. 586 a.C.","c. 586 a.C.","Jeremias (tradição)","Jeremías (tradición)"],[30,3,"c. 586 a.C. (data discutida)","c. 586 a.C. (fecha discutida)","Obadias","Abdías"],[25,3,"c. 593–570 a.C.","c. 593–570 a.C.","Ezequiel","Ezequiel"],[26,3,"séc. VI a.C. (data discutida)","s. VI a.C. (fecha discutida)","Daniel (tradição)","Daniel (tradición)"],[10,3,"c. 560 a.C. (forma final)","c. 560 a.C. (forma final)","Autor desconhecido (tradição: Jeremias)","Autor desconocido (tradición: Jeremías)"],[11,3,"c. 560 a.C. (forma final)","c. 560 a.C. (forma final)","Autor desconhecido (tradição: Jeremias)","Autor desconocido (tradición: Jeremías)"],[36,4,"520 a.C.","520 a.C.","Ageu","Hageo"],[37,4,"c. 520–480 a.C.","c. 520–480 a.C.","Zacarias","Zacarías"],[16,4,"c. 470–400 a.C.","c. 470–400 a.C.","Autor desconhecido","Autor desconocido"],[12,4,"c. 450–400 a.C.","c. 450–400 a.C.","Esdras (tradição)","Esdras (tradición)"],[13,4,"c. 450–400 a.C.","c. 450–400 a.C.","Esdras (tradição)","Esdras (tradición)"],[14,4,"c. 440 a.C.","c. 440 a.C.","Esdras","Esdras"],[15,4,"c. 430 a.C.","c. 430 a.C.","Neemias","Nehemías"],[38,4,"c. 430 a.C.","c. 430 a.C.","Malaquias","Malaquías"],[58,5,"c. 45–50 d.C.","c. 45–50 d.C.","Tiago, irmão do Senhor (tradição)","Santiago, hermano del Señor (tradición)"],[47,5,"c. 48–55 d.C.","c. 48–55 d.C.","Paulo","Pablo"],[51,5,"c. 50–51 d.C.","c. 50–51 d.C.","Paulo","Pablo"],[52,5,"c. 51 d.C.","c. 51 d.C.","Paulo","Pablo"],[45,5,"c. 54–55 d.C.","c. 54–55 d.C.","Paulo","Pablo"],[46,5,"c. 55–56 d.C.","c. 55–56 d.C.","Paulo","Pablo"],[44,5,"c. 57 d.C.","c. 57 d.C.","Paulo","Pablo"],[48,5,"c. 60–62 d.C.","c. 60–62 d.C.","Paulo, na prisão","Pablo, en prisión"],[49,5,"c. 60–62 d.C.","c. 60–62 d.C.","Paulo, na prisão","Pablo, en prisión"],[50,5,"c. 60–62 d.C.","c. 60–62 d.C.","Paulo, na prisão","Pablo, en prisión"],[56,5,"c. 60–62 d.C.","c. 60–62 d.C.","Paulo, na prisão","Pablo, en prisión"],[40,5,"c. 55–70 d.C.","c. 55–70 d.C.","Marcos (tradição)","Marcos (tradición)"],[39,5,"c. 60–70 d.C.","c. 60–70 d.C.","Mateus (tradição)","Mateo (tradición)"],[41,5,"c. 60–62 d.C. (ou depois)","c. 60–62 d.C. (o después)","Lucas","Lucas"],[43,5,"c. 62 d.C. (ou depois)","c. 62 d.C. (o después)","Lucas","Lucas"],[53,6,"c. 62–64 d.C.","c. 62–64 d.C.","Paulo","Pablo"],[55,6,"c. 62–64 d.C.","c. 62–64 d.C.","Paulo","Pablo"],[59,6,"c. 62–64 d.C.","c. 62–64 d.C.","Pedro","Pedro"],[54,6,"c. 64–67 d.C.","c. 64–67 d.C.","Paulo, perto da morte","Pablo, cerca de su muerte"],[60,6,"c. 64–68 d.C.","c. 64–68 d.C.","Pedro (tradição)","Pedro (tradición)"],[57,6,"c. 60–70 d.C. (antes de 70)","c. 60–70 d.C. (antes del 70)","Autor desconhecido","Autor desconocido"],[64,6,"c. 65–80 d.C.","c. 65–80 d.C.","Judas, irmão de Tiago","Judas, hermano de Santiago"],[42,6,"c. 85–95 d.C.","c. 85–95 d.C.","João (tradição)","Juan (tradición)"],[61,6,"c. 85–95 d.C.","c. 85–95 d.C.","João (tradição)","Juan (tradición)"],[62,6,"c. 85–95 d.C.","c. 85–95 d.C.","João (tradição)","Juan (tradición)"],[63,6,"c. 85–95 d.C.","c. 85–95 d.C.","João (tradição)","Juan (tradición)"],[65,6,"c. 95 d.C. (ou c. 68)","c. 95 d.C. (o c. 68)","João (tradição)","Juan (tradición)"]];

/* ---------- dados ---------- */
let IX=null,IXP=null;const BK={},BKP={};
function idx(){if(IX)return Promise.resolve(IX);if(!IXP)IXP=fetch('estudos/idx.json?v=7').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
    d.pn=d.P.map(p=>' '+norm([p[1],p[2],p[3],p[14]].join(' ')).replace(/[^a-z0-9]+/g,' ')+' ');d.ln=d.L.map(p=>' '+norm([p[1],p[2],p[3]].join(' ')).replace(/[^a-z0-9]+/g,' ')+' ');
    d.en=d.E.map(e=>' '+norm([e[0],e[1],e[2]].join(' ')).replace(/[^a-z0-9]+/g,' ')+' ');return IX=d}).catch(e=>{IXP=null;throw e});return IXP}
function book(b){if(BK[b])return Promise.resolve(BK[b]);if(!BKP[b])BKP[b]=fetch('estudos/b/'+b+'.json?v=1').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>BK[b]=d).catch(e=>{BKP[b]=null;throw e});return BKP[b]}
/* conteúdo de estudo escrito para o Meu Púlpito (livros, personagens, períodos e acontecimentos): carregado só quando abre uma ficha */
const CT={},CTP={};
function cont(n){if(CT[n])return Promise.resolve(CT[n]);if(!CTP[n])CTP[n]=fetch('estudos/conteudo/'+n+'.json?v=2').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>CT[n]=d).catch(e=>{CTP[n]=null;throw e});return CTP[n]}
const contOk=n=>cont(n).catch(()=>null);
const lg=o=>o?(PT()?o.pt:o.es)||o.pt:null;
/* Mapas: tudo passa pelo Atlas (window.mpMapas); se não abrir, avisa */
function mapa(o){return atlasReady().then(M=>{if(!M||!M.abrir)throw 0;return M.abrir(o)}).catch(()=>toast(t('es_map_err')))}
const lugarObj=p=>({nome:pn(p),en:p[1],lat:p[4],lon:p[5]});
const pn=p=>p?(PT()?p[3]:p[2])||p[1]:'';
const en=e=>e?(PT()?e[2]:e[1])||e[0]:'';
const books=()=>t('books',null,L());
function yr(y){if(y==null||y==='')return'';y=parseInt(y,10);if(isNaN(y)||y<-2000)return'';return y<=0?`${Math.abs(y)||1} ${t('es_bc')}`:`${y} ${t('es_ad')}`}
const yrC=y=>{const s=yr(y);return s?`${t('es_c')} ${s}`:''};
function era(a,b){const x=yr(a),y=yr(b);if(!x)return'';return x===y||!y?`${t('es_c')} ${x}`:`${t('es_c')} ${x} – ${y}`}
const refOf=(b,c,v1,v2)=>A.refName(b,c,v1?range(v1,v2||v1):null,L());
const range=(a,z)=>{const o=[];for(let i=a;i<=z&&o.length<200;i++)o.push(i);return o};
const chRef=k=>{const [b,c,v]=k.split('.');const [v1,v2]=(v||'').split('-').map(Number);return{b:+b,c:+c,v1:v1||null,v2:v2||v1||null,lbl:v1?A.refName(+b,+c,range(v1,v2||v1),L()):`${books()[+b]} ${c}`}};


/* ---------- referências bíblicas: leitura própria da Central ----------
   Aceita nome completo (com ou sem acento) ou abreviação, em PT e ES: «Isaías 40:31», «Is 40:31», «1 Pe 5:13», «He 11:7», «Ob 21».
   Livros de um só capítulo aceitam só o versículo («Jd 24» = Judas 1:24). Se não reconhecer, usa a leitura do app. */
const AB={
  pt:'gn gen|ex êx exo|lv lev|nm num|dt deut|js jos|jz jui|rt rut|1sm 1s 1sam|2sm 2s 2sam|1rs 1re|2rs 2re|1cr 1cro|2cr 2cro|ed esd|ne nee|et est|jó|sl sal|pv pr prov|ec ecl|ct cnt cant|is isa|jr jer|lm lam|ez eze|dn dan|os|jl|am|ob abd|jn jon|mq miq|na naum|hc hab|sf sof|ag|zc zac|ml mal|mt|mc mr|lc|jo joa|at|rm rom|1co|2co|gl gal|ef|fp fil|cl col|1ts|2ts|1tm 1ti|2tm 2ti|tt tit|fm flm|hb heb|tg tia|1pe 1p|2pe 2p|1jo|2jo|3jo|jd jud|ap',
  es:'gn gen|ex éx exo|lv lev|nm num|dt deut|jos js|jue jc|rt rut|1s 1sm 1sam|2s 2sm 2sam|1r 1re 1rs|2r 2re 2rs|1cr 1cro|2cr 2cro|esd ed|neh ne|est et|job|sal sl|pr prov pv|ec ecl|cnt cant ct|is isa|jer jr|lm lam|ez eze|dn dan|os|jl|am|abd ab ob|jon|miq mq|nah na|hab hc|sof sf|hag ag|zac zc|mal ml|mt|mr mc|lc|jn juan|hch hech|ro rom|1co|2co|gá ga gal|ef|fil flp|col|1ts|2ts|1ti 1tm|2ti 2tm|tit tt|flm fm|he heb|stg sant|1p 1pe|2p 2pe|1jn|2jn|3jn|jud jd|ap'};
const ONE=new Set([30,56,62,63,64]);let BKM=null;
function bkMap(){if(BKM&&BKM.l===L())return BKM;const m=new Map();const add=(k,b)=>{k=k.replace(/\s+/g,'');if(k&&!m.has(k))m.set(k,b)};
  AB[L()].split('|').forEach((g,b)=>g.split(' ').forEach(k=>add(k,b)));
  for(const lg of [L(),L()==='pt'?'es':'pt'])(t('books',null,lg)||[]).forEach((n,b)=>add(n.toLowerCase(),b));
  for(const lg of [L(),L()==='pt'?'es':'pt'])(t('books',null,lg)||[]).forEach((n,b)=>add(norm(n),b));
  return BKM={l:L(),m}}
function esParse(q){const s=String(q||'').trim().toLowerCase().replace(/\./g,' ').replace(/\s+/g,' ');
  const m=s.match(/^([1-3]?\s?[a-zà-ÿ]+(?:\s(?:de|dos|das|los|las)\s[a-zà-ÿ]+)?)\s(\d+)(?:\s?:\s?(\d+)(?:\s?-\s?(\d+))?)?$/);
  if(m){const M=bkMap().m;const k=m[1].replace(/\s+/g,'');const b=M.has(k)?M.get(k):M.get(norm(k));
    if(b!=null){let c=+m[2],v1=m[3]?+m[3]:null,v2=m[4]?+m[4]:v1;if(ONE.has(b)&&!m[3]&&c>1){v1=v2=c;c=1}
      return{b,ch:c,vs:v1?range(v1,Math.max(v1,v2)):null}}}
  return A.parseRef(q)}
/* B2: Estudo guiado */
Object.assign(I18N.pt,{es_steps:'Etapas do estudo',es_st1:'Observação',es_st1d:'O que o texto diz',es_st2:'Interpretação',es_st2d:'O que o texto significa',es_st3:'Aplicação',es_st3d:'O que o texto pede de nós',
  es_notes:'Suas anotações',es_notes_ph:'Escreva o que você observou e quer aplicar. Fica salvo nas suas anotações, também sem internet.',es_notes_ok:'Salvo nas suas anotações',es_notes_in:'Está nas suas anotações',
  es_mk:'Criar sermão com este estudo',es_mk_d:'Monta um sermão novo com Texto base, Introdução, pontos e Aplicação, usando este estudo e as suas anotações. Depois você edita tudo no Editor.',es_mk_intro:'Introdução',es_mk_intro_p:'Leitura de {r}.',es_mk_app:'Aplicação'});
Object.assign(I18N.es,{es_steps:'Etapas del estudio',es_st1:'Observación',es_st1d:'Lo que dice el texto',es_st2:'Interpretación',es_st2d:'Lo que significa el texto',es_st3:'Aplicación',es_st3d:'Lo que el texto nos pide',
  es_notes:'Sus anotaciones',es_notes_ph:'Escriba lo que observó y quiere aplicar. Queda guardado en sus anotaciones, también sin internet.',es_notes_ok:'Guardado en sus anotaciones',es_notes_in:'Está en sus anotaciones',
  es_mk:'Crear sermón con este estudio',es_mk_d:'Arma un sermón nuevo con Texto base, Introducción, puntos y Aplicación, usando este estudio y sus anotaciones. Después usted edita todo en el Editor.',es_mk_intro:'Introducción',es_mk_intro_p:'Lectura de {r}.',es_mk_app:'Aplicación'});
/* ---------- histórico neste aparelho ---------- */
const HK='mp.esHist';
const hist=()=>{try{return JSON.parse(localStorage.getItem(HK)||'[]')}catch(e){return[]}};
function histAdd(it){try{const H=hist().filter(h=>JSON.stringify(h)!==JSON.stringify(it));H.unshift(it);localStorage.setItem(HK,JSON.stringify(H.slice(0,12)))}catch(e){}}
function histLbl(h){if(h.k==='psg')return refOf(h.b,h.c,h.v1,h.v2);if(!IX)return'';if(h.k==='p')return pn(IX.P[h.i]);if(h.k==='l')return pn(IX.L[h.i]);if(h.k==='e')return en(IX.E[h.i]);return''}

/* ---------- áreas (registro: novas ferramentas entram aqui) ---------- */
const AREAS=[
  {k:'atlas',ic:'map',t:'ea_atlas',d:'ea_atlas_d',go:()=>A.go('atlas')},
  {k:'dic',ic:'dict',t:'ea_dic',d:'ea_dic_d',go:()=>A.go('dic')},
  {k:'cur',ic:'chat',t:'ea_cur',d:'ea_cur_d',go:()=>A.curGo('')},
  {k:'bibl',ic:'shelf',t:'ea_bibl',d:'ea_bibl_d',go:()=>{ES.lib='home';A.go('bibl')}}];
const TOOLS=[
  {k:'psg',ic:'study',t:'et_psg',d:'et_psg_d',go:()=>{const s=A.bibleSel();openPsg(s.b,s.c)}},
  {k:'time',ic:'time',t:'et_time',d:'et_time_d',go:()=>{ES.lib='time';A.go('bibl')}},
  {k:'people',ic:'group',t:'et_people',d:'et_people_d',go:()=>{ES.lib='people';A.go('bibl')}},
  {k:'books',ic:'bible',t:'et_books',d:'et_books_d',go:()=>{ES.lib='books';A.go('bibl')}},
  {k:'writ',ic:'pen',t:'et_writ',d:'et_writ_d',go:()=>{ES.lib='writ';A.go('bibl')}}];
const ES={q:'',lib:'home',ref:null,pq:'',lq:'',tq:'',per:-1,book:null,more:{}};

/* ---------- componentes ---------- */
const crumb=(k,lbl)=>`<button class="lnk es-crumb bk" data-es="${k?'lib':'home'}"${k?` data-v="${k}"`:''}>${ic('back')}${esc(lbl||t('est_back'))}</button>`;
const card=(a,i)=>`<button class="es-card" data-es="${a.area?'area':'tool'}" data-i="${i}"><span class="dx-gl">${ic(a.ic)}</span><span class="es-ct"><b>${esc(t(a.t))}</b><span>${esc(t(a.d))}</span></span><span class="dx-go2">${ic('next')}</span></button>`;
const sec=(title,body,id)=>`<section class="es-sec"${id?` id="${id}"`:''}><h2 class="es-h">${esc(title)}</h2>${body}</section>`;
const chip=(act,i,label,sub)=>`<button class="es-chip2" data-es="${act}" data-i="${i}"><span>${esc(label)}</span>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
const row=(attrs,title,sub,lead)=>`<button class="es-row" ${attrs}>${lead||''}<span class="es-rt"><b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:''}</span>${ic('next')}</button>`;
const loading=()=>`<div class="es-wait es-skel" role="status" aria-label="${esc(t('es_load'))}"><i></i><i></i><i></i><i></i><i></i></div>`;
const errBox=()=>`<div class="empty"><p style="margin:0">${esc(t('es_err'))}</p><button class="btn dark sm" data-es="retry">${esc(t('es_retry'))}</button></div>`;
function pEra(p){return era(p[5],p[6])||(p[18]&&p[18].length?era(p[18][0],p[18][1]):'')}
function pSub(p){return[pEra(p),p[16]?t('es_vc',{n:p[7]}):''].filter(Boolean).join(' · ')}

/* ---------- página inicial da Central ---------- */
function homeHtml(){const H=hist().slice(0,8);const s=A.bibleSel();const rr=refOf(s.b,s.c);const dy=A.curDay&&A.curDay();const l=A.cuL();
  return`<div class="es-top"><h1 class="h">${esc(t('es_t'))}</h1><p class="sub es-lead">${esc(t('es_d'))}</p></div>
  <form class="search es-search" data-es-form="q" role="search">${ic('search')}<input id="esQ" type="search" value="${esc(ES.q)}" placeholder="${esc(t('es_ph'))}" autocomplete="off" enterkeyhint="search" aria-label="${esc(t('es_ph'))}"></form>
  <div id="esRes" class="es-res"></div>
  <div class="es-home"${ES.q.trim()?' hidden':''}>
  <button class="nextp es-reading" data-es="psg" data-b="${s.b}" data-c="${s.c}"><span class="sn-hd">${ic('study')}<span>${esc(t('es_reading'))}</span></span><span class="sn-tx" style="text-align:left"><span class="serif">${esc(rr)}</span><span>${esc(t('es_reading_d',{r:rr}))}</span></span></button>
  ${H.length?`<div class="es-hist"><div class="between"><span class="sect">${esc(t('es_cont'))}</span><button class="lnk" data-es="hclr">${esc(t('es_hist_clr'))}</button></div><div class="chips">${H.map((h,i)=>`<button class="chip" data-es="hist" data-i="${i}">${ic(h.k==='psg'?'study':h.k==='p'?'user':h.k==='l'?'pin':'time')}<span class="es-hl" data-h="${i}">${esc(histLbl(h)||'…')}</span></button>`).join('')}</div></div>`:''}
  <span class="sect">${esc(t('es_areas'))}</span>
  <div class="es-grid">${AREAS.map((a,i)=>card(Object.assign({area:1},a),i)).join('')}</div>
  <span class="sect">${esc(t('es_more'))}</span>
  <div class="es-grid es-grid-s">${TOOLS.map((a,i)=>card(a,i)).join('')}</div>
  ${dy?`<button class="cu-day" data-es="curid" data-id="${dy.id}"><span class="cu-day-k">${ic('spark')}${esc(t('cu_day'))}</span><b>${esc(dy.q[l])}</b><span>${esc(t('cu_day_tap'))}</span></button>`:''}
  </div>`}
function homeAfter(){const i=$('#esQ');if(!i)return;
  i.oninput=()=>{ES.q=i.value;clearTimeout(i._t);i._t=setTimeout(searchPaint,220)};
  i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const p=esParse(i.value);if(p){openPsg(p.b,p.ch,p.vs&&p.vs[0],p.vs&&p.vs[p.vs.length-1]);return}i.blur()}};
  if(ES.q.trim())searchPaint();
  if(!A.cur())A.loadCur().then(()=>{if(A.view().tab==='est'&&!ES.q.trim()&&!$('.cu-day'))A.render()}).catch(()=>{});
  if(hist().some(h=>h.k!=='psg')&&!IX)idx().then(()=>$$('.es-hl').forEach(s=>{const h=hist()[+s.dataset.h];if(h)s.textContent=histLbl(h)||'…'})).catch(()=>{})}

/* ---------- busca integrada ---------- */
function score(hay,q){const i=hay.indexOf(' '+q);if(i<0)return 0;return hay.indexOf(' '+q+' ')>=0?3:2}
async function searchPaint(){const box=$('#esRes'),home=$('.es-home');if(!box)return;const q=ES.q.trim();if(home)home.hidden=!!q;
  if(!q){box.innerHTML='';return}
  const qn=norm(q).replace(/[^a-z0-9]+/g,' ').trim();const out=[];
  const p=esParse(q);
  if(p){const r=refOf(p.b,p.ch,p.vs&&p.vs[0],p.vs&&p.vs[p.vs.length-1]);
    out.push(sec(t('es_r_psg'),`<div class="es-list">${row(`data-es="psg" data-b="${p.b}" data-c="${p.ch}"${p.vs?` data-v1="${p.vs[0]}" data-v2="${p.vs[p.vs.length-1]}"`:''}`,t('es_study_x',{r}),t('et_psg_d'),`<span class="dx-gl sm">${ic('study')}</span>`)}${row(`data-es="bible" data-b="${p.b}" data-c="${p.ch}"${p.vs?` data-v1="${p.vs[0]}" data-v2="${p.vs[p.vs.length-1]}"`:''}`,t('es_open_b'),r,`<span class="dx-gl sm">${ic('bible')}</span>`)}</div>`))}
  else{const bk=esParse(q+' 1');if(bk&&qn.length>=2)out.push(sec(t('es_r_book'),`<div class="es-list">${row(`data-es="book" data-b="${bk.b}"`,books()[bk.b],t('et_books_d'),`<span class="dx-gl sm">${ic('bible')}</span>`)}</div>`))}
  box.innerHTML=out.join('')+(qn.length>=2?loading():'');
  if(qn.length<2)return;
  let d;try{d=await idx()}catch(e){if(ES.q.trim()===q)box.innerHTML=out.join('')+errBox();return}
  try{await A.loadCur()}catch(e){}try{await A.loadPreg()}catch(e){}
  if(ES.q.trim()!==q)return;
  if(!p){const pick=(arr,hay,max)=>arr.map((x,i)=>[i,score(hay[i],qn)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||arr[b[0]][7]-arr[a[0]][7]).slice(0,max).map(x=>x[0]);
    const P=pick(d.P,d.pn,6),Lg=pick(d.L,d.ln,5);
    const Ev=d.E.map((e,i)=>[i,score(d.en[i],qn)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
    if(P.length)out.push(sec(t('es_r_people'),`<div class="es-list">${P.map(i=>row(`data-es="p" data-i="${i}"`,pn(d.P[i]),pSub(d.P[i]),`<span class="dx-gl sm">${ic('user')}</span>`)).join('')}</div>`));
    if(Lg.length)out.push(sec(t('es_r_places'),`<div class="es-list">${Lg.map(i=>row(`data-es="l" data-i="${i}"`,pn(d.L[i]),(t('es_ft')[d.L[i][6]]||'')+(d.L[i][7]?' · '+t('es_vc',{n:d.L[i][7]}):''),`<span class="dx-gl sm">${ic('pin')}</span>`)).join('')}</div>`));
    if(Ev.length)out.push(sec(t('es_r_events'),`<div class="es-list">${Ev.map(i=>row(`data-es="e" data-i="${i}"`,en(d.E[i]),yrC(d.E[i][3])||t('es_per')[d.E[i][8]],`<span class="dx-gl sm">${ic('time')}</span>`)).join('')}</div>`))}
  const C=A.cur();if(C){const l=A.cuL();const cs=(p?curForRef(C,p.b,p.ch,p.vs&&p.vs[0],p.vs&&p.vs[p.vs.length-1]):A.curSearch(q)).slice(0,4);
    if(cs.length)out.push(sec(t('es_r_cur'),`<div class="cu-list">${cs.map(e=>`<button class="cu-item" data-es="curid" data-id="${e.id}"><span class="cu-q">${esc(e.q[l])}</span>${!A.curFree(e.id)?`<span class="cu-lock">Premium</span>`:''}${ic('next')}</button>`).join('')}</div>`))}
  if(!p){const pr=A.preg()?A.pregSearch(q).slice(0,3):[];const Pr=A.preg();
    out.push(sec(t('es_r_dic'),`${pr.length?`<div class="es-list">${pr.map(i=>row(`data-es="dicp" data-i="${i}"`,PT()?Pr.e[i][0]:Pr.e[i][1],t('dx_preg'),`<span class="dx-gl sm">${ic('dict')}</span>`)).join('')}</div>`:''}<button class="btn ghost block" data-es="dicq">${ic('search')}${esc(t('es_r_dic_b',{q}))}</button>`))}
  box.innerHTML=out.length?out.join(''):`<div class="empty"><p style="margin:0">${esc(t('es_none'))}</p></div>`}
function curForRef(C,b,c,v1,v2){return C.e.filter(e=>(e.r||[]).some(r=>{const m=String(r).match(/^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$/);if(!m||+m[1]!==b||+m[2]!==c)return false;if(!v1)return true;const a=+m[3],z=m[4]?+m[4]:a;return a<=(v2||v1)&&z>=v1}))}

/* ---------- Estudo da passagem ---------- */
function openPsg(b,c,v1,v2){ES.ref={b:+b,c:+c,v1:v1?+v1:null,v2:v2?+v2:(v1?+v1:null)};histAdd({k:'psg',b:ES.ref.b,c:ES.ref.c,v1:ES.ref.v1,v2:ES.ref.v2});A.track&&A.track('estudo');A.go('psg')}
function psgHtml(){if(!ES.ref){const s=A.bibleSel();ES.ref={b:s.b,c:s.c,v1:null,v2:null}}const R=ES.ref;const r=refOf(R.b,R.c,R.v1,R.v2);
  return`${crumb()}<div class="es-top"><span class="lbl es-k">${ic('study')}${esc(t('et_psg'))}</span><h1 class="h serif es-ref">${esc(r)}</h1></div>
  <form class="search es-search" data-es-form="ref" role="search">${ic('search')}<input id="esRef" type="search" placeholder="${esc(t('es_ref_ph'))}" autocomplete="off" enterkeyhint="go" aria-label="${esc(t('es_ref_ph'))}"></form>
  <div class="row es-acts"><button class="btn sm ghost" data-es="bible" data-b="${R.b}" data-c="${R.c}"${R.v1?` data-v1="${R.v1}" data-v2="${R.v2}"`:''}>${ic('bible')}${esc(t('es_open_b'))}</button><button class="btn sm ghost" data-es="cmp">${ic('lang')}${esc(t('es_cmp'))}</button><button class="btn sm gold" data-es="serm">${ic('plus')}${esc(t('es_serm'))}</button></div>
  <div id="esPsg">${loading()}</div>
  <div class="row es-pn"><button class="btn sm ghost" data-es="pc" data-d="-1">${ic('back')}${esc(t('es_prev'))}</button><button class="btn sm ghost" data-es="pc" data-d="1">${esc(t('es_next'))}${ic('next')}</button></div>
  <p class="sub es-src">${esc(t('es_src'))}</p>`}
const PS={};
function perOf(d,y){if(y==null)return null;let p=null;for(const e of d.E){const v=parseInt(e[3],10);if(isNaN(v))continue;if(v<=y)p=e[8];else break}return p}
const NT={t:0,fn:null};
async function psgAfter(){if(NT.fn){clearTimeout(NT.t);NT.fn()}const i=$('#esRef');if(i)i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const p=esParse(i.value);if(!p){toast(t('es_bad'));return}openPsg(p.b,p.ch,p.vs&&p.vs[0],p.vs&&p.vs[p.vs.length-1])}};
  const R=ES.ref,key=JSON.stringify(R),host=$('#esPsg');if(!host)return;
  let d,bk,LV,EV,PSN;try{[d,bk,,LV,EV,PSN]=await Promise.all([idx(),book(R.b),A.loadBible(L()).catch(()=>null).then(()=>vNeed(R.b,R.c)),contOk('livros'),contOk('eventos'),contOk('pessoas')])}catch(e){if(host.isConnected)host.innerHTML=errBox();return}
  if(!host.isConnected||JSON.stringify(ES.ref)!==key)return;
  const ch=bk[String(R.c)]||{v:[]};const rows=ch.v.filter(v=>!R.v1||(v[0]>=R.v1&&v[0]<=R.v2));
  const cnt=(k)=>{const m=new Map();rows.forEach(v=>v[k].forEach(i=>m.set(i,(m.get(i)||0)+1)));return[...m.entries()]};
  const people=cnt(2).sort((a,b)=>b[1]-a[1]||d.P[b[0]][7]-d.P[a[0]][7]).map(x=>x[0]);
  const places=cnt(3).sort((a,b)=>b[1]-a[1]||d.L[b[0]][7]-d.L[a[0]][7]).map(x=>x[0]);
  const evs=cnt(4).map(x=>x[0]).sort((a,b)=>a-b);
  PS.cur={R,people,places,evs,words:[]};
  // texto
  const vs=R.v1?range(R.v1,R.v2):range(1,Math.min(3,ch.v.length||3));const txRef=A.refName(R.b,R.c,vs,L());const tx=vText(R.b,R.c,vs);
  const more=(id,arr,max,fn)=>arr.slice(0,ES.more[id]?999:max).map(fn).join('')+(arr.length>max&&!ES.more[id]?`<button class="es-chip2 es-more" data-es="more" data-id="${id}">${esc(t('es_all',{n:arr.length}))}</button>`:'');
  const evRow=i=>{const e=d.E[i];return row(`data-es="e" data-i="${i}"`,en(e),yrC(e[3])||t('es_per')[e[8]],`<span class="dx-gl sm">${ic('time')}</span>`)};
  const era0=evs.length?yr(d.E[evs[0]][3]):'';
  // contexto do livro, do bloco e do período (conteúdo de estudo do Meu Púlpito)
  const BI=LV&&LV[R.b],bi=lg(BI),secs=BI?BI.sec:[];const k=secs.findIndex(x=>R.c>=x[0]&&R.c<=x[1]);
  const S=k>=0?secs[k]:null,Sp=k>0?secs[k-1]:null,Sn=k>=0&&k<secs.length-1?secs[k+1]:null;
  const per=evs.length?d.E[evs[0]][8]:perOf(d,ch.y);const pc=EV&&per!=null?lg(EV.per[per]):null;
  const sT=x=>PT()?x[2]:x[3],sS=x=>PT()?x[4]:x[5],sC=x=>x[0]===x[1]?t('es_ch1',{a:x[0]}):t('es_chs',{a:x[0],z:x[1]});
  const secRow=(lbl,x,cur)=>x?`<button class="es-lit${cur?' on':''}" data-es="psg" data-b="${R.b}" data-c="${x[0]}"><span class="lbl">${esc(lbl)}</span><b>${esc(sT(x))} <small>${esc(sC(x))}</small></b><span>${esc(sS(x))}</span></button>`:'';
  const evCtx=EV?evs.map(j=>[j,lg(EV.ev[d.E[j][0]])]).filter(x=>x[1]).slice(0,3):[];
  const lesP=PSN?people.filter(j=>PSN[d.P[j][0]]).slice(0,2).map(j=>[j,lg(PSN[d.P[j][0]])]):[];
  PS.cur.ctx={bi,S,pc,lesP};
  const dl=(l,v)=>v?`<div><dt>${esc(l)}</dt><dd>${linkRefs(v)}</dd></div>`:'';
  // B2: Estudo guiado em 3 etapas. As seções são as mesmas de antes, só reorganizadas.
  const vsK=R.v1?range(R.v1,R.v2):null;const nt=A.studyNote?A.studyNote(R.b,R.c,vsK):null;
  const step=(n,id,body)=>`<section class="es-step" id="esSt${n}" aria-labelledby="esStH${n}"><header class="es-stp" id="esStH${n}"><span class="es-stn">${n}</span><span class="es-stt"><b>${esc(t('es_st'+n))}</b><small>${esc(t('es_st'+n+'d'))}</small></span></header><div class="es-step-b">${body}</div></section>`;
  host.innerHTML=
    `<nav class="es-steps" aria-label="${esc(t('es_steps'))}">${[1,2,3].map(n=>`<button class="chip" data-es="step" data-n="${n}"><span class="es-stn sm">${n}</span>${esc(t('es_st'+n))}</button>`).join('')}</nav>`
   +step(1,'obs',
    sec(t('es_s_text'),tx?`<blockquote class="es-q"><span>${esc(tx)}${!R.v1&&ch.v.length>3?' …':''}</span><small>${esc(txRef)}</small></blockquote>`:`<p class="sub">${esc(t('es_nodata'))}</p>`)
   +((ms=>ms.length?sec(t('sr_t'),A.sermRowsHtml(ms,4),'esMy'):'')(A.sermonsFor?A.sermonsFor(R.b,R.c,vsK):[]))
   +sec(t('es_s_people'),people.length?`<div class="es-chips">${more('p',people,16,i=>chip('p',i,pn(d.P[i]),''))}</div>`:`<p class="sub" style="margin:0">${esc(t('es_nodata'))}</p>`)
   +sec(t('es_s_maps'),`<div id="esMaps"></div>${places.length?`<div class="es-chips">${more('l',places,16,i=>chip('l',i,pn(d.L[i]),t('es_ft')[d.L[i][6]]||''))}</div>`:`<p class="sub" style="margin:0">${esc(t('es_nodata'))}</p>`}<button class="btn gold block es-mapbtn" data-es="mapr">${ic('map')}${esc(t('es_map_psg'))}</button>`)
   +sec(t('es_s_events'),`${era0?`<p class="es-era">${ic('time')}${esc(t('es_era',{y:era0}))} · ${esc(t('es_per')[d.E[evs[0]][8]])}</p>`:''}${evs.length?`<div class="es-list">${more('e',evs,5,evRow)}</div>`:`<p class="sub" style="margin:0">${esc(t('es_nodata'))}</p>`}${evs.length?`<p class="dx-sm">${esc(t('es_dates_n'))}</p>`:''}`)
   +sec(t('es_s_words'),`<div id="esWords">${loading()}</div>`))
   +step(2,'int',
    (bi?sec(t('es_s_ctx'),`<dl class="es-dl">${dl(t('es_author'),bi.a)}${dl(t('es_dest'),bi.d)}${dl(t('es_bdate'),bi.dt)}</dl>${dvBox(bi.dv)}<p class="sd-p">${linkRefs(bi.ctx)}</p>${pc?`<p class="sd-p"><b>${esc(t('es_period'))}: ${esc(pc.t)}.</b> ${linkRefs(pc.ctx)}</p>`:''}<button class="lnk" data-es="book" data-b="${R.b}">${esc(t('es_book_intro'))} ›</button>`):'')
   +(S?sec(t('es_s_lit'),`<div class="es-lits">${secRow(t('es_before'),Sp)}${secRow(t('es_here'),S,1)}${secRow(t('es_after'),Sn)}</div>`):'')
   +(bi?sec(t('es_s_mean'),`${S?`<p class="sd-p"><b>${esc(t('es_mean_sec'))}:</b> ${linkRefs(sS(S))}</p>`:''}${evCtx.map(([j,c])=>`<p class="sd-p"><b>${esc(en(d.E[j]))}:</b> ${linkRefs(c.ctx)}</p>`).join('')}<p class="sd-p"><b>${esc(t('es_mean_book'))}:</b> ${linkRefs(bi.msg)}</p><p class="dx-sm">${esc(t('es_mean_n'))}</p>`):'')
   +`<div id="esXr"></div><div id="esCur"></div>`+(!bi&&!S?`<p class="sub" style="margin:0">${esc(t('es_nodata'))}</p>`:''))
   +step(3,'app',
    (bi&&bi.ap||lesP.length?sec(t('es_s_app'),`${bi&&bi.ap?`<span class="lbl">${esc(t('es_app_book'))}</span>${lics(bi.ap)}`:''}${lesP.map(([j,c])=>`<span class="lbl">${esc(pn(d.P[j]))}</span>${lics(c.lic)}`).join('')}`):'')
   +sec(t('es_notes'),`<textarea class="inp es-nt" id="esNt" rows="5" placeholder="${esc(t('es_notes_ph'))}" aria-label="${esc(t('es_notes'))}">${esc(nt?nt.text||'':'')}</textarea><span class="dx-sm es-nt-st" id="esNtSt" aria-live="polite">${nt&&nt.text?esc(t('es_notes_in')):''}</span>`)
   +sec(t('es_mk'),`<p class="sd-p">${esc(t('es_mk_d'))}</p><div class="row es-mk"><button class="btn gold" data-es="mk">${ic('plus')}${esc(t('es_mk'))}</button><button class="btn ghost" data-es="serm2">${ic('doc')}${esc(t('es_serm'))}</button></div>`));
  const ta=$('#esNt',host);if(ta){const save=()=>{NT.fn=null;const rr=refOf(R.b,R.c,R.v1,R.v2);const id=A.saveStudyNote&&A.saveStudyNote(R.b,R.c,vsK,rr,t('es_serm_t',{r:rr}),ta.value);const st=$('#esNtSt');if(st&&id)st.textContent=t('es_notes_ok')};
    ta.addEventListener('input',()=>{clearTimeout(NT.t);NT.fn=save;NT.t=setTimeout(save,700)});ta.addEventListener('blur',()=>{if(NT.fn){clearTimeout(NT.t);save()}})}
  // mapas: Atlas (thread dos Mapas) quando existir
  const mapsBox=$('#esMaps',host);
  atlasReady().then(M=>{if(!M||!mapsBox.isConnected)return mapsBox.innerHTML=`<p class="dx-sm" style="margin:0 0 8px">${esc(t('es_maps_none'))}</p>`;
    return M.lugaresDe({b:R.b,c:R.c,v1:R.v1||null,v2:R.v2||null}).then(r=>{if(!mapsBox.isConnected||!r)return;const ms=r.mapas||[];
      mapsBox.innerHTML=ms.length?`<div class="es-list">${ms.slice(0,6).map(m=>row(`data-es="map" data-id="${esc(m.id)}"`,m.titulo,m.premium&&!A.isPremium()?'Premium':'',`<span class="dx-gl sm">${ic('map')}</span>`)).join('')}</div>`:''}).catch(()=>{})});
  // palavras originais
  wordsPaint(rows,R.b<39?'h':'g');
  // curiosidades e textos relacionados
  A.loadCur().then(C=>{const box=$('#esCur');if(!box)return;const cs=curForRef(C,R.b,R.c,R.v1,R.v2);if(!cs.length)return;const l=A.cuL();
    box.innerHTML=sec(t('es_s_cur'),`<div class="cu-list">${cs.slice(0,6).map(e=>`<button class="cu-item" data-es="curid" data-id="${e.id}"><span class="cu-q">${esc(e.q[l])}</span>${!A.curFree(e.id)?`<span class="cu-lock">Premium</span>`:''}${ic('next')}</button>`).join('')}</div>`)}).catch(()=>{});
  A.xrLoad(R.b).then(()=>{const box=$('#esXr');if(!box)return;const seen=new Set(),L2=[];const vv=R.v1?range(R.v1,R.v2):range(1,ch.v.length);
    for(const v of vv){for(const o of A.xrList(R.b,R.c,v).slice(0,2)){const k=o.b+'.'+o.c+'.'+o.vs.join(',');if(!seen.has(k)&&!(o.b===R.b&&o.c===R.c)){seen.add(k);L2.push(o)}}if(L2.length>=6)break}
    if(!L2.length)return;box.innerHTML=sec(t('es_s_xr'),`<div class="xr-list">${A.xrItemsHtml(L2,L(),6)}</div>`);box.onclick=e=>{const it=e.target.closest('[data-xr]');if(it)A.xrGo(it.dataset.xr)}}).catch(()=>{})}
async function wordsPaint(rows,k){const box=$('#esWords');if(!box)return;let d;try{d=await A.lxIdx(k)}catch(e){box.innerHTML=`<p class="sub">${esc(t('es_err'))}</p>`;return}
  if(!box.isConnected)return;const m=new Map();rows.forEach(v=>v[1].forEach(s=>{if(s[0]!==(k==='h'?'H':'G'))return;const n=+s.slice(1);m.set(n,(m.get(n)||0)+1)}));
  const W=[...m.entries()].map(([n,c])=>[n,c,d.by[n]]).filter(x=>x[2]&&!/^N:N/.test(x[2][3]||'')&&x[2][7]<1800&&x[2][7]>0)
    .sort((a,b)=>b[1]-a[1]||a[2][7]-b[2][7]).slice(0,ES.more.w?60:14);
  PS.cur&&(PS.cur.words=W.map(x=>x[2]));
  const lg=e=>(PT()?e[6]||e[5]:e[5]||e[6])||e[4];const he=k==='h';
  box.innerHTML=W.length?`<div class="es-words">${W.map(([n,c,e])=>`<button class="es-w" data-es="word" data-k="${k}" data-n="${n}"><span class="es-wl" ${he?'dir="rtl" lang="he"':'lang="grc"'}>${esc(e[1])}</span><span class="es-wt">${esc(String(e[2]).replace(/\./g,''))} · ${he?'H':'G'}${n}</span><span class="es-wg">${esc(lg(e))}</span></button>`).join('')}</div>${m.size>14&&!ES.more.w?`<button class="lnk" data-es="more" data-id="w">${esc(t('es_all',{n:Math.min(60,m.size)}))}</button>`:''}<p class="dx-sm">${esc(t('es_words_n'))}</p>`:`<p class="sub" style="margin:0">${esc(t('es_nodata'))}</p>`}

/* «Levar para o sermão»: resumo em HTML simples, num sermão novo ou existente */
function psgSermon(){const c=PS.cur;if(!c||!IX)return;const r=refOf(c.R.b,c.R.c,c.R.v1,c.R.v2);const d=IX;const P=[];
  P.push(`<h2>${esc(t('es_serm_t',{r}))}</h2>`);const X=c.ctx||{};
  if(X.bi)P.push(`<p><b>${esc(t('es_s_ctx'))}:</b> ${esc(X.bi.ctx)}</p>`);
  if(X.S)P.push(`<p><b>${esc(t('es_mean_sec'))}:</b> ${esc(PT()?X.S[4]:X.S[5])}</p>`);
  if(c.people.length)P.push(`<p><b>${esc(t('es_s_people'))}:</b> ${esc(c.people.slice(0,12).map(i=>pn(d.P[i])).join(', '))}</p>`);
  if(c.places.length)P.push(`<p><b>${esc(t('es_r_places'))}:</b> ${esc(c.places.slice(0,12).map(i=>pn(d.L[i])).join(', '))}</p>`);
  if(c.evs.length){const y=yrC(d.E[c.evs[0]][3]);P.push(`<p><b>${esc(t('es_evs'))}:</b> ${esc(c.evs.slice(0,6).map(i=>en(d.E[i])).join('; '))}${y?` (${esc(y)})`:''}</p>`)}
  if(c.words.length)P.push(`<p><b>${esc(t('es_s_words'))}:</b> ${esc(c.words.slice(0,8).map(e=>`${e[1]} (${String(e[2]).replace(/\./g,'')}) — ${(PT()?e[6]||e[5]:e[5]||e[6])||e[4]}`).join('; '))}</p>`);
  const ap=[...(X.bi&&X.bi.ap||[]),...(X.lesP||[]).flatMap(x=>x[1].lic||[])].slice(0,5);
  if(ap.length)P.push(`<p><b>${esc(t('es_s_app'))}:</b></p><ul>${ap.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
  const html=P.join('');A.chooseSermon(id=>A.insertHtmlInto(id,html))}

/* B2: «Criar sermão com este estudo»: sermão NOVO com Texto base, Introdução, pontos e Aplicação.
   O estudo e os outros sermões não mudam; o pastor edita tudo depois no Editor. */
function psgMake(){const c=PS.cur;if(!c||!IX||!A.newSermonHtml)return;if(NT.fn){clearTimeout(NT.t);NT.fn()}
  const R=c.R,d=IX,X=c.ctx||{},r=refOf(R.b,R.c,R.v1,R.v2);const sT=x=>PT()?x[2]:x[3],sS=x=>PT()?x[4]:x[5];
  const cut=(x,n)=>{x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n)return x;const k=x.lastIndexOf('. ',n);return k>80?x.slice(0,k+1):x.slice(0,n).replace(/\s+\S*$/,'')+'…'};
  const P=[`<h1>${esc(X.S?sT(X.S):t('es_serm_t',{r}))}</h1>`,`<blockquote data-ref="${esc(r)}"></blockquote>`];
  P.push(`<h2>${esc(t('es_mk_intro'))}</h2><p>${esc(X.bi?cut(X.bi.ctx,320):t('es_mk_intro_p',{r}))}</p>`);
  const obs=[];if(c.people.length)obs.push(`<p><b>${esc(t('es_s_people'))}:</b> ${esc(c.people.slice(0,8).map(i=>pn(d.P[i])).join(', '))}</p>`);
  if(c.places.length)obs.push(`<p><b>${esc(t('es_r_places'))}:</b> ${esc(c.places.slice(0,8).map(i=>pn(d.L[i])).join(', '))}</p>`);
  if(c.evs.length)obs.push(`<p><b>${esc(t('es_evs'))}:</b> ${esc(c.evs.slice(0,4).map(i=>en(d.E[i])).join('; '))}</p>`);
  if(c.words.length)obs.push(`<p><b>${esc(t('es_s_words'))}:</b> ${esc(c.words.slice(0,5).map(e=>`${e[1]} (${String(e[2]).replace(/\./g,'')}) — ${(PT()?e[6]||e[5]:e[5]||e[6])||e[4]}`).join('; '))}</p>`);
  P.push(`<h2>1. ${esc(t('es_st1d'))}</h2>${obs.join('')||'<p><br></p>'}`);
  P.push(`<h2>2. ${esc(t('es_st2d'))}</h2>${X.S?`<p>${esc(sS(X.S))}</p>`:''}${X.pc?`<p>${esc(cut(X.pc.ctx,260))}</p>`:''}${!X.S&&!X.pc?'<p><br></p>':''}`);
  const ap=[...(X.bi&&X.bi.ap||[]),...(X.lesP||[]).flatMap(x=>x[1].lic||[])].slice(0,4);const ta=$('#esNt');const mine=(ta?ta.value:'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
  P.push(`<h2>${esc(t('es_mk_app'))}</h2>${ap.length?`<ul>${ap.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${mine.map(x=>`<p>${esc(x)}</p>`).join('')}${!ap.length&&!mine.length?'<p><br></p>':''}`);
  A.newSermonHtml(P.join(''))}

/* ---------- fichas ---------- */
const sheet=(kind,title,body)=>openSheet(`<div class="dx-entry es-sheet"><div class="sd-head"><span class="sd-num">${esc(kind)}</span><button class="iconbtn" style="margin-left:auto" data-es="close" aria-label="${esc(t('close'))}">${ic('x')}</button></div><h3 class="sd-name">${esc(title)}</h3>${body}</div>`,{cls:'tall'});
const dsec=(title,body)=>`<section class="dx-sec"><h4>${esc(title)}</h4>${body}</section>`;
const chRefs=arr=>`<div class="sd-es">${arr.map(k=>{const r=chRef(k);return`<button class="tag eref" data-es="psg" data-b="${r.b}" data-c="${r.c}"${r.v1?` data-v1="${r.v1}" data-v2="${r.v2}"`:''}>${esc(r.lbl)}</button>`}).join('')}</div>`;
const bkSum=arr=>{const m=new Map();arr.forEach(k=>{const b=+k.split('.')[0];m.set(b,(m.get(b)||0)+1)});return[...m.keys()].sort((a,b)=>a-b).map(b=>books()[b]).join(' · ')};
/* referências citadas nos textos viram botões que abrem o Estudo da passagem */
const RX_REF=/(^|[(;]\s?|\s)((?:[1-3]\s?)?[A-ZÁÉÍÓÚÂÊÔ][a-záéíóúâêôãõç]{0,8}\s\d+(?::\d+(?:-\d+)?)?)/g;
function linkRefs(txt){return esc(txt).replace(RX_REF,(all,pre,ref)=>{const lead=pre.trim();if(!/:/.test(ref)&&!/[(;]/.test(lead))return all;
  const p=esParse(ref);if(!p)return all;const v1=p.vs&&p.vs[0],v2=p.vs&&p.vs[p.vs.length-1];
  return`${pre}<button class="es-rl" data-es="psg" data-b="${p.b}" data-c="${p.ch}"${v1?` data-v1="${v1}" data-v2="${v2}"`:''}>${ref}</button>`})}
const paras=s=>String(s||'').split(/\n+/).filter(Boolean).map(x=>`<p class="sd-p">${linkRefs(x)}</p>`).join('');
const lics=a=>`<ul class="es-lic">${(a||[]).map(x=>`<li>${linkRefs(x)}</li>`).join('')}</ul>`;
const dvBox=s=>s?`<div class="es-dv"><b>${esc(t('es_dv'))}</b><span>${linkRefs(s)}</span></div>`:'';
const evRef=e=>{const m=String(e[7]).match(/^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$/);return m?{b:+m[1],c:+m[2],v1:+m[3],v2:+(m[4]||m[3])}:null};
const evLbl=(d,j)=>{const e=d.E[j];return yrC(e[3])||t('es_per')[e[8]]};
const nameList=(arr,max)=>{const a=arr.slice(0,max);return a.length>1?a.slice(0,-1).join(', ')+(PT()?' e ':' y ')+a[a.length-1]:a.join('')};
/* fichas abertas: guardadas para «Levar para o sermão» e para o mapa */
const FX={};
/* resumo automático, quando o personagem não tem biografia escrita */
function autoBio(d,i){const p=d.P[i],nm=pn(p);const out=[];
  const bk={};(p[15]||[]).forEach(k=>{const b=+k.split('.')[0];bk[b]=(bk[b]||0)+1});const bs=Object.keys(bk).sort((a,b)=>bk[b]-bk[a]).slice(0,3).map(b=>books()[b]);
  if(p[7])out.push(t('es_auto1',{n:nm,v:p[7],c:p[16]||0,l:nameList(bs,3)}));
  const fam=[...(p[9]||[]),...(p[10]||[]),...(p[11]||[]),...(p[12]||[])].slice(0,6).map(j=>pn(d.P[j]));
  if(fam.length)out.push(t('es_auto4',{f:fam.join(', ')}));
  const evs=d.E.map((e,j)=>[e,j]).filter(([e])=>e[5].includes(i));
  if(evs.length)out.push(t('es_auto2',{k:evs.length,e:evs.slice(0,4).map(([e])=>en(e)).join('; ')}));
  if(p[17]&&p[17].length)out.push(t('es_auto3',{l:nameList(p[17].slice(0,5).map(j=>pn(d.L[j])),5)}));
  return out.join(' ')}
/* trajetória: lugares dos acontecimentos em ordem cronológica e, depois, os lugares citados com a pessoa */
function kmL(a,b){if(a[4]==null||b[4]==null)return 1e9;const r=Math.PI/180,dl=(b[4]-a[4])*r,dn=(b[5]-a[5])*r;const h=Math.sin(dl/2)**2+Math.cos(a[4]*r)*Math.cos(b[4]*r)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.sqrt(h))}
/* trajetória: lugares dos acontecimentos em ordem cronológica e, depois, os lugares citados com a pessoa.
   Sem repetição: o mesmo nome ou o mesmo ponto (menos de 2 km) entra uma vez só. Cada etapa guarda o primeiro acontecimento no lugar. */
function trajetoria(d,i){const out=[],ev={},vv={};
  const add=(j,e,v)=>{const A0=d.L[j];if(!A0||A0[4]==null)return;const nm=norm(pn(A0));
    // volta registrada no texto (ex.: Jesus em Jerusalém na última semana): nova etapa, se não for a anterior
    const rv=e!=null&&d.E[e][12]&&d.E[e][12][i];if(rv&&rv.includes(j)&&out[out.length-1]!==j){const k=out.length;out.push(j);out.rv=out.rv||{};out.rv[k]={e,v};return}
    // uma região usada como etapa (ex.: Itália) não absorve a cidade que fica no mesmo ponto (Roma)
    const k=out.find(k=>{if(k===j)return true;if((d.L[k][6]==='Region')!==(A0[6]==='Region'))return false;const km=kmL(A0,d.L[k]);return km<2||(norm(pn(d.L[k]))===nm&&km<50)});if(k!=null){
      // mesmo ponto: fica a cidade (Siquém), não o marco ao lado (carvalho de Moré)
      if(k!==j&&A0[6]==='City'&&d.L[k][6]!=='City'&&ev[k]===e){const n=out.indexOf(k);out[n]=j;ev[j]=ev[k]!=null?ev[k]:e;vv[j]=v||vv[k];delete ev[k];delete vv[k];return}
      if(e!=null&&ev[k]==null){ev[k]=e;vv[k]=v}return}out.push(j);if(e!=null){ev[j]=e;vv[j]=v}};
  // etapas numeradas só com pontos concretos (cidades, montes, marcos); regiões, mares e ilhas vão para «outros lugares»
  const ponto=j=>!/^(Region|Water|Island)$/.test(d.L[j][6]||'');const reg=[];
  const yN=e=>{const y=parseInt(e[3],10);return isNaN(y)?1e9:y};
  d.E.map((e,ei)=>[e,ei]).sort((a,b)=>yN(a[0])-yN(b[0])||a[1]-b[1]).forEach(([e,ei])=>{if(!e[5].includes(i))return;const xl=(e[10]&&e[10][i])||[];const vs=e[11]||[];
    const inT=e[6].map((j,n)=>[j,vs[n]||0,n]).filter(([j,,n])=>(e[9]==null||n<e[9])&&!xl.includes(j));const pts=inT.filter(([j])=>ponto(j));
    // se o acontecimento só cita uma região (ex.: «Abraão vai ao Egito»), a região vira a etapa
    (pts.length?pts:inT.filter(([j])=>d.L[j][6]==='Region').slice(0,1)).forEach(([j,v])=>add(j,ei,v));e[6].forEach(j=>{if(!xl.includes(j))reg.push(j)})});
  const nEv=out.length;reg.forEach(j=>add(j,null));(d.P[i][17]||[]).forEach(j=>{if(out.length<nEv+12)add(j,null)});
  out.ev=ev;out.vv=vv;out.nEv=nEv;return out}
const ROTAS={abraham_58:['abraao'],moses_2108:['exodo'],jesus_905:['jesus-ministerio'],paul_2479:['paulo-1','paulo-2','paulo-roma']};
/* referência de uma etapa: o versículo em que o lugar aparece; sem ele, o trecho do acontecimento */
function stRef(d,tr,j){const e=d.E[tr.ev[j]],R=evRef(e),v=tr.vv[j];return R&&v?{b:R.b,c:R.c,v1:v,v2:v}:R}
/* roteiro conferido versículo a versículo (pessoas.json «it»), em fases; os demais lugares citados vêm da lista automática */
const rgRef=s=>{const m=String(s).match(/^(\d+)\.(\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?$/);if(!m)return null;const c2=m[4]?+m[4]:+m[2];
  return c2!==+m[2]?{b:+m[1],c:+m[2],v1:+m[3],v2:0,c2,v3:+m[5]}:{b:+m[1],c:+m[2],v1:+m[3],v2:+(m[5]||m[3])}};
function curTraj(d,it,tr0){const L={};d.L.forEach((l,j)=>L[l[0]]=j);const PT_=PT();const cur=[],ph=[];
  it.forEach((f,k)=>{const R=rgRef(f[2]);ph.push({k,t:PT_?f[0]:f[1],a:PT_?f[3]:f[4],n:PT_?f[5]:f[6],R});
    f[7].forEach(([id,r,m])=>{const j=L[id];if(j==null)return;cur.push({j,R:rgRef(r),g:k,lg:m==='l'})})});
  const used=new Set(cur.map(x=>x.j));const ot=[];tr0.slice(tr0.nEv).forEach(j=>{if(!used.has(j)&&ot.length<12)ot.push(j)});
  return{cur,ph,ot}}
/* etapas normalizadas: [{j, R, g (grupo), lg (passou ao largo)}] + cabeçalhos de grupo */
function stopsOf(d,tr){if(tr.cur)return tr.cur;return tr.slice(0,tr.nEv).map((j,n)=>{const r=tr.rv&&tr.rv[n];
  if(r){const R=evRef(d.E[r.e]);return{j,R:R&&r.v?{b:R.b,c:R.c,v1:r.v,v2:r.v}:R,g:r.e}}return{j,R:stRef(d,tr,j),g:tr.ev[j]}})}
function grpOf(d,tr,g){if(tr.ph){const f=tr.ph[g];return{t:f.t,a:f.a,R:f.R,n:f.n}}const e=d.E[g];return{t:en(e),a:yrC(e[3])||t('es_per')[e[8]],R:evRef(e),ei:g}}
const rlR=R=>!R?'':R.c2?refOf(R.b,R.c,R.v1,0)+'–'+R.c2+':'+R.v3:refOf(R.b,R.c,R.v1,R.v2);
/* etapas agrupadas por acontecimento (ou fase): o grupo aparece uma vez, e cada lugar traz o próprio versículo */
function stopsHtml(d,tr){const st=stopsOf(d,tr),ot=tr.cur?tr.ot:tr.slice(tr.nEv,tr.nEv+12),fases=!!tr.ph;let last=null,k=0;
  const rl=R=>R?`<button class="es-rl" data-es="psg" data-b="${R.b}" data-c="${R.c}" data-v1="${R.v1}" data-v2="${R.c2?0:R.v2}">${esc(rlR(R))}</button>`:'';
  const li=(x,n)=>{const G=grpOf(d,tr,x.g);const tag=st.length>1&&n===0?t('es_start'):st.length>1&&n===st.length-1?t('es_end'):'';
    let hd='';if(x.g!==last){k=0;const nm=fases?st.filter(y=>y.g===x.g).length:0;
      hd=`<li class="es-stg">${G.ei!=null?`<button class="lnk es-ste" data-es="e" data-i="${G.ei}">${esc(G.t)}</button>`:`<b class="es-ste">${esc(G.t)}</b>`}<span class="dx-sm">${esc(G.a||'')}${G.R?` · ${rl(G.R)}`:''}</span>`
        +(G.n?`<span class="dx-sm es-stgn">${linkRefs(G.n)}</span>`:'')+(fases&&nm>1?`<button class="btn sm ghost es-stgm" data-es="mapf" data-g="${x.g}">${ic('map')}${esc(t('es_fase_b',{n:nm}))}</button>`:'')+`</li>`}
    last=x.g;k++;const S=x.R,R=G.R,own=S&&(!R||S.v1!==R.v1||S.v2!==R.v2||S.c!==R.c);
    return hd+`<li class="es-stop"><span class="es-stn" aria-hidden="true">${fases?k:n+1}</span><div class="es-stb"><div class="es-sth"><button class="lnk" data-es="l" data-i="${x.j}">${esc(pn(d.L[x.j]))}</button>${tag?`<span class="es-stt">${esc(tag)}</span>`:''}${x.lg?`<span class="es-stt es-stl">${esc(t('es_largo'))}</span>`:''}</div>${own?`<span class="dx-sm">${rl(S)}</span>`:''}</div></li>`};
  return(st.length?`<h3 class="es-h3">${esc(t('es_stops'))}</h3><ol class="es-stops">${st.map(li).join('')}</ol><p class="dx-sm">${esc(t(fases?'es_stops_f':'es_stops_n'))}</p>`:'')
   +(ot.length?`${st.length?`<h3 class="es-h3">${esc(t('es_others'))}</h3>`:''}<div class="es-chips">${ot.map(j=>chip('l',j,pn(d.L[j]),t('es_ft')[d.L[j][6]]||'')).join('')}</div>`:'')}
function trajPayload(d,f,g){const tr=f.traj;const st=stopsOf(d,tr).filter(x=>g==null||x.g===g);
  return st.map((x,n)=>{const G=grpOf(d,tr,x.g),R=x.R;
  return{lugar:lugarObj(d.L[x.j]),etapa:n+1,titulo:(G.t||'')+(x.lg?' ('+t('es_largo')+')':''),ref:R?rlR(R):'',ano:G.a||''}})}
async function openPerson(i){const d=await idx();const p=d.P[i];if(!p)return;i=+i;histAdd({k:'p',i});
  const [PS2,EV]=await Promise.all([contOk('pessoas'),contOk('eventos')]);const c=PS2&&lg(PS2[p[0]]);
  const fam=[[t('es_father'),p[9]],[t('es_mother'),p[10]],[t('es_spouse'),p[11]],[t('es_children'),p[12]],[t('es_sib'),p[13]]].filter(x=>x[1]&&x[1].length);
  const evs=d.E.map((e,j)=>[e,j]).filter(([e])=>e[5].includes(i)).map(x=>x[1]);const nm=pn(p);
  const life=era(p[5],p[6]),act=p[18]&&p[18].length?era(p[18][0],p[18][1]):'';
  const per=evs.length?d.E[evs[0]][8]:null;const pc=per!=null&&EV?lg(EV.per[per]):null;
  const tr0=trajetoria(d,i),it=PS2&&PS2[p[0]]&&PS2[p[0]].it;const traj=it?curTraj(d,it,tr0):tr0;FX.p={i,nm,c,traj};
  sheet(t('et_people'),nm,
    (p[14]?`<p class="sub" style="margin:0">${esc(t('es_also'))}: ${esc(p[14].split(',').join(', '))}</p>`:'')
   +dsec(t('es_bio'),c?paras(c.bio):`<p class="sd-p">${esc(autoBio(d,i))}</p><p class="dx-sm">${esc(t('es_bio_auto'))}</p>`)
   +(life||act?dsec(t('es_time'),`<p class="sd-p">${esc(life?t('es_life')+': '+life:t('es_active')+': '+act)}${pc?` · ${esc(pc.t)}`:''}</p><p class="dx-sm">${esc(t('es_dates_n'))}</p>`):'')
   +(c&&c.ctx||pc?dsec(t('es_ctxh'),(c&&c.ctx?paras(c.ctx):'')+(pc&&!c?`<p class="sd-p">${linkRefs(pc.ctx)}</p>`:'')):'')
   +(fam.length?dsec(t('es_fam'),fam.map(([l,ids])=>`<div class="es-fam"><span class="lbl">${esc(l)}</span><div class="es-chips">${ids.slice(0,14).map(j=>chip('p',j,pn(d.P[j]),'')).join('')}</div></div>`).join('')):'')
   +(evs.length?dsec(t('es_main_ev'),`<div class="es-list">${evs.slice(0,12).map(j=>row(`data-es="e" data-i="${j}"`,en(d.E[j]),evLbl(d,j))).join('')}</div>`):'')
   +((traj.cur?traj.cur.length:traj.length)?dsec(t('es_places_life'),stopsHtml(d,traj)+`<button class="btn gold block" data-es="mapp">${ic('map')}${esc(t('es_traj_b'))}</button>`+(ROTAS[p[0]]?`<p class="dx-sm" style="margin:4px 0 0">${esc(t('es_rotas_n'))}</p><div class="es-sheet-acts">${ROTAS[p[0]].map(m=>`<button class="btn sm ghost" data-es="mapr2" data-m="${m}">${ic('map')}${esc(t('es_rota_'+m.replace(/-/g,'_')))}</button>`).join('')}</div>`:'')):'')
   +(p[15]&&p[15].length?dsec(t('es_refs'),`<p class="sd-p" style="margin:0"><b>${esc(t('es_books'))}:</b> ${esc(bkSum(p[15]))}</p><p class="dx-sm" style="margin-top:0">${esc(t('es_where_n',{n:p[16]}))}</p>${chRefs(p[15])}`):'')
   +(c&&c.lic?dsec(t('es_lic'),lics(c.lic)):'')
   +`<div class="es-sheet-acts"><button class="btn ghost block" data-es="sermp">${ic('plus')}${esc(t('es_serm_p'))}</button>${p[8]?`<button class="btn ghost block" data-es="art" data-id="${esc(p[8])}">${ic('dict')}${esc(t('es_art'))}</button>`:''}</div>`
   +`<p class="dx-src">${esc(c?t('es_src2'):t('es_src'))}</p>`)}
function personSermon(){const f=FX.p;if(!f||!IX)return;const d=IX,p=d.P[f.i];const P=[`<h2>${esc(t('es_serm_pt',{n:f.nm}))}</h2>`];
  P.push(`<p>${esc(f.c?f.c.bio:autoBio(d,f.i))}</p>`);
  if(f.c&&f.c.lic)P.push(`<p><b>${esc(t('es_lic'))}:</b></p><ul>${f.c.lic.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);
  if(p[15]&&p[15].length)P.push(`<p><b>${esc(t('es_refs'))}:</b> ${esc(p[15].map(k=>chRef(k).lbl).join('; '))}</p>`);
  A.chooseSermon(id=>A.insertHtmlInto(id,P.join('')))}
async function openPlace(i){const d=await idx();const p=d.L[i];if(!p)return;histAdd({k:'l',i:+i});
  const evs=d.E.map((e,j)=>[e,j]).filter(([e])=>e[6].includes(+i)).map(x=>x[1]);
  sheet(t('et_places'),pn(p),
    dsec(t('es_type'),`<p class="sd-p">${esc(t('es_ft')[p[6]]||'—')}</p>`)
   +(p[4]!=null?`<button class="btn gold block" data-es="mapl" data-i="${i}">${ic('map')}${esc(t('es_open_atlas'))}</button>`:'')
   +(evs.length?dsec(t('es_evs'),`<div class="es-list">${evs.slice(0,10).map(j=>row(`data-es="e" data-i="${j}"`,en(d.E[j]),evLbl(d,j))).join('')}</div>`):'')
   +(p[9]&&p[9].length?dsec(t('es_where'),`<p class="dx-sm" style="margin-top:0">${esc(t('es_where_n',{n:p[10]}))}</p>${chRefs(p[9])}`):'')
   +(p[8]?`<button class="btn ghost block" data-es="art" data-id="${esc(p[8])}">${ic('dict')}${esc(t('es_art'))}</button>`:'')
   +`<p class="dx-src">${esc(t('es_src'))}</p>`)}
async function openEvent(i){const d=await idx();i=+i;const e=d.E[i];if(!e)return;histAdd({k:'e',i});
  const EV=await contOk('eventos');const c=EV&&EV.ev[e[0]],cc=lg(c),pc=EV?lg(EV.per[e[8]]):null;
  const dv=c&&c.dv?lg(c.dv):(pc&&pc.dv)||'';const R=evRef(e);
  let tx='';if(R){try{await A.loadBible(L())}catch(_){}await vNeed(R.b,R.c);const vs=range(R.v1,Math.min(R.v2,R.v1+4));tx=vText(R.b,R.c,vs)}
  const pl=e[6].filter(j=>d.L[j]&&d.L[j][4]!=null);FX.e={i,c:cc,pc,dv,R,pl};
  const rel=[i-1,i+1].filter(j=>j>=0&&j<d.E.length);
  sheet(t('et_time'),en(e),
    dsec(t('es_date'),`<p class="sd-p">${esc(yrC(e[3])||t('es_nodate'))} · ${esc(t('es_per')[e[8]])}</p>${dvBox(dv)}<p class="dx-sm">${esc(t('es_dates_n'))}</p>`)
   +dsec(t('es_ctx_b'),(cc?paras(cc.ctx):'')+(pc?`<p class="sd-p"><b>${esc(t('es_per_ctx'))}:</b> ${linkRefs(pc.ctx)}</p>`:''))
   +(tx?dsec(t('es_ev_text'),`<blockquote class="es-q"><span>${esc(tx)}${R.v2>R.v1+4?' …':''}</span><small>${esc(refOf(R.b,R.c,R.v1,R.v2))}</small></blockquote>`):'')
   +(e[5].length?dsec(t('es_who'),`<div class="es-chips">${e[5].slice(0,16).map(j=>chip('p',j,pn(d.P[j]),'')).join('')}</div>`):'')
   +dsec(t('es_wherev'),`${e[6].length?`<div class="es-chips">${e[6].slice(0,10).map(j=>chip('l',j,pn(d.L[j]),'')).join('')}</div>`:''}<div class="es-sheet-acts">${pl.length?`<button class="btn gold block" data-es="mape">${ic('map')}${esc(t('es_ev_map'))}</button>`:''}<button class="btn ghost block" data-es="mapper" data-p="${e[8]}">${ic('map')}${esc(t('es_per_map'))}</button></div>`)
   +(R?dsec(t('es_refs'),`<button class="btn gold block" data-es="psg" data-b="${R.b}" data-c="${R.c}" data-v1="${R.v1}" data-v2="${R.v2}">${ic('study')}${esc(t('es_study_psg'))} · ${esc(refOf(R.b,R.c,R.v1,R.v2))}</button>`):'')
   +dsec(t('es_rel_ev'),`<div class="es-list">${rel.map(j=>row(`data-es="e" data-i="${j}"`,(j<i?'‹ ':'')+en(d.E[j])+(j>i?' ›':''),(j<i?t('es_ev_prev'):t('es_ev_next'))+' · '+evLbl(d,j))).join('')}</div>`)
   +`<div class="es-sheet-acts"><button class="btn ghost block" data-es="serme">${ic('plus')}${esc(t('es_serm_p'))}</button></div>`
   +`<p class="dx-src">${esc(cc?t('es_src2'):t('es_src'))}</p>`)}
function eventSermon(){const f=FX.e;if(!f||!IX)return;const e=IX.E[f.i];const P=[`<h2>${esc(t('es_serm_et',{n:en(e)}))}</h2>`];
  const y=yrC(e[3]);if(y)P.push(`<p><b>${esc(t('es_date'))}:</b> ${esc(y)} · ${esc(t('es_per')[e[8]])}${f.dv?` (${esc(f.dv)})`:''}</p>`);
  if(f.c)P.push(`<p>${esc(f.c.ctx)}</p>`);if(f.pc)P.push(`<p><b>${esc(t('es_per_ctx'))}:</b> ${esc(f.pc.ctx)}</p>`);
  if(f.R)P.push(`<p><b>${esc(t('es_psg'))}:</b> ${esc(refOf(f.R.b,f.R.c,f.R.v1,f.R.v2))}</p>`);
  A.chooseSermon(id=>A.insertHtmlInto(id,P.join('')))}

/* ---------- Biblioteca de Estudos ---------- */
const LIB=[{k:'people',ic:'group',t:'et_people',d:'et_people_d'},{k:'books',ic:'bible',t:'et_books',d:'et_books_d'},{k:'themes',ic:'bulb',t:'et_themes',d:'et_themes_d'},
  {k:'places',ic:'pin',t:'et_places',d:'et_places_d'},{k:'time',ic:'time',t:'et_time',d:'et_time_d'},{k:'writ',ic:'pen',t:'et_writ',d:'et_writ_d'}];
/* UX PR 7: cada ferramenta tem uma entrada só. Personagens, Livros, Linha do tempo e «Como a Bíblia foi escrita»
   ficam em «Mais ferramentas»; esta área reúne só Temas e Lugares, e o voltar leva para onde a pessoa veio. */
const LIB_HUB=['themes','places'];
function biblHtml(){const v=ES.lib;
  if(v==='home')return`${crumb()}<div class="es-top"><h1 class="h">${esc(t('ea_bibl'))}</h1><p class="sub es-lead">${esc(t('ea_bibl_d'))}</p></div>
    <div class="es-grid">${LIB.filter(a=>LIB_HUB.includes(a.k)).map((a,i)=>`<button class="es-card" data-es="lib" data-v="${a.k}"><span class="dx-gl">${ic(a.ic)}</span><span class="es-ct"><b>${esc(t(a.t))}</b><span>${esc(t(a.d))}</span></span><span class="dx-go2">${ic('next')}</span></button>`).join('')}</div>`;
  const hd=(tl)=>`${LIB_HUB.includes(v)?crumb('home',t('ea_bibl')):crumb()}<h1 class="h">${esc(t(tl))}</h1>`;
  if(v==='people')return hd('et_people')+`<label class="search">${ic('search')}<input id="esPq" type="search" value="${esc(ES.pq)}" placeholder="${esc(t('es_people_ph'))}" autocomplete="off"></label><div id="esLib">${loading()}</div><p class="dx-sm">${esc(t('es_names_n'))}</p>`;
  if(v==='places')return hd('et_places')+`<label class="search">${ic('search')}<input id="esLq" type="search" value="${esc(ES.lq)}" placeholder="${esc(t('es_places_ph'))}" autocomplete="off"></label><div id="esLib">${loading()}</div>`;
  if(v==='themes')return hd('et_themes')+`<label class="search">${ic('search')}<input id="esTq" type="search" value="${esc(ES.tq)}" placeholder="${esc(t('es_themes_ph'))}" autocomplete="off"></label><div id="esLib">${loading()}</div>
    <button class="btn ghost block" data-es="area" data-i="2">${ic('chat')}${esc(t('es_cur_all'))}</button>`;
  if(v==='books'){const B=books();const g=(a,z)=>`<div class="es-books">${B.slice(a,z).map((n,i)=>`<button class="es-bk" data-es="book" data-b="${a+i}">${esc(n)}</button>`).join('')}</div>`;
    return hd('et_books')+`<span class="sect">${esc(t('es_ot'))}</span>${g(0,39)}<span class="sect">${esc(t('es_nt'))}</span>${g(39,66)}`}
  if(v==='writ'){const B=books(),E=t('es_writ_eras');const gs=E.map((n,e)=>WRIT.filter(w=>w[1]===e));
    return hd('et_writ')+`<p class="dx-sm">${esc(t('es_writ_n'))}</p>`+gs.map((g,e)=>`<div class="es-tl es-writ"><h2 class="es-h es-tlh">${esc(E[e])} <small class="es-wc">${esc(t('es_writ_c',{n:g.length}))}</small></h2>${g.map(w=>`<button class="es-tli es-wi" data-es="book" data-b="${w[0]}" data-f="writ"><span class="es-tly">${esc(PT()?w[2]:w[3])}</span><span class="es-tlt"><b>${esc(B[w[0]])}</b><span class="es-wa">${esc(PT()?w[4]:w[5])}</span></span></button>`).join('')}</div>`).join('')}
  if(v==='book'){const b=ES.book;return`${crumb(ES.bkFrom||'books',t(ES.bkFrom==='writ'?'et_writ':'et_books'))}<h1 class="h">${esc(books()[b])}</h1><div id="esBkIntro"></div><span class="sect">${esc(t('es_chaps'))}</span><div id="esLib">${loading()}</div>`}
  if(v==='time')return hd('et_time')+`<div class="chips es-per"><button class="chip" data-es="per" data-p="-1" aria-pressed="${ES.per<0}">${esc(t('es_period_all'))}</button>${t('es_per').map((n,i)=>i===8?'':`<button class="chip" data-es="per" data-p="${i}" aria-pressed="${ES.per===i}">${esc(n)}</button>`).join('')}</div>
    <p class="dx-sm">${esc(t('es_tl_note'))}</p><div id="esLib">${loading()}</div>`;
  return''}
async function biblAfter(){const v=ES.lib,box=$('#esLib');if(!box)return;
  const wire=(id,key,paint)=>{const i=$(id);if(i){i.oninput=()=>{ES[key]=i.value;clearTimeout(i._t);i._t=setTimeout(paint,200)};if(i.value!==ES[key]){ES[key]=i.value;paint()}}};
  if(v==='themes'){try{await A.loadPreg()}catch(e){box.innerHTML=errBox();return}const paint=()=>{const P=A.preg();const q=norm(ES.tq).trim();const pt=PT();
      const list=P.e.map((e,i)=>[i,pt?e[0]:e[1],pt?e[2]:e[3]]).filter(x=>!q||norm(x[1]).includes(q)).sort((a,b)=>a[1].localeCompare(b[1]));
      const el=$('#esLib');if(el)el.innerHTML=`<div class="es-list">${list.map(([i,w,m])=>row(`data-es="dicp" data-i="${i}"`,w,m.length>90?m.slice(0,90).replace(/\s+\S*$/,'')+'…':m)).join('')}</div>`};
    paint();wire('#esTq','tq',paint);return}
  let d;try{d=await idx()}catch(e){box.innerHTML=errBox();return}
  if(v==='people'||v==='places'){const P=v==='people'?d.P:d.L,H=v==='people'?d.pn:d.ln,key=v==='people'?'pq':'lq';
    const paint=()=>{const q=norm(ES[key]).replace(/[^a-z0-9]+/g,' ').trim();let ids=P.map((_,i)=>i);
      ids=q?ids.map(i=>[i,score(H[i],q)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||P[b[0]][7]-P[a[0]][7]).map(x=>x[0]):ids.sort((a,b)=>P[b][7]-P[a][7]);
      const el=$('#esLib');if(!el)return;el.innerHTML=`${q?'':`<span class="sect">${esc(t('es_top'))}</span>`}<div class="es-list">${ids.slice(0,80).map(i=>v==='people'?row(`data-es="p" data-i="${i}"`,pn(P[i]),pSub(P[i])):row(`data-es="l" data-i="${i}"`,pn(P[i]),[t('es_ft')[P[i][6]],P[i][7]?t('es_vc',{n:P[i][7]}):''].filter(Boolean).join(' · '))).join('')}</div>`};
    paint();wire(v==='people'?'#esPq':'#esLq',key,paint);return}
  if(v==='book'){const b=ES.book;contOk('livros').then(LV=>{const el=$('#esBkIntro');const x=LV&&LV[b],bi=lg(x);if(!el||!bi)return;
      const dl=(l,v)=>v?`<div><dt>${esc(l)}</dt><dd>${linkRefs(v)}</dd></div>`:'';
      el.innerHTML=`<section class="es-sec es-intro"><h2 class="es-h">${esc(t('es_book_intro'))}</h2><dl class="es-dl">${dl(t('es_author'),bi.a)}${dl(t('es_dest'),bi.d)}${dl(t('es_bdate'),bi.dt)}</dl>${dvBox(bi.dv)}
        <h3 class="es-h3">${esc(t('es_s_ctx'))}</h3><p class="sd-p">${linkRefs(bi.ctx)}</p><h3 class="es-h3">${esc(t('es_bmsg'))}</h3><p class="sd-p">${linkRefs(bi.msg)}</p>
        <h3 class="es-h3">${esc(t('es_struct'))}</h3><div class="es-lits">${x.sec.map(z=>`<button class="es-lit" data-es="psg" data-b="${b}" data-c="${z[0]}"><b>${esc(PT()?z[2]:z[3])} <small>${esc(z[0]===z[1]?t('es_ch1',{a:z[0]}):t('es_chs',{a:z[0],z:z[1]}))}</small></b><span>${esc(PT()?z[4]:z[5])}</span></button>`).join('')}</div>
        ${bi.ap?`<h3 class="es-h3">${esc(t('es_bap'))}</h3>${lics(bi.ap)}`:''}<p class="dx-sm">${esc(t('es_mean_n'))}</p></section>`}).catch(()=>{});
    let bk;try{bk=await book(b)}catch(e){box.innerHTML=errBox();return}if(!box.isConnected)return;
    const N=Object.keys(bk).length;const m=new Map();Object.values(bk).forEach(c=>c.v.forEach(r=>r[2].forEach(i=>m.set(i,(m.get(i)||0)+1))));
    const top=[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,16).map(x=>x[0]);
    box.innerHTML=`<div class="es-chaps">${range(1,N).map(c=>`<button class="es-bk es-c" data-es="psg" data-b="${b}" data-c="${c}">${c}</button>`).join('')}</div>${top.length?`<span class="sect">${esc(t('es_book_people'))}</span><div class="es-chips">${top.map(i=>chip('p',i,pn(d.P[i]),'')).join('')}</div>`:''}`;return}
  if(v==='time'){const per=t('es_per');const groups=[];d.E.forEach((e,i)=>{if(ES.per>=0&&e[8]!==ES.per)return;let g=groups[groups.length-1];if(!g||g.p!==e[8])groups.push(g={p:e[8],ev:[]});g.ev.push(i)});
    const EV=await contOk('eventos');if(!box.isConnected)return;
    const pcx=g=>{const pc=EV?lg(EV.per[g]):null;return pc?`<div class="es-pctx"><p class="sd-p">${linkRefs(pc.ctx)}</p>${pc.dv?`<details class="es-pdv"><summary>${esc(t('es_sem_dv'))}</summary><p class="dx-sm">${linkRefs(pc.dv)}</p></details>`:''}<button class="btn sm ghost" data-es="mapper" data-p="${g}">${ic('map')}${esc(t('es_per_map'))}</button></div>`:''};
    const dvE=e=>!!(EV&&EV.ev[e[0]]&&EV.ev[e[0]].dv);
    box.innerHTML=groups.map(g=>`<div class="es-tl"><h2 class="es-h es-tlh">${esc(per[g.p])}</h2>${pcx(g.p)}${g.ev.map(i=>{const e=d.E[i];return`<button class="es-tli" data-es="e" data-i="${i}"><span class="es-tly">${esc(yrC(e[3])||'—')}</span><span class="es-tlt">${esc(en(e))}${dvE(e)?`<span class="es-tdv">${esc(t('es_dv_tag'))}</span>`:''}</span></button>`}).join('')}</div>`).join('');return}}

/* ---------- Mapas Bíblicos (Atlas da thread dos Mapas) ---------- */
let MAPP=null;
function atlasReady(){if(window.mpMapas)return Promise.resolve(window.mpMapas);if(!MAPP)MAPP=new Promise(ok=>{const s=document.createElement('script');s.src='mapas.js';s.async=true;
    s.onload=()=>ok(window.mpMapas||null);s.onerror=()=>{ok(null)};document.head.appendChild(s)});return MAPP}
function atlasHtml(){return`${crumb()}<div class="es-top"><h1 class="h">${esc(t('ea_atlas'))}</h1><p class="sub es-lead">${esc(t('ea_atlas_d'))}</p></div><div id="esAtlas" class="es-atlas">${loading()}</div>`}
function atlasAfter(){const host=$('#esAtlas');if(!host)return;atlasReady().then(M=>{if(!host.isConnected)return;
  if(M&&M.render){host.innerHTML='';try{Promise.resolve(M.render(host)).catch(()=>{if(host.isConnected)host.innerHTML=errBox()})}catch(e){host.innerHTML=errBox()}return}
  host.innerHTML=`<div class="es-wait-card"><span class="dx-gl">${ic('map')}</span><p class="sd-p" style="margin:0">${esc(t('es_atlas_wait'))}</p></div><label class="search">${ic('search')}<input id="esLq" type="search" value="${esc(ES.lq)}" placeholder="${esc(t('es_places_ph'))}" autocomplete="off"></label><div id="esLib">${loading()}</div>`;
  const prev=ES.lib;ES.lib='places';biblAfter().finally(()=>{ES.lib=prev})})}

/* ---------- ações ---------- */
document.addEventListener('submit',e=>{const f=e.target.closest('[data-es-form]');if(f)e.preventDefault()},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-es]');if(!b)return;const a=b.dataset.es,D=b.dataset;
  const inSheet=!!b.closest('.sheet');
  if(a==='close'){closeSheet();return}
  if(a==='home'){A.go('est');return}
  if(a==='area'){const x=AREAS[+D.i];if(inSheet)closeSheet();x&&x.go();return}
  if(a==='tool'){const x=TOOLS[+D.i];x&&x.go();return}
  if(a==='lib'){ES.lib=D.v;A.go('bibl');return}
  if(a==='book'){ES.book=+D.b;ES.bkFrom=D.f||'books';ES.lib='book';A.go('bibl');return}
  if(a==='psg'){[...$$('.ov')].filter(o=>!o._lock).forEach(o=>closeSheet(o));openPsg(D.b,D.c,D.v1,D.v2);return}
  if(a==='bible'){const v1=+D.v1||0,v2=+D.v2||v1;A.openBible(+D.b,+D.c,v1?range(v1,v2):[]);return}
  if(a==='studyCh'){const s=A.bibleSel();openPsg(s.b,s.c);return}
  if(a==='studySel'){const s=A.bibleSel();openPsg(s.b,s.c,s.vs[0],s.vs[s.vs.length-1]);return}
  if(a==='p'){openPerson(+D.i);return}if(a==='l'){openPlace(+D.i);return}if(a==='e'){openEvent(+D.i);return}
  if(a==='word'){A.dxOpen(D.k,+D.n);return}
  if(a==='art'){A.dxOpen('b',D.id);return}
  if(a==='dicp'){A.dxOpen('p',+D.i);return}
  if(a==='dicq'){A.dxSearchAll(ES.q.trim());return}
  if(a==='curid'){A.loadCur().then(()=>A.curOpen(+D.id)).catch(()=>{});return}
  if(a==='hist'){const h=hist()[+D.i];if(!h)return;if(h.k==='psg')openPsg(h.b,h.c,h.v1,h.v2);else if(h.k==='p')openPerson(h.i);else if(h.k==='l')openPlace(h.i);else if(h.k==='e')openEvent(h.i);return}
  if(a==='hclr'){try{localStorage.removeItem(HK)}catch(_){}A.render();return}
  if(a==='more'){ES.more[D.id]=1;if(D.id==='w'){const R=ES.ref;book(R.b).then(bk=>{const ch=bk[String(R.c)]||{v:[]};wordsPaint(ch.v.filter(v=>!R.v1||(v[0]>=R.v1&&v[0]<=R.v2)),R.b<39?'h':'g')})}else psgAfter();return}
  if(a==='pc'){const R=ES.ref;if(!R)return;let b=R.b,c=R.c+(+D.d);book(b).then(bk=>{const N=Object.keys(bk).length;if(c<1){if(b===0)return;b--;book(b).then(x=>openPsg(b,Object.keys(x).length))}else if(c>N){if(b===65)return;openPsg(b+1,1)}else openPsg(b,c)}).catch(()=>{});return}
  if(a==='cmp'){const R=ES.ref;if(R)A.compareRef(A.refName(R.b,R.c,R.v1?range(R.v1,R.v2):[1],L()),null,L());return}
  if(a==='serm'||a==='serm2'){psgSermon();return}
  if(a==='per'){ES.per=+D.p;A.render();return}
  if(a==='retry'){A.render();return}
  if(a==='map'){atlasReady().then(M=>M&&Promise.resolve(M.abrir({mapa:D.id,ref:ES.ref?{b:ES.ref.b,c:ES.ref.c,v1:ES.ref.v1,v2:ES.ref.v2}:null})).catch(()=>toast(t('es_err'))));return}
  if(a==='mapl'){idx().then(d=>{const p=d.L[+D.i];if(p)mapa({lugar:lugarObj(p)})});return}
  if(a==='mapr2'){mapa({mapa:b.dataset.m});return}
  if(a==='mapp'||a==='mapf'){const f=FX.p;if(!f||!IX)return;const g=a==='mapf'?+D.g:null;const st=stopsOf(IX,f.traj).filter(x=>g==null||x.g===g);
    const ls=[...new Set(st.map(x=>x.j))].map(j=>lugarObj(IX.L[j]));
    mapa({lugares:ls,trajeto:trajPayload(IX,f,g),tipo:'trajetoria',titulo:t('es_traj',{n:f.nm})+(g!=null?' · '+grpOf(IX,f.traj,g).t:''),sub:g!=null?(grpOf(IX,f.traj,g).a||''):t('es_traj_sub')});return}
  if(a==='mape'){const f=FX.e;if(f&&IX)mapa({lugares:f.pl.map(j=>lugarObj(IX.L[j])),titulo:en(IX.E[f.i]),sub:yrC(IX.E[f.i][3])||t('es_per')[IX.E[f.i][8]]});return}
  if(a==='mapper'){mapa({periodo:+D.p});return}
  if(a==='mapr'){const R=ES.ref,c=PS.cur;if(!R)return;const r=refOf(R.b,R.c,R.v1,R.v2);
    const pl=c&&IX?c.places.filter(j=>IX.L[j]&&IX.L[j][4]!=null).slice(0,24):[];
    mapa(pl.length?{lugares:pl.map(j=>lugarObj(IX.L[j])),titulo:r,sub:t('es_s_maps')}:{ref:r});return}
  if(a==='step'){const el=$('#esSt'+D.n);if(el)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return}
  if(a==='mk'){psgMake();return}
  if(a==='sermp'){personSermon();return}if(a==='serme'){eventSermon();return}});

/* ---------- registro no app ---------- */
const PAGES={est:[homeHtml,homeAfter],psg:[psgHtml,psgAfter],bibl:[biblHtml,biblAfter],atlas:[atlasHtml,atlasAfter]};
window.mpEst={
  html:k=>(PAGES[k]?PAGES[k][0]():''),
  after:k=>{PAGES[k]&&PAGES[k][1]()},
  openPsg,openPerson,openPlace,openEvent,
  addArea:a=>{AREAS.push(a);if(A.view().tab==='est')A.render()},
  addTool:a=>{TOOLS.push(a);if(A.view().tab==='est')A.render()},
  // para os testes: carregar os índices sem a tela
  _idx:idx,_cur:i=>Promise.all([idx(),contOk('pessoas')]).then(([d,P])=>{const p=d.P[+i],it=P&&P[p[0]]&&P[p[0]].it;if(!it)return null;const tr={...curTraj(d,it,trajetoria(d,+i))};return{n:tr.cur.length,ph:tr.ph.length,payload:trajPayload(d,{traj:tr}),fase:g=>trajPayload(d,{traj:tr},g)}}),_book:book,_parse:esParse,_traj:(i)=>idx().then(d=>{const tr=trajetoria(d,+i);return{ids:tr.map(j=>d.L[j][0]),nEv:tr.nEv,payload:trajPayload(d,{traj:tr})}}),_vText:vText,_vNeed:vNeed};
if(['est','psg','bibl','atlas','bible'].includes(A.view().tab))A.render();
})();
