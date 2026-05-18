/* lib.js — funções puras testáveis (sem DOM/globais). Importado por index.html e tests.html */

/* === CLASSIFY EVENT === */
export function classifyEvent(etl){
  if(!etl)return"sys";
  var t=etl.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  if(/conclus|decorrido|publicado|disponibiliz|baixa|carga|distribui|juntada\s*auto|transito\s*em|pagamento|custas|guias|recolhimento|deposito|outros/.test(t))return"sys";
  if(/sentenc|julgad[oa]|improced|proced(?!im)|absolv|conden|homolog/.test(t))return(/outro\s*processo/.test(t))?"sys":"sent";
  if(/decisao|interlocut|tutela|liminar|antecipa|despacho.*decisao|decisao.*despacho/.test(t))return"dec";
  if(/peticao|inicial|replica|aditamento|requerimento(?!\s*d[eo]\s*r)|pedido|emenda/.test(t))return"pet-a";
  if(/contestac|impugnac|embarg|excecao|reconven|contramin/.test(t))return"pet-d";
  if(/despacho/.test(t))return"judge";
  if(/ato\s*ordin/.test(t))return"ato";
  if(/intimac|expedid|certificad|ciencia/.test(t))return"intim";
  if(/certidao|mandado|oficio|comunicac|audiencia/.test(t))return"judge";
  return"sys"}

/* === SHARE POSITION (UTF-8 safe; aceita códigos legados ASCII) === */
export function encodePos(p,n){try{return btoa(unescape(encodeURIComponent(JSON.stringify({p,n})))).replace(/=/g,"")}catch(e){return""}}
export function decodePos(code){
  if(!code)return null;
  try{var pad=code+"====".substring(0,(4-code.length%4)%4);var s=atob(pad);
    try{return JSON.parse(decodeURIComponent(escape(s)))}
    catch(_){try{return JSON.parse(s)}catch(e2){return null}}}
  catch(e){return null}}

/* === PARSE CAPA (núcleo puro; recebe texto já com \n entre linhas) === */
var _roleCut=/\s+(?:EXEQUENTE|EXECUTAD[OA]?|AUTOR[A]?|R[EÉ]US?|R[EÉ]A|REQUER\w*|IMPETR\w*|V[IÍ]TIMA|ADVOGAD[OA]|OAB|CPF|CNPJ)\b/i;
export function parseCapaText(ct){
  var d={},m;if(!ct)return d;
  m=ct.match(/\d{7}[\-\.]\d{2}[\.\-]\d{4}[\.\-]\d[\.\-]\d{2}[\.\-]\d{4}/);if(m)d.numero=m[0];
  var cp=[/EXECU..O DE T.TULO EXTRAJUDICIAL/i,/CUMPRIMENTO DE SENTEN.A/i,/EMBARGOS . EXECU/i,/PROCEDIMENTO COMUM/i,/A..O DE COBRAN.A/i,/A..O PENAL/i,/MEDI.AS PROTET/i];
  for(var i=0;i<cp.length;i++){m=ct.match(cp[i]);if(m){d.classe=m[0];break}}
  m=ct.match(/autua..o:\s*(\d{2}\/\d{2}\/\d{4})/i);if(m)d.autuacao=m[1];
  m=ct.match(/Valor da Causa:\s*R?\$?\s*([\d\.,]+)/i);if(m)d.valor="R$ "+m[1];
  d.partes=[];
  [[/EXEQUENTE\s+([^\n]{5,80})/i,"Exequente"],[/AUTOR[A]?\s+([^\n]{5,80})/i,"Autor"],[/EXECUTADO\s+([^\n]{5,80})/i,"Executado"],[/R[EÉ]U\s+([^\n]{5,80})/i,"Réu"],[/V.TIMA\s+([^\n]{5,80})/i,"Vítima"]].forEach(([re,role])=>{
    m=ct.match(re);
    if(m){var nm=m[1].replace(/\s*[-\(].*Pessoa.*/i,"").split(_roleCut)[0].trim().substring(0,80);
      if(nm.length>=3)d.partes.push({role,name:nm})}});
  return d}
