// Meu Púlpito · Mapas Bíblicos (Atlas)
// Carregado sob demanda por app.js (fetch + eval, como igreja.js): roda dentro do escopo do app
// e usa t, esc, toast, openSheet, closeSheet, isPremium, planGate, meta, putMeta, prefs, BV, go, view,
// refName, compareRef, xrGo, insertHtmlAfterCaret, edSave, trackRange, loadScript.
// Dados em mapas/ (gerados por tools/mapas/gerar.py a partir de fontes abertas; ver mapas/fontes.json).
(function(){
'use strict';
const VER='2'; // mude sempre que os dados dos mapas mudarem: o cache dos mapas no aparelho guarda pelo nome do arquivo
const U=p=>'mapas/'+p+(p.endsWith('/')?'':'?v='+VER);
const LANG=()=>prefs.ui==='pt'?'pt':'es';
const LI=()=>LANG()==='pt'?0:1;

/* ---------------- textos ---------------- */
const TX={
 pt:{
  titulo:'Mapas Bíblicos',sub:'Atlas navegável com fontes acadêmicas',buscar:'Buscar mapa ou lugar',todos:'Todos',gratis:'Grátis',premium:'Premium',
  lugares:'{n} lugares',t_traj:'Trajetória',t_loc:'Localização',seq_leg:'Ordem dos acontecimentos (não é o caminho percorrido)',traj_nota:'Os lugares estão na ordem dos acontecimentos. As linhas retas tracejadas só ligam uma etapa à seguinte: o texto bíblico não descreve o caminho. Datas são aproximadas e seguem a cronologia tradicional.',sem_coord:'Sem localização no atlas',voltar:'Voltar',fechar:'Fechar',camadas:'Camadas',legenda:'Legenda',
  aprox:'Tocar para aproximar e ver cada etapa',fav:'Favoritar',desfav:'Tirar dos favoritos',favs:'Favoritos',semfav:'Toque na estrela de um mapa ou lugar para guardá-lo aqui.',
  inserir:'Inserir no sermão',inserido:'Mapa inserido no sermão',escolha:'Escolha o mapa para inserir no sermão',
  precisao:'Sobre a precisão',fontes:'Fontes e licenças',fontes_d:'Origem de cada dado, versão, licença e obrigações',
  c_c:'Identificação segura',c_p:'Provável',c_d:'Discutida',c_i:'Incerta',
  c_c_d:'Os estudiosos concordam com esta localização.',c_p_d:'Localização provável, com pouca discordância.',c_d_d:'Há propostas diferentes entre os estudiosos.',c_i_d:'A localização é só uma proposta.',
  hoje:'Hoje',coord:'Coordenadas',alt:'Outras localizações propostas',ctx:'Contexto histórico',imp:'Importância bíblica',pes:'Personagens',ev:'Acontecimentos',
  vers:'Versículos ({n})',ver_todos:'Ver todos os {n}',abrir_biblia:'Abrir na Bíblia',ler:'Ler',
  etapas:'Etapas da viagem',etapa:'Etapa {i} de {n}',proxima:'Próxima parada: {l}',fim_rota:'Destino final',ant:'Anterior',prox:'Próxima',comecar:'Percorrer passo a passo',ordem:'Ordem das cartas',
  passagem:'Mapas desta passagem',lug_pass:'Lugares citados neste capítulo',nada_pass:'Ainda não há mapa para esta passagem.',
  l_lugares:'Lugares',l_rotas:'Rotas',l_regioes:'Nomes de regiões',l_antigo:'Territórios e fronteiras antigas',l_estradas:'Estradas romanas',l_hoje:'Fronteiras de hoje',l_mod:'Nomes de hoje',
  hip:'hipótese',reconstr:'Trajeto reconstruído',src:'Fontes',src_l:'Localizações: OpenBible.info (CC BY 4.0)',
  bloq:'Mapa Premium',bloq_d:'Este mapa faz parte da biblioteca Premium.',
  off_t:'Uso sem internet',off_d:'Os mapas que o senhor abre ficam guardados neste aparelho. Também pode guardar um mapa inteiro antes de pregar.',
  off_usado:'Espaço usado pelos mapas: {mb}',off_guardar:'Guardar este mapa para usar sem internet',off_ok:'Mapa guardado para usar sem internet',
  off_limpar:'Apagar mapas guardados',off_limpo:'Mapas guardados apagados',off_prog:'Guardando… {p}%',off_err:'Não foi possível guardar agora. Verifique a internet.',
  carregando:'Carregando mapa…',erro:'Não foi possível abrir o mapa. Verifique a internet e tente de novo.',tentar:'Tentar de novo',
  breve:'Em preparação',zoom_in:'Aproximar',zoom_out:'Afastar',centro:'Ver o mapa inteiro',
  ins_lugar:'Mapa: {m} · {l}',ins_mapa:'Mapa: {m}',ver_mapa:'Ver no mapa',abrir_mapa:'Abrir mapa',
  cat_vazio:'Os mapas desta categoria estão em preparação.',sem_res:'Nenhum mapa ou lugar encontrado.',p_esconder:'Recolher o painel e ver o mapa em tela cheia',p_mostrar:'Mostrar o painel',sem_periodo:'Ainda não há um mapa deste período no atlas.',lista_t:'Lugares no mapa',lista_nota:'Mapa montado com os lugares que o atlas já localiza (OpenBible.info). Cada ficha mostra o grau de certeza da localização.',lista_falta:'Sem localização no atlas: {l}.',
  como:'Como lemos a certeza',fonte_reg:'Registro de procedência',licenca:'Licença',versao:'Versão',obrig:'Obrigações',usado:'Usado para',
  sa:'Compartilhar pela mesma licença: só os arquivos de dados derivados.',comercial:'Uso comercial permitido',
  lugar_mapas:'Aparece nos mapas',nota_lugar:'Toque num lugar do mapa para ver a ficha.',pk:'Biblioteca completa de mapas, favoritos e mapas nos sermões.',
 },
 es:{
  titulo:'Mapas Bíblicos',sub:'Atlas navegable con fuentes académicas',buscar:'Buscar mapa o lugar',todos:'Todos',gratis:'Gratis',premium:'Premium',
  lugares:'{n} lugares',t_traj:'Trayectoria',t_loc:'Ubicación',seq_leg:'Orden de los acontecimientos (no es el camino recorrido)',traj_nota:'Los lugares están en el orden de los acontecimientos. Las líneas rectas discontinuas solo unen una etapa con la siguiente: el texto bíblico no describe el camino. Las fechas son aproximadas y siguen la cronología tradicional.',sem_coord:'Sin ubicación en el atlas',voltar:'Volver',fechar:'Cerrar',camadas:'Capas',legenda:'Leyenda',
  aprox:'Toque para acercar y ver cada etapa',fav:'Marcar como favorito',desfav:'Quitar de favoritos',favs:'Favoritos',semfav:'Toque la estrella de un mapa o lugar para guardarlo aquí.',
  inserir:'Insertar en el sermón',inserido:'Mapa insertado en el sermón',escolha:'Elija el mapa para insertar en el sermón',
  precisao:'Sobre la precisión',fontes:'Fuentes y licencias',fontes_d:'Origen de cada dato, versión, licencia y obligaciones',
  c_c:'Identificación segura',c_p:'Probable',c_d:'Discutida',c_i:'Incierta',
  c_c_d:'Los estudiosos concuerdan con esta ubicación.',c_p_d:'Ubicación probable, con poco desacuerdo.',c_d_d:'Hay propuestas diferentes entre los estudiosos.',c_i_d:'La ubicación es solo una propuesta.',
  hoje:'Hoy',coord:'Coordenadas',alt:'Otras ubicaciones propuestas',ctx:'Contexto histórico',imp:'Importancia bíblica',pes:'Personajes',ev:'Acontecimientos',
  vers:'Versículos ({n})',ver_todos:'Ver los {n}',abrir_biblia:'Abrir en la Biblia',ler:'Leer',
  etapas:'Etapas del viaje',etapa:'Etapa {i} de {n}',proxima:'Próxima parada: {l}',fim_rota:'Destino final',ant:'Anterior',prox:'Siguiente',comecar:'Recorrer paso a paso',ordem:'Orden de las cartas',
  passagem:'Mapas de este pasaje',lug_pass:'Lugares citados en este capítulo',nada_pass:'Todavía no hay mapa para este pasaje.',
  l_lugares:'Lugares',l_rotas:'Rutas',l_regioes:'Nombres de regiones',l_antigo:'Territorios y fronteras antiguas',l_estradas:'Caminos romanos',l_hoje:'Fronteras de hoy',l_mod:'Nombres de hoy',
  hip:'hipótesis',reconstr:'Trayecto reconstruido',src:'Fuentes',src_l:'Ubicaciones: OpenBible.info (CC BY 4.0)',
  bloq:'Mapa Premium',bloq_d:'Este mapa forma parte de la biblioteca Premium.',
  off_t:'Uso sin internet',off_d:'Los mapas que usted abre quedan guardados en este dispositivo. También puede guardar un mapa entero antes de predicar.',
  off_usado:'Espacio usado por los mapas: {mb}',off_guardar:'Guardar este mapa para usar sin internet',off_ok:'Mapa guardado para usar sin internet',
  off_limpar:'Borrar mapas guardados',off_limpo:'Mapas guardados borrados',off_prog:'Guardando… {p}%',off_err:'No fue posible guardar ahora. Verifique la internet.',
  carregando:'Cargando mapa…',erro:'No fue posible abrir el mapa. Verifique la internet e intente de nuevo.',tentar:'Intentar de nuevo',
  breve:'En preparación',zoom_in:'Acercar',zoom_out:'Alejar',centro:'Ver el mapa entero',
  ins_lugar:'Mapa: {m} · {l}',ins_mapa:'Mapa: {m}',ver_mapa:'Ver en el mapa',abrir_mapa:'Abrir mapa',
  cat_vazio:'Los mapas de esta categoría están en preparación.',sem_res:'No se encontró ningún mapa o lugar.',p_esconder:'Ocultar el panel y ver el mapa en pantalla completa',p_mostrar:'Mostrar el panel',sem_periodo:'Todavía no hay un mapa de este período en el atlas.',lista_t:'Lugares en el mapa',lista_nota:'Mapa armado con los lugares que el atlas ya ubica (OpenBible.info). Cada ficha muestra el grado de certeza de la ubicación.',lista_falta:'Sin ubicación en el atlas: {l}.',
  como:'Cómo leemos la certeza',fonte_reg:'Registro de procedencia',licenca:'Licencia',versao:'Versión',obrig:'Obligaciones',usado:'Usado para',
  sa:'Compartir con la misma licencia: solo los archivos de datos derivados.',comercial:'Uso comercial permitido',
  lugar_mapas:'Aparece en los mapas',nota_lugar:'Toque un lugar del mapa para ver la ficha.',pk:'Biblioteca completa de mapas, favoritos y mapas en los sermones.',
 }
};
function tx(k,v){let s=(TX[LANG()]||TX.es)[k]??TX.es[k]??k;if(v)s=s.replace(/\{(\w+)\}/g,(_,x)=>v[x]??'');return s}
Object.assign(I18N.pt,{pk_mapa:TX.pt.pk});Object.assign(I18N.es,{pk_mapa:TX.es.pk});

/* ícones próprios (traço), para não depender do conjunto do app */
const SV=(d,extra='')=>`<svg class="mi" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
const IC={
 back:SV('<path d="M15 5l-7 7 7 7"/>'),pfull:SV('<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M9 10l3 3 3-3"/>'),pshow:SV('<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 14h17M9 11l3-3 3 3"/>'),close:SV('<path d="M6 6l12 12M18 6L6 18"/>'),
 star:SV('<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'),
 layers:SV('<path d="M12 4l9 5-9 5-9-5z"/><path d="M3 14l9 5 9-5"/>'),info:SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
 plus:SV('<path d="M12 5v14M5 12h14"/>'),minus:SV('<path d="M5 12h14"/>'),fit:SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
 search:SV('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),lock:SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
 map:SV('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),next:SV('<path d="M9 5l7 7-7 7"/>'),prev:SV('<path d="M15 5l-7 7 7 7"/>'),
 book:SV('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>'),down:SV('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>'),
 pin:SV('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
 route:SV('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6"/>'),
 ins:SV('<path d="M12 5v10M8 11l4 4 4-4"/><path d="M5 19h14"/>'),trash:SV('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),
};

/* ---------------- dados ---------------- */
const D={idx:null,lug:null,reg:null,caps:null,fontes:null,mapas:{},base:null,estradas:null,hoje:null};
const jget=p=>fetch(U(p)).then(r=>{if(!r.ok)throw new Error(p+' '+r.status);return r.json()});
let P0=null;
function carregar(){if(!P0)P0=Promise.all([jget('indice.json'),jget('lugares.json')]).then(([i,l])=>{D.idx=i;D.lug=l.lugares;D.reg=l.regioes}).catch(e=>{P0=null;throw e});return P0}
function caps(){return D.caps?Promise.resolve(D.caps):jget('capitulos.json').then(c=>D.caps=c)}
function mapa(id){if(id==='_lista'&&!D.mapas._lista)return Promise.reject(new Error('lista'));return D.mapas[id]?Promise.resolve(D.mapas[id]):jget('m/'+id+'.json').then(m=>D.mapas[id]=m)}
let PL=null;
function leaflet(){if(window.L&&L.map)return Promise.resolve();if(!PL){PL=new Promise((ok,no)=>{if(!document.getElementById('mp-leaflet-css')){const c=document.createElement('link');c.id='mp-leaflet-css';c.rel='stylesheet';c.href='vendor/leaflet/leaflet.css';document.head.appendChild(c)}
  const s=document.createElement('script');s.src='vendor/leaflet/leaflet.js';s.onload=()=>ok();s.onerror=()=>{PL=null;no(new Error('leaflet'))};document.head.appendChild(s)})}return PL}
function cssMapas(){if(document.getElementById('mp-mapas-css'))return;const c=document.createElement('link');c.id='mp-mapas-css';c.rel='stylesheet';c.href='mapas.css?v='+VER;document.head.appendChild(c)}

const nm=o=>o?o.n[LI()]:'';
const tt=a=>a?a[LI()]:'';
const prem=()=>isPremium()||(localMode&&location.hostname==='127.0.0.1'&&window.__mpMapasPrem===true);
const favs=()=>Array.isArray(meta.mapFav)?meta.mapFav:(meta.mapFav=[]);
const isFav=k=>favs().includes(k);
function togFav(k){if(!prem()){planGate('mapa');return false}const f=favs();const i=f.indexOf(k);if(i>=0)f.splice(i,1);else f.unshift(k);if(f.length>200)f.length=200;putMeta();return i<0}
const mInfo=id=>D.idx.mapas.find(m=>m.id===id)||(D.mapas[id]&&D.mapas[id].tmp?D.mapas[id]:null);
const podeAbrir=id=>{const m=mInfo(id);return m&&(m.free||prem())};

/* referências: [b,c,v,v2,c2] */
function refTxt(r,l){if(!r||r[0]==null)return '';l=l||LANG();const bk=t('books',null,l)[r[0]];if(!r[2])return r[4]&&r[4]!==r[1]?`${bk} ${r[1]}–${r[4]}`:`${bk} ${r[1]}`;
  if(r[4])return `${bk} ${r[1]}:${r[2]}–${r[4]}:${r[3]}`;return `${bk} ${r[1]}:${r[2]}${r[3]?'-'+r[3]:''}`}
function refCode(r){const vs=[];if(r[2]){const end=r[4]?r[2]:(r[3]||r[2]);for(let v=r[2];v<=end&&vs.length<60;v++)vs.push(v)}return `${r[0]}.${r[1]}.${vs.length?vs.join(','):1}`}
function vCode(s){const [b,c,v]=s.split('.').map(Number);return [b,c,v,0,0]}
/* nomes modernos vindos do OpenBible em inglês: traduz as expressões de ligação */
function modTx(s){const pt=LANG()==='pt';return String(s||'')
  .replace(/^another name for /i,pt?'outro nome de ':'otro nombre de ').replace(/^along /i,pt?'ao longo de ':'a lo largo de ')
  .replace(/^within (\d+) (k?m) of /i,(_,n,u)=>(pt?'a até ':'a menos de ')+n+' '+u+(pt?' de ':' de ')).replace(/^plain near /i,pt?'planície perto de ':'llanura cerca de ')
  .replace(/^near /i,pt?'perto de ':'cerca de ').replace(/^region near /i,pt?'região perto de ':'región cerca de ')}
function coordTx(ll){const f=(v,p,n)=>Math.abs(v).toFixed(3).replace('.',LANG()==='pt'?',':',')+'° '+(v>=0?p:n);return f(ll[0],'N','S')+' · '+f(ll[1],'E',LANG()==='pt'?'O':'O')}

/* ---------------- camada de tela cheia ---------------- */
let H=null; // {el, modo, map, m, ...}
function host(){return H&&H.el}
/* ponto de retorno: posição de rolagem do Modo Pregar, do editor e da página, e o botão que abriu o mapa.
   Ao fechar o mapa, tudo volta exatamente ao mesmo lugar (também no iPhone, onde a camada fixa pode mexer na rolagem). */
function marcaRetorno(){const els=[document.scrollingElement,document.getElementById('pgScroll'),document.getElementById('app'),document.querySelector('.ed-view')].filter(Boolean);
  return {pos:els.map(e=>[e,e.scrollTop,e.scrollLeft]),foco:document.activeElement}}
function volta(r){if(!r)return;const f=()=>r.pos.forEach(([e,t,l])=>{if(e.isConnected&&(e.scrollTop!==t||e.scrollLeft!==l)){e.scrollTop=t;e.scrollLeft=l}});
  f();requestAnimationFrame(f);setTimeout(f,120);try{r.foco&&r.foco.isConnected&&r.foco.focus({preventScroll:true})}catch(e){}}
function abrirCamada(modo){cssMapas();const ret=H?H.ret:marcaRetorno();fecharCamada(true,true);const el=document.createElement('div');el.id='mpm';el.className='mpm';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  document.body.appendChild(el);document.documentElement.classList.add('mpm-on');H={el,modo:modo||'',hist:[],ret};
  el.addEventListener('click',clique);el.addEventListener('input',e=>{if(e.target.id==='mpmQ'){H.q=e.target.value;desenhaLista()}});
  history.pushState({mpm:1},'');addEventListener('popstate',onPop);return el}
function onPop(){if(H){fecharCamada(true)}}
function fecharCamada(silencioso,trocando){if(!H)return;removeEventListener('popstate',onPop);try{H.map&&H.map.remove()}catch(e){}H.el.remove();document.documentElement.classList.remove('mpm-on');const was=H;H=null;
  if(!silencioso&&history.state&&history.state.mpm)history.back();if(!trocando){volta(was.ret);if(was.onClose)was.onClose()}}

function topo(titulo,sub,acoes){return `<header class="mpm-top"><button class="mpm-ib" data-m="voltar" aria-label="${esc(tx('voltar'))}">${IC.back}</button><div class="mpm-tt"><b>${esc(titulo)}</b>${sub?`<span>${esc(sub)}</span>`:''}</div>${acoes||''}</header>`}

/* ---------------- biblioteca ---------------- */
function bibliotecaHtml(dentro){const cats=D.idx.cats;const c=H&&H.cat||'';
  return `${dentro?'':''}<div class="mpl-top"><div class="mpl-q">${IC.search}<input id="mpmQ" type="search" placeholder="${esc(tx('buscar'))}" value="${esc(H&&H.q||'')}" autocomplete="off" enterkeyhint="search"></div>
  <div class="mpl-chips" role="tablist"><button class="chip${!c?' on':''}" data-m="cat" data-k="">${esc(tx('todos'))}</button><button class="chip${c==='fav'?' on':''}" data-m="cat" data-k="fav">${IC.star} ${esc(tx('favs'))}</button>${cats.map(([k,pt,es])=>`<button class="chip${c===k?' on':''}" data-m="cat" data-k="${k}">${esc(LANG()==='pt'?pt:es)}</button>`).join('')}</div></div>
  <div class="mpl-list" id="mpmList"></div>
  <section class="mpl-off"><h3>${esc(tx('off_t'))}</h3><p>${esc(tx('off_d'))}</p><p class="mpl-uso" id="mpmUso"></p><div class="mpl-offb"><button class="btn sm ghost" data-m="limpar">${IC.trash} ${esc(tx('off_limpar'))}</button><button class="btn sm ghost" data-m="fontes">${IC.info} ${esc(tx('fontes'))}</button></div></section>`}
function cardMapa(m){const lock=!m.free&&!prem();const n=tx(m.tipo==='traj'?'t_traj':'t_loc');
  return `<button class="mpl-card${lock?' lk':''}" data-m="mapa" data-id="${m.id}"><span class="mpl-th" style="background-image:url('mapas/capas/${m.id}.webp?v=${VER}')"></span><span class="mpl-tx"><b>${esc(tt(m.t))}</b><span>${esc(tt(m.sub))}</span><em><i class="mpl-tipo ${m.tipo==='traj'?'traj':'loc'}">${m.tipo==='traj'?IC.route:IC.pin}${esc(n)}</i>${esc(tx('lugares',{n:m.n}))}</em></span><span class="mpl-badge ${m.free?'free':'prem'}">${lock?IC.lock:''}${esc(m.free?tx('gratis'):tx('premium'))}</span>${isFav('m:'+m.id)?`<span class="mpl-fav" aria-label="${esc(tx('favs'))}">${IC.star}</span>`:''}</button>`}
function desenhaLista(){const el=H&&H.el.querySelector('#mpmList');if(!el)return;const q=norm(H.q||'').trim();const c=H.cat||'';let ms=D.idx.mapas;
  let html='';
  if(c==='fav'){const f=favs();const fm=f.filter(k=>k.startsWith('m:')).map(k=>mInfo(k.slice(2))).filter(Boolean);const fl=f.filter(k=>k.startsWith('l:')).map(k=>k.slice(2)).filter(k=>D.lug[k]);
    html=(fm.map(cardMapa).join('')+(fl.length?`<div class="mpl-lugs">${fl.map(chipLugar).join('')}</div>`:''))||`<p class="mpl-vazio">${esc(tx('semfav'))}</p>`;el.innerHTML=html;return}
  if(c)ms=ms.filter(m=>m.cats.includes(c));
  if(q){ms=ms.filter(m=>norm(tt(m.t)+' '+tt(m.sub)).includes(q)||D.mapas[m.id]&&D.mapas[m.id].lugares.some(([s])=>norm(nm(D.lug[s])).includes(q)));
    const ls=Object.entries(D.lug).filter(([k,l])=>norm(l.n.join(' ')+' '+(l.en||'')).includes(q)).slice(0,30);
    html=ms.map(cardMapa).join('')+(ls.length?`<h3 class="mpl-h">${esc(tx('l_lugares'))}</h3><div class="mpl-lugs">${ls.map(([k])=>chipLugar(k)).join('')}</div>`:'');
    el.innerHTML=html||`<p class="mpl-vazio">${esc(tx('sem_res'))}</p>`;return}
  // grátis primeiro, depois Premium
  ms=[...ms].sort((a,b)=>(b.free-a.free));
  html=ms.map(cardMapa).join('')||`<p class="mpl-vazio">${esc(tx('cat_vazio'))}</p>`;el.innerHTML=html}
function chipLugar(k){const l=D.lug[k];return `<button class="mpl-lug" data-m="lugar" data-k="${k}"><i class="cert ${l.cert}"></i>${esc(nm(l))}</button>`}
async function usoTxt(){const el=H&&H.el.querySelector('#mpmUso');if(!el||!window.caches)return;try{const c=await caches.open(CACHE_M);const ks=await c.keys();let b=0;
  for(const k of ks.slice(0,4000)){const r=await c.match(k);const l=r&&+r.headers.get('content-length');b+=l||(k.url.endsWith('.webp')?3200:20000)}
  el.textContent=tx('off_usado',{mb:(b/1048576).toFixed(1).replace('.',LANG()==='pt'?',':'.')+' MB'})}catch(e){}}
const CACHE_M='pulpito-mapas';

async function abrirBiblioteca(o){const el=abrirCamada(o&&o.modo);H.cat=o&&o.cat||'';el.innerHTML=topo(tx('titulo'),H.modo==='editor'?tx('escolha'):tx('sub'))+`<div class="mpm-body mpl" id="mpmBody"><p class="mpm-load">${esc(tx('carregando'))}</p></div>`;
  try{await carregar()}catch(e){return erroCamada()}
  if(!H||H.el!==el)return;el.querySelector('#mpmBody').innerHTML=bibliotecaHtml();desenhaLista();usoTxt();
  // carrega os mapas em segundo plano para a busca encontrar lugares
  D.idx.mapas.forEach(m=>mapa(m.id).catch(()=>{}))}
function erroCamada(){if(!H)return;const b=H.el.querySelector('#mpmBody')||H.el;b.innerHTML=`<div class="mpm-err"><p>${esc(tx('erro'))}</p><button class="btn gold" data-m="tentar">${esc(tx('tentar'))}</button></div>`}

/* ---------------- mapa ---------------- */
async function abrirMapa(id,o){o=o||{};await carregar();const info=mInfo(id);if(!info)return;
  if(!podeAbrir(id)){planGate('mapa');return}
  const modo=o.modo||(H&&H.modo)||'';
  const el=abrirCamada(modo);H.id=id;H.sel=o.lugar||null;
  el.innerHTML=topo(tt(info.t),tt(info.sub),`${info.tmp?'':`<button class="mpm-ib" data-m="fav" aria-label="${esc(tx('fav'))}" aria-pressed="${isFav('m:'+id)}">${IC.star}</button>`}<button class="mpm-ib" data-m="camadas" aria-label="${esc(tx('camadas'))}">${IC.layers}</button>${modo==='editor'?`<button class="btn sm gold mpm-insb" data-m="inserir">${IC.ins}<span>${esc(tx('inserir'))}</span></button>`:''}`)+
    `<div class="mpm-body mpv"><div class="mpm-map" id="mpmMap" aria-label="${esc(tt(info.t))}"></div>
     <div class="mpm-zoom"><button data-m="zin" aria-label="${esc(tx('zoom_in'))}">${IC.plus}</button><button data-m="zout" aria-label="${esc(tx('zoom_out'))}">${IC.minus}</button><button data-m="fit" aria-label="${esc(tx('centro'))}">${IC.fit}</button><button data-m="painel" id="mpmPb" aria-label="${esc(tx('p_esconder'))}" aria-pressed="false">${IC.pfull}</button></div>
     <div class="mpm-cred" id="mpmCred"></div>
     <section class="mpm-panel" id="mpmPanel"><button class="mpm-grip" data-m="grip" aria-label="${esc(tx('legenda'))}"><i></i></button><div class="mpm-pc" id="mpmPc"><p class="mpm-load">${esc(tx('carregando'))}</p></div></section></div>`;
  let m;try{[m]=await Promise.all([mapa(id),leaflet(),D.base?0:jget('base.json').then(b=>D.base=b)])}catch(e){return erroCamada()}
  if(!H||H.el!==el)return;H.m=m;H.cam=Object.assign({lugares:1,rotas:1,regioes:1,antigo:1,estradas:m.estradas?1:0,hoje:0,mod:0},o.cam||{});
  montaMapa();estado(innerWidth>=900?'open':'peek');gripArrastar(el.querySelector('#mpmPanel'));
  if(o.lugar&&D.lug[o.lugar]){mostraLugar(o.lugar,true)}else painelMapa();
  if(o.passo!=null)irPasso(o.passo)}

function cor(nome){const dark=document.documentElement.dataset.mode==='dark';const C={
  terra:dark?'#1B2537':'#F1EBDD',mar:dark?'#0A111D':'#C9D9E6',rio:dark?'#3D6690':'#7FA8CC',lago:dark?'#0E1A2C':'#BCD1E2',costa:dark?'#2A3A55':'#A9BCCB',
  rota:dark?'#E2B85C':'#A8771E',casco:dark?'#0A111D':'#FFFFFF',estr:dark?'#8C7550':'#9C7B4A',ant:dark?'#D6AD55':'#A67F22',prov:dark?'#6E7B92':'#7B8597',hoje:dark?'#94A3B8':'#64748B'};return C[nome]}
const HIP=['#B5852A','#2E7D7A','#8A4F7D','#4F6496'];

function montaMapa(){const m=H.m;const el=H.el.querySelector('#mpmMap');el.style.background=cor('mar');
  const b=m.bbox;const bounds=L.latLngBounds([b[1],b[0]],[b[3],b[2]]);
  // o enquadramento sempre inclui os lugares principais e as etapas (nenhum fica cortado na borda)
  m.lugares.forEach(([k,r])=>{const l=D.lug[k];if(l&&r<=2)bounds.extend(l.ll)});(m.paradas||[]).concat(...(m.rotas||[]).map(r=>r.paradas)).forEach(([k])=>{const l=D.lug[k];if(l)bounds.extend(l.ll)});const pad=bounds.pad(innerWidth<700?0.6:0.35);
  const map=L.map(el,{zoomControl:false,attributionControl:false,zoomSnap:0.25,zoomDelta:0.5,wheelPxPerZoomLevel:90,minZoom:Math.max(2,m.z[0]-1),maxZoom:m.z[1],maxBounds:pad,maxBoundsViscosity:0.8,preferCanvas:true,tap:false,bounceAtZoomLimits:false});
  H.map=map;H.bounds=bounds;
  const pane=(n,z,cls)=>{const p=map.createPane(n);p.style.zIndex=z;if(cls)p.classList.add(cls);return p};
  pane('terra',200);pane('relevo',250,'mpm-relevo');pane('agua',300);pane('antigo',350);pane('estr',370);pane('rotas',420);pane('reg',480);pane('lug',620);
  const R=L.canvas({pane:'terra',padding:0.4});const RA=L.canvas({pane:'agua',padding:0.4});
  // mar: um retângulo no fundo da mesma camada, para o relevo se misturar com ele (e não com o vazio)
  L.rectangle([[-80,-179],[85,179]],{renderer:R,stroke:false,fillColor:cor('mar'),fillOpacity:1,interactive:false}).addTo(map);
  L.geoJSON(D.base.terra,{renderer:R,style:{stroke:true,color:cor('costa'),weight:0.6,fillColor:cor('terra'),fillOpacity:1},interactive:false}).addTo(map);
  // relevo: um conjunto de blocos por nível (o app só pede os que existem; fora deles mostra o nível anterior ampliado)
  H.relevo=L.tileLayer('mapas/relevo/{z}/{x}/{y}.webp',{pane:'relevo',minZoom:2,maxZoom:m.z[1],maxNativeZoom:15,minNativeZoom:3,tileSize:256,keepBuffer:1,updateWhenIdle:true,errorTileUrl:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',className:'mpm-rt'}).addTo(map);
  H.relevo.on('tileerror',e=>{e.tile.style.visibility='hidden'});
  L.geoJSON(D.base.lagos,{renderer:RA,style:{stroke:true,color:cor('costa'),weight:0.5,fillColor:cor('lago'),fillOpacity:1},interactive:false}).addTo(map);
  L.geoJSON(D.base.rios,{renderer:RA,style:f=>({color:cor('rio'),weight:(f.properties.scalerank||6)<=3?1.6:1.1,opacity:0.9}),interactive:false}).addTo(map);
  H.lay={};
  // territórios antigos
  const RS=L.svg({pane:'antigo'});const ant=L.layerGroup();(m.poligonos||[]).forEach((p,i)=>{L.geoJSON(p.g,{pane:'antigo',renderer:RS,interactive:false,style:i?{color:'#8B3A3A',weight:1.3,opacity:0.8,fill:false}:{color:cor('ant'),weight:1.8,dashArray:'7 5',fillColor:cor('ant'),fillOpacity:0.1}}).addTo(ant)});
  (m.linhas||[]).forEach(p=>L.geoJSON(p.g,{pane:'antigo',renderer:RS,interactive:false,style:{color:cor('prov'),weight:0.7,opacity:0.6}}).addTo(ant));
  H.lay.antigo=ant;
  // rotas
  const rot=L.layerGroup();(m.rotas||[]).forEach((r,i)=>{const c=r.hip?HIP[i%HIP.length]:cor('rota');
    L.geoJSON(r.g,{pane:'rotas',interactive:false,style:{color:cor('casco'),weight:r.hip?5:6.5,opacity:0.75,lineCap:'round',lineJoin:'round'}}).addTo(rot);
    L.geoJSON(r.g,{pane:'rotas',interactive:false,style:{color:c,weight:r.hip?2.6:3.6,opacity:1,dashArray:r.hip?'8 6':null,lineCap:'round',lineJoin:'round'}}).addTo(rot);
    setas(r.g,c).forEach(s=>s.addTo(rot))});
  // trajetória por ordem dos acontecimentos (sem rota histórica): retas tracejadas de uma etapa à seguinte, com setas
  if(m.seq&&m.paradas){const ps=m.paradas.map(([k])=>D.lug[k]).filter(Boolean);for(let i=1;i<ps.length;i++){const a=ps[i-1].ll,b=ps[i].ll;if(a[0]===b[0]&&a[1]===b[1])continue;
    const g={type:'LineString',coordinates:[[a[1],a[0]],[b[1],b[0]]]};
    L.polyline([a,b],{pane:'rotas',interactive:false,color:cor('casco'),weight:5,opacity:0.7,lineCap:'round'}).addTo(rot);
    L.polyline([a,b],{pane:'rotas',interactive:false,color:cor('rota'),weight:2.6,opacity:1,dashArray:'7 6',lineCap:'round'}).addTo(rot);
    setas(g,cor('rota')).forEach(x=>x.addTo(rot))}}
  H.lay.rotas=rot;
  // regiões
  const reg=L.layerGroup();(m.regioes||[]).forEach(k=>{const r=D.reg[k];if(!r)return;L.marker(r.ll,{pane:'reg',interactive:false,keyboard:false,icon:L.divIcon({className:'mpm-rg',html:`<span style="transform:translate(-50%,-50%) rotate(${-(r.ang||0)}deg)">${esc(nm(r))}</span>`,iconSize:null})}).addTo(reg)});
  H.lay.regioes=reg;
  // lugares
  const ordem={};[...(m.rotas||[]).flatMap(r=>r.paradas),...(m.paradas||[]),...(m.ordem||[])].forEach(([s],i)=>{(ordem[s]=ordem[s]||[]).push(i+1)});
  H.passos=(m.rotas&&m.rotas.find(r=>r.paradas.length)||{}).paradas||m.paradas||m.ordem||[];
  const numerar=!!(m.ordem||((m.rotas||[]).some(r=>r.paradas.length))||m.paradas);
  const lug=L.layerGroup();H.mk={};
  m.lugares.forEach(([k,r])=>{const l=D.lug[k];if(!l)return;const n=numerar&&ordem[k]?ordem[k].slice(0,3).join('·'):'';
    const tipo=l.tipo==='agua'||l.tipo==='ilha'||l.tipo==='regiao'?' t-'+l.tipo:'';
    const mk=L.marker(l.ll,{pane:'lug',keyboard:true,title:nm(l),riseOnHover:true,icon:L.divIcon({className:'mpm-mk',iconSize:null,html:`<span class="mk r${r} ${l.cert}${tipo}${n?' num':''}" data-k="${k}"><i>${n?`<u>${n}</u>`:''}</i><b>${esc(nm(l))}<small>${esc((l.hoje?tt(l.hoje):'').split(/[,(]/)[0])}</small></b></span>`})});
    mk.on('click',e=>{const t=e.originalEvent&&e.originalEvent.target;const u=t&&t.closest&&t.closest('u.grp');if(u&&u.dataset.g){abreGrupo(u.dataset.g);return}mostraLugar(k)});mk._k=k;mk._r=r;H.mk[k]=mk;mk.addTo(lug)});
  H.lay.lugares=lug;
  aplicaCamadas();
  map.fitBounds(bounds,encaixe());H.z0=map.getZoom();
  map.on('zoomend moveend',()=>{requestAnimationFrame(rotulos)});map.on('click',()=>{if(innerWidth<900&&H.panelState==='open')estado('peek')});
  setTimeout(()=>{if(!H||H.map!==map)return;map.invalidateSize();if(!H.sel&&H.passo==null)map.fitBounds(bounds,encaixe());rotulos()},80);
  H.el.querySelector('#mpmCred').innerHTML=creditos();
}
/* espaço livre do mapa: o painel cobre a parte de baixo (celular) ou a direita (computador) */
// aproxima o mapa sobre as etapas de um número juntado («4 +4»), até onde cada uma aparece com o seu número
function abreGrupo(g){if(!H||!H.map)return;if(innerWidth<900&&(H.panelState||'open')==='open'){estado('peek');setTimeout(()=>abreGrupo(g),60);return}const lls=g.split(',').map(k=>H.mk[k]&&H.mk[k].getLatLng()).filter(Boolean);if(!lls.length)return;
  // o mapa vai até o zoom em que todas cabem na área livre (sem o painel), no máximo 4 níveis acima
  const m=H.map,z=m.getZoom(),o=encaixe(),tl=L.point(o.paddingTopLeft),br=L.point(o.paddingBottomRight),b=L.latLngBounds(lls).pad(0.15);
  const cabe=Math.min(m.getMaxZoom(),z+4,m.getBoundsZoom(b,false,tl.add(br)));
  // se todas não cabem mais perto, aproxima 2 níveis sobre a primeira etapa do grupo
  const zz=cabe>z?cabe:Math.min(m.getMaxZoom(),z+2),alvo=cabe>z?b:L.latLngBounds([lls[0],lls[0]]);
  const a=m.project(alvo.getNorthWest(),zz),c=m.project(alvo.getSouthEast(),zz),meio=m.unproject(a.add(c).divideBy(2).add(br.subtract(tl).divideBy(2)),zz);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)m.setView(meio,zz,{animate:false});else m.flyTo(meio,zz,{duration:0.8})}
function encaixe(){const w=innerWidth>=900,min=H&&H.panelState==='min';return w?{paddingTopLeft:[24,24],paddingBottomRight:[min?24:424,24],animate:false}:{paddingTopLeft:[18,64],paddingBottomRight:[62,min?48:Math.round(innerHeight*0.34)+12],animate:false}}
/* painel: open (aberto), peek (parcial, celular), min (recolhido: o mapa ocupa a tela inteira) */
function estado(s){if(!H)return;H.panelState=s;const p=H.el.querySelector('#mpmPanel');if(p)p.dataset.s=s;H.el.classList.toggle('pmin',s==='min');
  const b=H.el.querySelector('#mpmPb');if(b){b.setAttribute('aria-pressed',s==='min');b.setAttribute('aria-label',tx(s==='min'?'p_mostrar':'p_esconder'));b.innerHTML=s==='min'?IC.pshow:IC.pfull}
  const g=H.el.querySelector('.mpm-grip');if(g)g.setAttribute('aria-label',tx(s==='min'?'p_mostrar':'legenda'));
  if(H.map)setTimeout(()=>{if(H&&H.map){H.map.invalidateSize({pan:false});rotulos()}},300)}
/* arrastar a alça do painel para cima ou para baixo (celular e tablet) */
function gripArrastar(p){if(!p)return;let y0=null;const g=p.querySelector('.mpm-grip');
  g.addEventListener('pointerdown',e=>{y0=e.clientY});
  g.addEventListener('pointerup',e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;if(Math.abs(dy)<30)return;g._arrastou=true;setTimeout(()=>g._arrastou=false,50);
    const ord=['min','peek','open'];let i=ord.indexOf(H.panelState);i=Math.max(0,Math.min(2,i+(dy>0?-1:1)));estado(ord[i])});
  g.addEventListener('pointercancel',()=>{y0=null})}
/* pontas de seta ao longo de cada trecho da rota */
function setas(g,c){const out=[];const lines=g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[];
  lines.forEach(cs=>{if(cs.length<2)return;let tot=0;const seg=[];for(let i=1;i<cs.length;i++){const d=Math.hypot(cs[i][0]-cs[i-1][0],cs[i][1]-cs[i-1][1]);seg.push(d);tot+=d}
    const n=Math.max(1,Math.min(4,Math.round(tot/1.2)));for(let j=1;j<=n;j++){let alvo=tot*j/(n+1),i=0;while(i<seg.length-1&&alvo>seg[i]){alvo-=seg[i];i++}
      const a=cs[i],b=cs[i+1],f=seg[i]?alvo/seg[i]:0;const lon=a[0]+(b[0]-a[0])*f,lat=a[1]+(b[1]-a[1])*f;
      const ang=Math.atan2(-(b[1]-a[1]),(b[0]-a[0])*Math.cos(lat*Math.PI/180))*180/Math.PI;
      out.push(L.marker([lat,lon],{pane:'rotas',interactive:false,keyboard:false,icon:L.divIcon({className:'mpm-seta',iconSize:null,html:`<i style="transform:translate(-50%,-50%) rotate(${ang}deg);border-left-color:${c}"></i>`})}))}});return out}
function aplicaCamadas(){const map=H.map;for(const k of ['antigo','rotas','regioes','lugares']){const on=!!H.cam[k];const l=H.lay[k];if(!l)continue;if(on&&!map.hasLayer(l))l.addTo(map);if(!on&&map.hasLayer(l))map.removeLayer(l)}
  H.el.classList.toggle('mod',!!H.cam.mod);
  if(H.cam.estradas){if(!H.lay.estradas){(D.estradas?Promise.resolve(D.estradas):jget('estradas.json').then(g=>D.estradas=g)).then(g=>{if(!H||H.lay.estradas)return;H.lay.estradas=L.geoJSON(g,{pane:'estr',interactive:false,style:{color:cor('estr'),weight:1.1,opacity:0.75,dashArray:'1 3',lineCap:'round'}});if(H.cam.estradas)H.lay.estradas.addTo(H.map)}).catch(()=>{})}else if(!map.hasLayer(H.lay.estradas))H.lay.estradas.addTo(map)}
  else if(H.lay.estradas&&map.hasLayer(H.lay.estradas))map.removeLayer(H.lay.estradas);
  if(H.cam.hoje){if(!H.lay.hoje){(D.hoje?Promise.resolve(D.hoje):jget('fronteiras-hoje.json').then(g=>D.hoje=g)).then(g=>{if(!H||H.lay.hoje)return;H.lay.hoje=L.geoJSON(g,{pane:'antigo',interactive:false,style:{color:cor('hoje'),weight:1,opacity:0.8,dashArray:'6 3 1 3'}});if(H.cam.hoje)H.lay.hoje.addTo(H.map)}).catch(()=>{})}else if(!map.hasLayer(H.lay.hoje))H.lay.hoje.addTo(map)}
  else if(H.lay.hoje&&map.hasLayer(H.lay.hoje))map.removeLayer(H.lay.hoje);
  rotulos()}
/* rótulos sem sobreposição: os mais importantes primeiro; os outros ficam só com o ponto */
function rotulos(){if(!H||!H.map||!H.mk)return;const z=H.map.getZoom(),dz=z-(H.z0||z);const boxes=[],b1=[];
  const c0=H.el.querySelector('#mpmMap').getBoundingClientRect();const caixa={left:c0.left,top:c0.top,right:c0.right,bottom:c0.bottom};
  // a área coberta pelo painel (à direita no computador, embaixo no celular) não serve para nomes
  {const pn=H.el.querySelector('#mpmPanel');const pr=pn&&pn.getBoundingClientRect();if(pr&&pr.width&&getComputedStyle(pn).display!=='none'){if(innerWidth>=900)caixa.right=Math.min(caixa.right,pr.left);else caixa.bottom=Math.min(caixa.bottom,pr.top)}}
  // pontos que caem um sobre o outro neste zoom (ex.: Betânia ao lado de Jerusalém no mapa inteiro): fica o mais importante.
  // Lugar escolhido, etapa atual, próxima parada e pontos numerados nunca somem.
  {const vistos=[];Object.values(H.mk).sort((a,b)=>a._r-b._r).forEach(mk=>{const el=mk.getElement&&mk.getElement();const sp=el&&el.firstElementChild;if(!sp)return;sp.classList.remove('sob');
    const i=sp.querySelector(':scope>i');const r=i&&i.getBoundingClientRect();if(!r||!r.width)return;
    const fixo=mk._k===H.sel||sp.classList.contains('num')||sp.classList.contains('atual')||sp.classList.contains('prox');
    const cobre=vistos.some(o=>r.left<o.right-3&&r.right>o.left+3&&r.top<o.bottom-3&&r.bottom>o.top+3);
    if(cobre&&!fixo)sp.classList.add('sob');else vistos.push(r)})}
  // números de etapas que caem um sobre o outro neste zoom (trajetos densos): ficam juntos no de menor número,
  // como «15·16» ou, com mais de três, «15 +3». A etapa atual e a próxima parada ficam sempre com o próprio número.
  {const us=[];Object.values(H.mk).forEach(mk=>{const el=mk.getElement&&mk.getElement();const u=el&&el.querySelector('.mk>i>u');if(!u)return;
      if(!u.dataset.n)u.dataset.n=u.textContent;u.textContent=u.dataset.n;u.classList.remove('ag','grp');delete u.dataset.g;u.removeAttribute('title');const sp=u.closest('.mk');
      us.push({u,ks:[mk._k],n:parseInt(u.dataset.n,10)||0,p:[u.dataset.n],fixo:sp.classList.contains('atual')||sp.classList.contains('prox')})});
    us.sort((a,b)=>a.n-b.n);let fica=us;const txt=f=>{const ns=f.p.join('·').split('·');f.u.textContent=ns.length<=2?ns.join('·'):ns[0]+' +'+(ns.length-1)};
    // junta, mede de novo (o número juntado fica mais largo) e repete até nada mais se sobrepor
    for(let volta=0;volta<10;volta++){const rs=fica.map(f=>f.u.getBoundingClientRect());const novo=[];let mudou=false;
      fica.forEach((f,i)=>{const r=rs[i];if(!r.width){novo.push(f);return}
        const alvo=!f.fixo&&novo.find(g=>{const q=g.r;return !g.fixo&&q&&r.left<q.right+2&&r.right>q.left-2&&r.top<q.bottom+2&&r.bottom>q.top-2});
        if(alvo){f.u.classList.add('ag');alvo.p.push(...f.p);alvo.ks.push(...f.ks);mudou=true}else{f.r=r;novo.push(f)}});
      fica=novo;fica.forEach(txt);if(!mudou)break}
    // número juntado: tocar nele aproxima o mapa até as etapas se separarem
    fica.forEach(f=>{if(f.ks.length<2)return;f.u.classList.add('grp');f.u.dataset.g=f.ks.join(',');f.u.title=tx('aprox')})}
  // obstáculos: os pontos e os números das etapas de todos os marcadores
  const obst=[];for(const mk of Object.values(H.mk)){const el=mk.getElement&&mk.getElement();if(!el)continue;el.querySelectorAll('.mk>i,.mk>i>u').forEach(n=>{const r=n.getBoundingClientRect();if(r.width)obst.push({k:mk._k,r,u:n.tagName==='U'})})}
  const bate=(r,L)=>L.some(o=>r.left<o.right+2&&r.right>o.left-2&&r.top<o.bottom+1&&r.bottom>o.top-1);
  const fora=r=>r.left<caixa.left+4||r.right>caixa.right-4||r.top<caixa.top+4||r.bottom>caixa.bottom-4;
  const POS=['','pl-l','pl-b','pl-t'];
  // etapas numeradas cujos pontos quase se tocam neste zoom (ex.: Siquém, Ai e Betel no mapa inteiro): os nomes viram um só,
  // «Siquém · Ai · Betel», no ponto de menor número. Nenhum nome some; ao aproximar, cada um volta ao seu ponto.
  {const ns=[];Object.values(H.mk).forEach(mk=>{mk._grp=null;const el=mk.getElement&&mk.getElement();const sp=el&&el.firstElementChild;if(!sp)return;const b=sp.querySelector(':scope>b');
      if(b&&b.dataset.o!=null){b.innerHTML=b.dataset.o;delete b.dataset.o}sp.classList.remove('jn');
      if(!sp.classList.contains('num')||sp.classList.contains('sob')||!b)return;const r=sp.querySelector(':scope>i').getBoundingClientRect();if(!r.width)return;
      const u=sp.querySelector(':scope>i>u');ns.push({mk,sp,b,x:r.left+r.width/2,y:r.top+r.height/2,n:parseInt(u&&(u.dataset.n||u.textContent),10)||0})});
    ns.sort((a,b)=>a.n-b.n);const usado=new Set();
    ns.forEach(o=>{if(usado.has(o))return;const g=[o];usado.add(o);
      for(let i=0;i<g.length;i++)ns.forEach(q=>{if(!usado.has(q)&&Math.hypot(q.x-g[i].x,q.y-g[i].y)<20){g.push(q);usado.add(q)}});
      if(g.length<2)return;g.sort((a,b)=>a.n-b.n);const nomes=g.map(q=>(q.b.firstChild&&q.b.firstChild.nodeType===3?q.b.firstChild.nodeValue:q.b.textContent).trim());
      const lider=g[0];lider.b.dataset.o=lider.b.innerHTML;lider.b.textContent=nomes.join(' · ');lider.mk._grp=new Set(g.map(q=>q.mk._k));
      g.slice(1).forEach(q=>q.sp.classList.add('jn'))})}
  const lista=Object.values(H.mk).sort((a,b)=>(a._k===H.sel?-1:b._k===H.sel?1:a._r-b._r));
  for(const mk of lista){const el=mk.getElement&&mk.getElement();if(!el)continue;const sp=el.firstElementChild;if(!sp)continue;
    if(sp.classList.contains('sob')||sp.classList.contains('jn'))continue;const vis=mk._r===1||mk._k===H.sel||(mk._r===2&&dz>=-0.3)||(mk._r===3&&dz>=0.7);sp.classList.toggle('esc',!vis);if(!vis)continue;
    sp.classList.remove('nl');const b=sp.querySelector('b');if(!b)continue;
    const meu=o=>o.k===mk._k||(mk._grp&&mk._grp.has(o.k));const outros=obst.filter(o=>!meu(o)).map(o=>o.r),selos=obst.filter(o=>o.u&&!meu(o)).map(o=>o.r);
    // tenta à direita, à esquerda, embaixo e em cima; fica na primeira posição livre
    let ok=null,soNomes=null;
    for(const pz of POS){POS.forEach(c=>c&&sp.classList.remove(c));if(pz)sp.classList.add(pz);const r=b.getBoundingClientRect();
      const livreNomes=!bate(r,boxes);if(livreNomes&&!bate(r,outros)&&!fora(r)){ok={pz,r};break}if(livreNomes&&!soNomes&&!fora(r)&&!bate(r,selos))soNomes={pz,r}}
    // nomes principais e o lugar escolhido aparecem mesmo sobre algum ponto, desde que não cubram outro nome nem o número de uma etapa
    if(!ok&&(mk._r===1||mk._k===H.sel))ok=soNomes;
    if(!ok&&mk._k===H.sel){POS.forEach(c=>c&&sp.classList.remove(c));ok={pz:'',r:b.getBoundingClientRect()}}
    POS.forEach(c=>c&&sp.classList.remove(c));
    if(!ok){sp.classList.add('nl');continue}
    if(ok.pz)sp.classList.add(ok.pz);boxes.push(ok.r);if(mk._r===1||mk._k===H.sel)b1.push(ok.r)}
  // regiões: somem se cobrirem nomes principais ou outra região já mostrada
  const rg=[];H.el.querySelectorAll('.mpm-rg span').forEach(s=>{s.classList.remove('nl');const r=s.getBoundingClientRect();const x=b1.some(o=>r.left<o.right&&r.right>o.left&&r.top<o.bottom&&r.bottom>o.top)||bate(r,rg);s.classList.toggle('nl',x);if(!x)rg.push(r)})}
function creditos(){const m=H.m;const f=m.fontes||[];const N={ob:'OpenBible.info',ubs:'UBS/Ritmeyer',awmc:'AWMC',ne:'Natural Earth',tt:'USGS · NOAA'};
  return `<button data-m="fontes">© ${esc(f.map(k=>N[k]).filter(Boolean).concat('Leaflet').join(' · '))}</button>`}

/* ---------------- painel ---------------- */
function painel(html){const pc=H&&H.el.querySelector('#mpmPc');if(!pc)return;pc.innerHTML=html;pc.scrollTop=0;pc.classList.remove('troca');void pc.offsetWidth;pc.classList.add('troca')}
function legendaHtml(){return `<div class="mpm-leg">${['c','p','d','i'].map(c=>`<span><i class="cert ${c}"></i>${esc(tx('c_'+c))}</span>`).join('')}</div>`}
function painelMapa(){const m=H.m;H.sel=null;rotulos();const passos=H.passos||[];
  const seqHtml=m.seq?`<div class="mpm-rotas"><span><i style="border-color:${cor('rota')};border-style:dashed"></i>${esc(tx('seq_leg'))}</span></div>`:'';
  const rotasHtml=(m.rotas||[]).some(r=>tt(r.t))?`<div class="mpm-rotas">${m.rotas.map((r,i)=>!tt(r.t)?'':`<span><i style="border-color:${r.hip?HIP[i%HIP.length]:cor('rota')};border-style:${r.hip?'dashed':'solid'}"></i>${esc(tt(r.t))}</span>`).join('')}</div>`:'';
  const polys=[...(m.poligonos||[]).map((p,i)=>`<span><i class="pl${i?' p2':''}"></i>${esc(tt(p.t))}</span>`),...(m.linhas||[]).map(p=>`<span><i class="pl l"></i>${esc(tt(p.t))}</span>`)].join('');
  const pi=m.pinfo||[];const lista=passos.length?passos.map(([k,r],i)=>`<button class="mpm-li" data-m="passo" data-i="${i}"><u>${i+1}</u><span><b>${esc(nm(D.lug[k]))}</b><em>${esc([pi[i]&&pi[i].t,pi[i]&&pi[i].a,refTxt(r)].filter(Boolean).join(' · '))}</em></span><i class="cert ${D.lug[k].cert}"></i></button>`).join('')
    :m.lugares.slice().sort((a,b)=>a[1]-b[1]||nm(D.lug[a[0]]).localeCompare(nm(D.lug[b[0]]))).map(([k])=>`<button class="mpm-li" data-m="lugar" data-k="${k}"><span><b>${esc(nm(D.lug[k]))}</b><em>${esc(D.lug[k].hoje?tt(D.lug[k].hoje):'')}</em></span><i class="cert ${D.lug[k].cert}"></i></button>`).join('');
  const traj=!!(passos.length&&!m.ordem);
  painel(`<div class="mpm-h"><span class="mpl-tipo ${traj?'traj':'loc'}">${traj?IC.route:IC.pin}${esc(tx(traj?'t_traj':'t_loc'))}</span><h2>${esc(tt(m.t))}</h2><p>${esc(tt(m.sub))}</p></div>
    <div class="mpm-aviso"><b>${IC.info}${esc(tx('precisao'))}</b><p>${esc(tt(m.nota))}</p></div>
    ${legendaHtml()}${seqHtml}${rotasHtml}${polys?`<div class="mpm-rotas">${polys}</div>`:''}
    ${passos.length?`<button class="btn gold mpm-go" data-m="passo" data-i="0">${IC.route}${esc(tx('comecar'))}</button><h3>${esc(m.ordem?tx('ordem'):tx('etapas'))}</h3>`:`<h3>${esc(tx('l_lugares'))}</h3>`}
    <div class="mpm-lis">${lista}</div>
    ${m.faltaT&&m.faltaT.length?`<h3>${esc(tx('sem_coord'))}</h3><ul class="mpm-falta">${m.faltaT.map(([n,t,r])=>`<li><b>${esc(n)}</b>${t?' · '+esc(t):''}${r.length?` · <button data-m="ler" data-r="${esc(JSON.stringify(r))}">${esc(refTxt(r))}</button>`:''}</li>`).join('')}</ul>`:''}
    <div class="mpm-acts"><button class="btn sm ghost" data-m="guardar">${IC.down}${esc(tx('off_guardar'))}</button><button class="btn sm ghost" data-m="fontes">${IC.info}${esc(tx('fontes'))}</button></div>`)}
function irPasso(i){const ps=H.passos||[];if(!ps.length)return;i=Math.max(0,Math.min(ps.length-1,i));H.passo=i;const [k,r]=ps[i];
  if(innerWidth<900&&H.panelState==='open')estado('peek')
  mostraLugar(k,false,{i,n:ps.length,r})}
function mostraLugar(k,inicial,passo){const l=D.lug[k];if(!l)return;H.sel=k;const map=H.map;
  const ps=H.passos||[],nk=passo&&passo.i<passo.n-1?ps[passo.i+1][0]:null,lento=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // etapa atual (destaque dourado) e próxima parada (anel tracejado)
  Object.values(H.mk||{}).forEach(mk=>{const e=mk.getElement&&mk.getElement();const sp=e&&e.firstElementChild;if(!sp)return;sp.classList.toggle('sel',mk._k===k);sp.classList.toggle('atual',!!passo&&mk._k===k);sp.classList.toggle('prox',!!nk&&mk._k===nk&&nk!==k)});
  if(map&&passo&&!inicial){// transição: mostra a etapa e a próxima parada juntas
    const pts=[l.ll];if(nk&&D.lug[nk])pts.push(D.lug[nk].ll);const zmax=Math.min(H.m.z[1]-1,(H.z0||6)+2);
    if(pts.length>1)map.flyToBounds(L.latLngBounds(pts),Object.assign(encaixe(),{maxZoom:zmax,animate:!lento,duration:lento?0:1.1,easeLinearity:0.2}));
    else map.flyTo(l.ll,Math.max(map.getZoom(),Math.min((H.z0||6)+1.5,zmax)),{animate:!lento,duration:lento?0:1.1,easeLinearity:0.2})}
  else if(map){const z=Math.max(map.getZoom(),Math.min((H.z0||6)+(passo?1:1.5),H.m.z[1]-1));const off=innerWidth<900?[0,-Math.min(innerHeight*0.18,150)]:[-190,0];
    const p=map.project(l.ll,z).subtract(L.point(off[0],off[1]));const ll=map.unproject(p,z);
    if(inicial)map.setView(ll,z,{animate:false});else map.flyTo(ll,z,{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:0.7})}
  mostraAlternativas(l);
  const vs=l.v||[];const NV=12;
  const nav=passo?`<div class="mpm-step"><button class="mpm-ib" data-m="passo" data-i="${passo.i-1}" ${passo.i?'':'disabled'} aria-label="${esc(tx('ant'))}">${IC.prev}</button><div><b>${esc(tx('etapa',{i:passo.i+1,n:passo.n}))}</b>${H.m.pinfo&&H.m.pinfo[passo.i]&&(H.m.pinfo[passo.i].t||H.m.pinfo[passo.i].a)?`<span class="mpm-evt">${esc([H.m.pinfo[passo.i].t,H.m.pinfo[passo.i].a].filter(Boolean).join(' · '))}</span>`:''}${passo.r&&passo.r.length?`<button class="mpm-ref" data-m="ler" data-r="${esc(JSON.stringify(passo.r))}">${IC.book}${esc(refTxt(passo.r))}</button>`:''}${nk&&D.lug[nk]?`<span class="mpm-prox">${esc(tx('proxima',{l:nm(D.lug[nk])}))}</span>`:`<span class="mpm-prox">${esc(tx('fim_rota'))}</span>`}</div><button class="mpm-ib" data-m="passo" data-i="${passo.i+1}" ${passo.i<passo.n-1?'':'disabled'} aria-label="${esc(tx('prox'))}">${IC.next}</button></div>`:'';
  const nomes=`${esc(nm(l))}${l.o?` <span class="mpm-orig" lang="${/[\u0590-\u05FF]/.test(l.o)?'he':'el'}">${esc(l.o)}</span>`:''}`;
  const emMapas=D.idx.mapas.filter(m=>m.id!==H.id&&D.mapas[m.id]&&D.mapas[m.id].lugares.some(([s])=>s===k));
  painel(`${nav}<div class="mpm-h fic"><button class="mpm-x" data-m="geral" aria-label="${esc(tx('fechar'))}">${IC.close}</button><h2>${nomes}</h2>
     <p class="mpm-cert ${l.cert}"><i class="cert ${l.cert}"></i><b>${esc(tx('c_'+l.cert))}</b> · ${esc(tx('c_'+l.cert+'_d'))}</p></div>
    <dl class="mpm-dl"><dt>${esc(tx('hoje'))}</dt><dd>${esc(l.hoje?tt(l.hoje):modTx(l.mod))}</dd><dt>${esc(tx('coord'))}</dt><dd>${esc(coordTx(l.ll))}</dd></dl>
    ${l.disc?`<div class="mpm-aviso d"><b>${IC.info}${esc(tx('c_d'))}</b><p>${esc(tt(l.disc))}</p></div>`:''}
    ${l.alt&&l.alt.length?`<h3>${esc(tx('alt'))}</h3><ul class="mpm-alt">${l.alt.map(a=>`<li><button data-m="alt" data-ll="${a[1]},${a[2]}">${IC.pin}${esc(modTx(a[0]))}</button></li>`).join('')}</ul>`:''}
    ${l.ctx?`<h3>${esc(tx('ctx'))}</h3><p>${esc(tt(l.ctx))}</p>`:''}
    ${l.imp?`<h3>${esc(tx('imp'))}</h3><p>${esc(tt(l.imp))}</p>`:''}
    ${l.pes&&l.pes.length?`<h3>${esc(tx('pes'))}</h3><div class="mpm-pes">${l.pes.map(p=>`<span>${esc(tt(p))}</span>`).join('')}</div>`:''}
    ${l.ev&&l.ev.length?`<h3>${esc(tx('ev'))}</h3><div class="mpm-evs">${l.ev.map(e=>`<button class="mpm-ev" data-m="ler" data-r="${esc(JSON.stringify(e[2]))}"><span>${esc(e[LI()])}</span><em>${IC.book}${esc(refTxt(e[2]))}</em></button>`).join('')}</div>`:''}
    ${vs.length?`<h3>${esc(tx('vers',{n:vs.length}))}</h3><div class="mpm-vs" id="mpmVs">${vs.slice(0,NV).map(v=>`<button data-m="ler" data-r="${esc(JSON.stringify(vCode(v)))}">${esc(refTxt(vCode(v)))}</button>`).join('')}${vs.length>NV?`<button class="mais" data-m="todos" data-k="${k}">${esc(tx('ver_todos',{n:vs.length}))}</button>`:''}</div>`:''}
    ${emMapas.length?`<h3>${esc(tx('lugar_mapas'))}</h3><div class="mpm-pes">${emMapas.map(m=>`<button data-m="mapa" data-id="${m.id}" data-l="${k}">${!m.free&&!prem()?IC.lock:IC.map}${esc(tt(m.t))}</button>`).join('')}</div>`:''}
    <div class="mpm-acts"><button class="btn sm ghost" data-m="favl" data-k="${k}" aria-pressed="${isFav('l:'+k)}">${IC.star}${esc(isFav('l:'+k)?tx('desfav'):tx('fav'))}</button>${H.modo==='editor'?`<button class="btn sm gold" data-m="inserir" data-k="${k}">${IC.ins}${esc(tx('inserir'))}</button>`:''}</div>
    <p class="mpm-src">${esc(tx('src_l'))}${l.ctx?' · '+esc(LANG()==='pt'?'Textos: Meu Púlpito':'Textos: Meu Púlpito'):''}</p>`);
  rotulos()}
function mostraAlternativas(l){if(!H.map)return;if(H.lay.alt){H.map.removeLayer(H.lay.alt);H.lay.alt=null}if(!l||!l.alt||!l.alt.length)return;
  const g=L.layerGroup();l.alt.forEach(a=>L.marker([a[1],a[2]],{pane:'lug',interactive:false,icon:L.divIcon({className:'mpm-mk',iconSize:null,html:`<span class="mk alt"><i></i><b>${esc(modTx(a[0]))}</b></span>`})}).addTo(g));H.lay.alt=g.addTo(H.map)}

function camadasSheet(){const m=H.m;const it=[['lugares',1],['rotas',(m.rotas||[]).length],['regioes',(m.regioes||[]).length],['antigo',(m.poligonos||[]).length+(m.linhas||[]).length],['estradas',1],['mod',1],['hoje',1]].filter(x=>x[1]);
  openSheet(`<div class="sh-head"><b>${esc(tx('camadas'))}</b><button class="x" data-x="close" aria-label="${esc(tx('fechar'))}">${IC.close}</button></div><div class="mpm-cams">${it.map(([k])=>`<label class="mpm-cam"><input type="checkbox" data-cam="${k}" ${H.cam[k]?'checked':''}><span>${esc(tx('l_'+k))}</span></label>`).join('')}</div>${legendaHtml()}`,{host:H.el});
  const sh=H.el.querySelector('.sheet:last-of-type')||document.querySelector('.ov:last-child .sheet');
  (H.el.querySelectorAll('[data-cam]')||[]).forEach(c=>c.addEventListener('change',()=>{H.cam[c.dataset.cam]=c.checked?1:0;aplicaCamadas()}));
  H.el.querySelectorAll('[data-x=close]').forEach(b=>b.addEventListener('click',()=>closeSheet()))}

function fontesSheet(){const go=f=>{const F=f.fontes;
  openSheet(`<div class="sh-head"><b>${esc(tx('fontes'))}</b><button class="x" data-x="close" aria-label="${esc(tx('fechar'))}">${IC.close}</button></div>
   <p class="sub">${esc(tx('fontes_d'))}</p>
   ${F.map(x=>`<section class="mpm-fonte"><h3>${esc(x.nome)}</h3><dl><dt>${esc(tx('licenca'))}</dt><dd>${esc(x.licenca)}${x.uso_comercial?` · <span class="ok">${esc(tx('comercial'))}</span>`:''}</dd><dt>${esc(tx('versao'))}</dt><dd>${esc(x.versao)}</dd><dt>${esc(tx('usado'))}</dt><dd>${esc(x.usado_para.join('; '))}</dd>${x.obrigacoes.length?`<dt>${esc(tx('obrig'))}</dt><dd>${esc(x.obrigacoes.join('; '))}${x.compartilhar_igual?'<br>'+esc(tx('sa')):''}</dd>`:''}</dl>${x.nao_usado?`<p class="sub">${esc(x.nao_usado)}</p>`:''}${x.url?`<p class="sub">${esc(x.url)}</p>`:''}</section>`).join('')}
   <section class="mpm-fonte"><h3>${esc(tx('como'))}</h3>${Object.entries(f.certeza).map(([k,v])=>`<p><i class="cert ${k}"></i> <b>${esc(LANG()==='pt'?v[0]:v[1])}</b>: ${esc(v[2])}</p>`).join('')}</section>`,{host:H?H.el:undefined,cls:'tall'});
  document.querySelectorAll('[data-x=close]').forEach(b=>b.addEventListener('click',()=>closeSheet()))};
  (D.fontes?Promise.resolve(D.fontes):jget('fontes.json').then(f=>D.fontes=f)).then(go).catch(()=>toast(tx('erro')))}

/* ---------------- guardar para usar sem internet ---------------- */
function lon2x(lon,z){return Math.floor((lon+180)/360*2**z)}
function lat2y(lat,z){const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z)}
async function guardarMapa(){if(!window.caches){toast(tx('off_err'));return}const m=H.m;const b=m.bbox;const urls=new Set([U('indice.json'),U('lugares.json'),U('base.json'),U('m/'+m.id+'.json'),U('fontes.json'),'vendor/leaflet/leaflet.js','vendor/leaflet/leaflet.css','mapas.js','mapas.css?v='+VER]);
  if(m.estradas)urls.add(U('estradas.json'));
  for(let z=Math.max(3,m.z[0]-1);z<=Math.min(15,m.z[1]);z++){const x0=lon2x(b[0],z),x1=lon2x(b[2],z),y0=lat2y(b[3],z),y1=lat2y(b[1],z);if((x1-x0+1)*(y1-y0+1)>400)continue;for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)urls.add(`mapas/relevo/${z}/${x}/${y}.webp`)}
  // um bloco de relevo que responde 404 é mar ou fica fora da área com relevo: não existe, então não há o que guardar
  const L_=[...urls];const c=await caches.open(CACHE_M);let ok=0,feito=0;const bt=H.el.querySelectorAll('[data-m=guardar]');
  const prog=()=>bt.forEach(x=>x.textContent=tx('off_prog',{p:Math.round(feito/L_.length*100)}));
  const fila=L_.slice();const worker=async()=>{while(fila.length){const u=fila.shift();try{if(!(await c.match(u))){const r=await fetch(u);if(r.ok){await c.put(u,r);ok++}else if(r.status===404&&u.includes('/relevo/'))ok++}else ok++}catch(e){}feito++;if(feito%10===0)prog()}};
  prog();await Promise.all([worker(),worker(),worker(),worker()]);
  bt.forEach(x=>x.innerHTML=IC.down+esc(tx('off_guardar')));toast(ok>=L_.length*0.6?tx('off_ok'):tx('off_err'))}
async function limparGuardados(){if(window.caches)await caches.delete(CACHE_M);toast(tx('off_limpo'));usoTxt()}

/* ---------------- inserir no sermão ---------------- */
function inserir(k){if(!prem()){planGate('mapa');return}let m=H.m||null;if(!m)return;const l=k&&D.lug[k];
  if(m.tmp){const r=l&&D.idx.mapas.find(x=>D.mapas[x.id]&&D.mapas[x.id].lugares.some(([s])=>s===k));if(!r){toast(tx('sem_res'));return}m=D.mapas[r.id]}
  const texto=l?tx('ins_lugar',{m:tt(m.t),l:nm(l)}):tx('ins_mapa',{m:tt(m.t)});
  const html=`<p class="mapa" data-mapa="${esc(m.id)}"${l?` data-lugar="${esc(k)}"`:''}>${esc(texto)}</p>`;
  const cb=H.onInsert;fecharCamada();if(cb)cb(html);else if(typeof insertHtmlAfterCaret==='function'){insertHtmlAfterCaret(html);try{edSave()}catch(e){}}toast(tx('inserido'))}

/* ---------------- passagem bíblica ---------------- */
function parseRefAny(r){if(!r)return null;if(typeof r==='object'&&r.b!=null)return {b:+r.b,c:+(r.c||r.ch||1),v1:+(r.v1||0),v2:+(r.v2||r.v1||0)};
  const p=parseRef(String(r));if(!p)return null;return {b:p.b,c:p.ch,v1:p.vs&&p.vs.length?Math.min(...p.vs):0,v2:p.vs&&p.vs.length?Math.max(...p.vs):0}}
async function lugaresDe(r){await carregar();await caps();const p=parseRefAny(r);if(!p)return {lugares:[],mapas:[]};const e=D.caps[p.b+'.'+p.c]||{};
  let ls=e.l||[];if(p.v1){ls=ls.filter(k=>(D.lug[k].v||[]).some(v=>{const [b,c,vv]=v.split('.').map(Number);return b===p.b&&c===p.c&&vv>=p.v1&&vv<=(p.v2||p.v1)}))}
  return {lugares:ls.map(k=>{const l=D.lug[k];return {id:k,nome:nm(l),certeza:l.cert,lat:l.ll[0],lon:l.ll[1]}}),
    mapas:(e.m||[]).map(id=>{const m=mInfo(id);return m&&{id,titulo:tt(m.t),premium:!m.free,bloqueado:!m.free&&!prem()}}).filter(Boolean)}}
async function temPassagem(b,c){try{await caps();const e=D.caps[b+'.'+c];return !!(e&&(e.m||e.l))}catch(e){return false}}
async function passagemSheet(b,c,hostEl,v){await carregar();if(v==null){try{v=BV.b===b&&BV.c===c&&BV.sel&&BV.sel.size?Math.min(...BV.sel):0}catch(e){v=0}}const r=await lugaresDe({b,c});cssMapas();
  const cap=`${t('books',null,LANG())[b]} ${c}`;
  openSheet(`<div class="sh-head"><b>${esc(tx('passagem'))} · ${esc(cap)}</b><button class="x" data-x="close" aria-label="${esc(tx('fechar'))}">${IC.close}</button></div>
   ${r.mapas.length?`<div class="mpm-pmap">${r.mapas.map(m=>`<button class="mpl-card sm${m.bloqueado?' lk':''}" data-mp="mapa" data-id="${m.id}"><span class="mpl-th" style="background-image:url('mapas/capas/${m.id}.webp?v=${VER}')"></span><span class="mpl-tx"><b>${esc(m.titulo)}</b></span><span class="mpl-badge ${m.premium?'prem':'free'}">${m.bloqueado?IC.lock:''}${esc(m.premium?tx('premium'):tx('gratis'))}</span></button>`).join('')}</div>`:`<p class="sub">${esc(tx('nada_pass'))}</p>`}
   ${r.lugares.length?`<h3 class="mpm-sh3">${esc(tx('lug_pass'))}</h3><div class="mpl-lugs">${r.lugares.map(l=>`<button class="mpl-lug" data-mp="lugar" data-k="${l.id}"><i class="cert ${l.certeza}"></i>${esc(l.nome)}</button>`).join('')}</div>`:''}
   <p class="sub mpm-src">${esc(tx('src_l'))}</p>`,{host:hostEl});
  const sh=[...document.querySelectorAll('.sheet')].pop();if(!sh)return;
  sh.addEventListener('click',e=>{if(e.target.closest('[data-x=close]')){closeSheet();return}const b2=e.target.closest('[data-mp]');if(!b2)return;closeSheet();
    if(b2.dataset.mp==='mapa'){abrir({mapa:b2.dataset.id,passagem:{b,c,v}})}
    else abrir({lugar:b2.dataset.k})})}

/* lugar vindo de outra fonte ({nome, en, lat, lon}): nome inglês do OpenBible, nome PT/ES, ou o ponto mais próximo (até 5 km) */
function acharLugar(q){const n=s=>norm(String(s||'').replace(/\s+\d+$/,'')).trim();const E=Object.entries(D.lug);
  const en=n(q.en);let k=en&&(E.find(([,l])=>n(l.en)===en)||[])[0];if(k)return k;
  const nn=n(q.nome);k=nn&&(E.find(([,l])=>l.n.some(x=>n(x)===nn))||[])[0];if(k)return k;
  // nome curto: "Ur" = "Ur dos caldeus", "Sinai" = "Monte Sinai (Horebe)" (só se houver um único candidato)
  if(nn){const base=x=>n(x).split(/\s+\(|\s+(?:dos|das|do|da|de|del|los|las)\s+/)[0].replace(/^(monte|mar|rio|tanque|vale) /,'');const c=E.filter(([,l])=>l.n.some(x=>base(x)===nn));if(c.length===1)return c[0][0]}
  if(q.lat!=null&&q.lon!=null){let best=null,bd=5;for(const [kk,l] of E){const dy=(l.ll[0]-q.lat)*111,dx=(l.ll[1]-q.lon)*111*Math.cos(q.lat*Math.PI/180);const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=kk}}return best}
  return null}

/* períodos da linha do tempo da Central de Estudos -> mapa do atlas (Premium primeiro, senão o grátis mais próximo) */
const PERIODOS={1:['abraao'],2:['exodo'],6:['imperio-persa'],7:['imperio-persa'],8:['imperio-romano'],9:['jesus-ministerio','palestina-jesus'],10:['paulo-2','paulo-1','paulo-roma']};
function mapaDoPeriodo(n){const ids=(PERIODOS[n]||[]).filter(mInfo);return ids.find(podeAbrir)||ids[0]||null}
/* mapa montado na hora com uma lista de lugares (personagem, passagem): só lugares que o atlas já tem; os outros ficam listados, sem inventar posição */
async function abrirLista(o){const ks=[],falta=[],traj=Array.isArray(o.trajeto);const passos=[],info=[],faltaT=[];
  const acha=q=>typeof q==='string'?(D.lug[q]?q:acharLugar({nome:q,en:q})):acharLugar(q||{});
  if(traj){o.trajeto.forEach(e=>{const k=e&&acha(e.lugar);const r=e&&e.ref?parseRefArr(e.ref):[];
      if(k){if(!ks.includes(k))ks.push(k);passos.push([k,r]);info.push({t:e.titulo||'',a:e.ano||''})}
      else faltaT.push([(e&&e.lugar&&(e.lugar.nome||e.lugar.en||e.lugar))||'',e&&e.titulo||'',r])})}
  else (o.lugares||[]).forEach(q=>{const k=acha(q);if(k){if(!ks.includes(k))ks.push(k)}else falta.push(typeof q==='string'?q:(q&&(q.nome||q.en))||'')});
  if(!ks.length){toast(tx('sem_res'));return}
  const ll=ks.map(k=>D.lug[k].ll);const la=ll.map(p=>p[0]),lo=ll.map(p=>p[1]);const pad=ks.length>1?0.25:0.6;
  const tit=o.titulo||tx('lista_t');const fl=falta.filter(Boolean);
  const nota=traj?tx('traj_nota'):tx('lista_nota')+(fl.length?' '+tx('lista_falta',{l:fl.join(', ')}):'');
  D.mapas._lista={id:'_lista',tmp:true,free:true,t:[tit,tit],sub:[o.sub||'',o.sub||''],nota:[nota,nota],bbox:[Math.min(...lo)-pad,Math.min(...la)-pad,Math.max(...lo)+pad,Math.max(...la)+pad],z:[3,13],
    lugares:ks.map(k=>[k,1]),fontes:['ob','ne','tt'],regioes:[],rotas:[],poligonos:[],linhas:[],estradas:false,
    paradas:traj&&passos.length>1?passos:undefined,pinfo:traj?info:undefined,seq:traj&&passos.length>1,faltaT:traj?faltaT:undefined};
  await abrirMapa('_lista',{modo:o.modo})}
function parseRefArr(x){const p=parseRefAny(x);return p?[p.b,p.c,p.v1||0,p.v2&&p.v2!==p.v1?p.v2:0]:[]}

/* ---------------- abrir ---------------- */
async function abrir(o){o=o||{};try{await carregar()}catch(e){toast(tx('erro'));return}
  if(o.onInsert){o.modo='editor'}
  if(o.periodo!=null){const id=mapaDoPeriodo(o.periodo);if(!id){toast(tx('sem_periodo'));await abrirBiblioteca(o);return}o.mapa=id}
  if(Array.isArray(o.lugares)||Array.isArray(o.trajeto)){await abrirLista(o);if(H)H.onInsert=o.onInsert;return}
  if(o.lugar&&typeof o.lugar==='object'){o.lugar=acharLugar(o.lugar);if(!o.lugar){toast(tx('sem_res'));return}}
  if(o.ref&&o.mapa&&!o.passagem){const p=parseRefAny(o.ref);if(p)o.passagem={b:p.b,c:p.c,v:p.v1}}
  if(o.mapa){if(!podeAbrir(o.mapa)){planGate('mapa');return}let passo=null;
    if(o.passagem){const m=await mapa(o.mapa).catch(()=>null);const ps=m&&((m.rotas||[]).find(r=>r.paradas.length)||{}).paradas||m&&(m.paradas||m.ordem)||[];
      const pc=o.passagem,noCap=([,r])=>r[0]===pc.b&&(r[1]===pc.c||(r[4]&&r[1]<=pc.c&&r[4]>=pc.c));
      // com versículo (ex.: Atos 16:12): a parada cujo trecho contém o versículo; senão a primeira do capítulo
      let i=pc.v?ps.findIndex(([,r])=>r[0]===pc.b&&r[1]===pc.c&&r[2]&&r[2]<=pc.v&&(r[3]||r[2])>=pc.v&&!r[4]):-1;if(i<0)i=ps.findIndex(noCap);if(i>=0)passo=i}
    await abrirMapa(o.mapa,{lugar:o.lugar,modo:o.modo,passo});if(H)H.onInsert=o.onInsert;return}
  if(o.lugar){// abre no primeiro mapa (grátis primeiro) que contém o lugar
    await Promise.all(D.idx.mapas.map(m=>mapa(m.id).catch(()=>null)));
    const ms=D.idx.mapas.filter(m=>D.mapas[m.id]&&D.mapas[m.id].lugares.some(([s])=>s===o.lugar)).sort((a,b)=>b.free-a.free);
    const pick=ms.find(m=>podeAbrir(m.id))||ms[0];if(!pick){toast(tx('erro'));return}
    if(!podeAbrir(pick.id)){planGate('mapa');return}await abrirMapa(pick.id,{lugar:o.lugar,modo:o.modo});if(H)H.onInsert=o.onInsert;return}
  if(o.ref){const p=parseRefAny(o.ref);if(p){passagemSheet(p.b,p.c);return}}
  await abrirBiblioteca(o);if(H)H.onInsert=o.onInsert}

/* ---------------- cliques ---------------- */
function clique(e){const b=e.target.closest('[data-m]');if(!b||!H)return;const a=b.dataset.m;e.preventDefault();
  if(a==='voltar'){if(H.id&&H.voltarBib){H.voltarBib=false;abrirBiblioteca({modo:H.modo});return}fecharCamada();return}
  if(a==='cat'){H.cat=b.dataset.k;H.el.querySelectorAll('.mpl-chips .chip').forEach(c=>c.classList.toggle('on',c===b));desenhaLista();return}
  if(a==='mapa'){const id=b.dataset.id;if(!podeAbrir(id)){planGate('mapa');return}const modo=H.modo,cb=H.onInsert,daBib=!H.id;abrirMapa(id,{modo,lugar:b.dataset.l}).then(()=>{if(H){H.onInsert=cb;H.voltarBib=daBib}});return}
  if(a==='lugar'){const k=b.dataset.k;if(H.map&&H.mk&&H.mk[k]){mostraLugar(k);return}const modo=H.modo,cb=H.onInsert;abrir({lugar:k,modo}).then(()=>{if(H){H.onInsert=cb;H.voltarBib=true}});return}
  if(a==='geral'){mostraAlternativas(null);Object.values(H.mk||{}).forEach(mk=>{const el=mk.getElement&&mk.getElement();el&&el.firstElementChild&&el.firstElementChild.classList.remove('sel','atual','prox')});painelMapa();return}
  if(a==='passo'){irPasso(+b.dataset.i);return}
  if(a==='ler'){const r=JSON.parse(b.dataset.r);lerRef(r);return}
  if(a==='todos'){const l=D.lug[b.dataset.k];const el=H.el.querySelector('#mpmVs');el.innerHTML=l.v.map(v=>`<button data-m="ler" data-r="${esc(JSON.stringify(vCode(v)))}">${esc(refTxt(vCode(v)))}</button>`).join('');return}
  if(a==='alt'){const [la,lo]=b.dataset.ll.split(',').map(Number);H.map.flyTo([la,lo],Math.max(H.map.getZoom(),(H.z0||6)+1.5),{duration:0.6});return}
  if(a==='fav'){const on=togFav('m:'+H.id);b.setAttribute('aria-pressed',isFav('m:'+H.id));if(on!==false&&prem())toast(on?tx('favs')+' ✓':tx('desfav'));return}
  if(a==='favl'){const k=b.dataset.k;togFav('l:'+k);if(prem()){b.setAttribute('aria-pressed',isFav('l:'+k));b.innerHTML=IC.star+esc(isFav('l:'+k)?tx('desfav'):tx('fav'))}return}
  if(a==='camadas'){camadasSheet();return}
  if(a==='fontes'){fontesSheet();return}
  if(a==='zin'){H.map.zoomIn(0.75);return}if(a==='zout'){H.map.zoomOut(0.75);return}if(a==='fit'){H.map.flyToBounds(H.bounds,Object.assign(encaixe(),{animate:true,duration:0.6}));return}
  if(a==='grip'){if(b._arrastou)return;estado(H.panelState==='open'?'peek':H.panelState==='min'?'peek':'open');return}
  if(a==='painel'){estado(H.panelState==='min'?(innerWidth>=900?'open':'peek'):'min');return}
  if(a==='inserir'){inserir(b.dataset.k||H.sel);return}
  if(a==='guardar'){guardarMapa();return}
  if(a==='limpar'){limparGuardados();return}
  if(a==='tentar'){const id=H.id,modo=H.modo;fecharCamada(true);P0=null;id?abrirMapa(id,{modo}):abrirBiblioteca({modo});return}
}
/* ler um versículo sem sair do mapa (comparar versões); capítulo inteiro: abre a Bíblia */
function lerRef(r){if(r[2]){const s=refName(r[0],r[1],r[3]&&!r[4]?Array.from({length:Math.min(r[3]-r[2]+1,40)},(_,i)=>r[2]+i):[r[2]],LANG());compareRef(s,H.el,LANG());return}
  if(view.overlay==='editor'||view.overlay==='preach'){toast(refTxt(r));return}fecharCamada();xrGo(refCode(r))}

/* ---------------- biblioteca dentro de outro contêiner (Central de Estudos) ---------------- */
async function render(el){cssMapas();el.innerHTML=`<div class="mpl-emb"><p class="mpm-load">${esc(tx('carregando'))}</p></div>`;try{await carregar()}catch(e){el.innerHTML=`<div class="mpm-err"><p>${esc(tx('erro'))}</p></div>`;return}
  const ms=[...D.idx.mapas].sort((a,b)=>b.free-a.free);
  el.innerHTML=`<div class="mpl-emb"><div class="mpl-list">${ms.map(cardMapa).join('')}</div><button class="btn sm ghost" data-mpe="lib">${IC.search}${esc(tx('buscar'))}</button></div>`;
  el.onclick=e=>{const b=e.target.closest('[data-m=mapa],[data-mpe]');if(!b)return;e.preventDefault();if(b.dataset.mpe)abrir({});else abrir({mapa:b.dataset.id})}}

return {abrir,render,lugaresDe,temPassagem,passagem:passagemSheet,fechar:()=>fecharCamada(),aberto:()=>!!H,_D:D};
})()
