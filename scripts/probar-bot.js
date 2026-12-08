const path=require('path'), http=require('http'), crypto=require('crypto');
const API=process.argv[2]||path.join(__dirname,'..','api');
process.env.WHATSAPP_VERIFY='intae-prueba'; process.env.WHATSAPP_PHONE_ID='123'; process.env.WHATSAPP_TOKEN='x';
const enviados=[];
global.fetch=async(url,opt)=>{enviados.push(JSON.parse(opt.body)); return {ok:true,status:200,text:async()=>''};};
const handler=require(path.join(API,'whatsapp.js'));
const {responder}=require(path.join(API,'_bot.js'));
let fallos=0; const ok=(c,m)=>{ if(!c){fallos++; console.log('FALLA:',m);} };
// límites
const revisar=(salidas,etq)=>{ for(const s of salidas){ if(s.type==='interactive'){ const i=s.interactive;
  ok(i.body.text.length<=1024,etq+' body');
  if(i.type==='list'){ ok(i.action.button.length<=20,etq+' boton'); let n=0; for(const sec of i.action.sections){ ok(sec.title.length<=24,etq+' seccion '+sec.title); for(const r of sec.rows){n++; ok(r.title.length<=24,etq+' fila '+r.title); ok(r.description.length<=72,etq+' desc '+r.description); ok(r.id.length<=200,'id');}} ok(n<=10,etq+' max 10 filas'); }
  if(i.type==='button'){ ok(i.action.buttons.length<=3,etq+' 3 botones'); for(const b of i.action.buttons) ok(b.reply.title.length<=20,etq+' boton '+b.reply.title); }
 } else if(s.type==='text') ok(s.text.body.length<=4096,etq+' texto'); } };
const T=(body)=>({from:'50499999999',id:'wamid.X',type:'text',text:{body}});
const L=(id)=>({from:'50499999999',id:'wamid.Y',type:'interactive',interactive:{type:'list_reply',list_reply:{id,title:''}}});
const B=(id)=>({from:'50499999999',id:'wamid.Z',type:'interactive',interactive:{type:'button_reply',button_reply:{id,title:''}}});
const casos=[['Hola',T('Hola'),'list'],['menú',T('MENÚ'),'list'],['3',T('3'),'text'],['carreras',T('¿Qué carreras tienen?'),'list'],
 ['informática',T('quiero estudiar informática'),'text'],['matrícula',T('cómo es la matrícula?'),'text'],['acelerado',T('bch acelerado'),'text'],
 ['bch',T('BCH'),'text'],['sin sentido',T('asdfgh'),'text'],['lista carreras',L('m_carreras'),'list'],['lista c_coo',L('c_coo'),'text'],
 ['boton menu',B('menu'),'list'],['boton humano',B('m_humano'),'text'],['imagen',{from:'1',id:'i',type:'image'},'text']];
for(const [n,m,tipo] of casos){ const r=responder(m); revisar(r,n); const t=r[0].type==='interactive'?r[0].interactive.type:'text'; ok(t===tipo,`${n}: esperaba ${tipo}, dio ${t}`); console.log(`✓ ${n.padEnd(15)} → ${r.length} msg, primero: ${t}${t==='text'?' «'+r[0].text.body.split('\n')[0].slice(0,50)+'»':''}`); }
for(const c of require(path.join(API,'_contenido.js')).CARRERAS) revisar(responder(L(c.id)),c.id);
// webhook
function llamar(method,url,body,headers={}){ return new Promise(res=>{ const srv=http.createServer((q,s)=>handler(q,s)); srv.listen(0,()=>{ const r=http.request({port:srv.address().port,method,path:url,headers:{'content-type':'application/json',...headers}},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>{srv.close();res([rr.statusCode,d]);});}); if(body) r.write(body); r.end(); }); }); }
(async()=>{
 let [st,d]=await llamar('GET','/api/whatsapp?hub.mode=subscribe&hub.verify_token=intae-prueba&hub.challenge=777'); ok(st===200&&d==='777','verificacion ok'); console.log('✓ verificación webhook',st,d);
 [st]=await llamar('GET','/api/whatsapp?hub.mode=subscribe&hub.verify_token=malo&hub.challenge=1'); ok(st===403,'verificacion mala'); console.log('✓ token incorrecto',st);
 const payload=JSON.stringify({object:'whatsapp_business_account',entry:[{changes:[{field:'messages',value:{messages:[T('hola')]}}]}]});
 enviados.length=0; [st]=await llamar('POST','/api/whatsapp',payload); ok(st===200,'post'); ok(enviados.length===2&&enviados[0].status==='read'&&enviados[1].to==='50499999999','envios'); console.log('✓ POST mensaje → enviados:',enviados.map(e=>e.status||e.type).join(', '));
 enviados.length=0; [st]=await llamar('POST','/api/whatsapp',JSON.stringify({entry:[{changes:[{field:'messages',value:{statuses:[{}]}}]}]})); ok(st===200&&enviados.length===0,'status ignorado'); console.log('✓ notificación de estado ignorada');
 process.env.WHATSAPP_APP_SECRET='s3cr3t';
 const firma='sha256='+crypto.createHmac('sha256','s3cr3t').update(payload).digest('hex');
 [st]=await llamar('POST','/api/whatsapp',payload,{'x-hub-signature-256':firma}); ok(st===200,'firma buena'); 
 [st]=await llamar('POST','/api/whatsapp',payload,{'x-hub-signature-256':'sha256=00'}); ok(st===401,'firma mala'); console.log('✓ firma válida 200 / inválida 401');
 console.log(fallos?`\n${fallos} FALLAS`:'\nTODO OK');
})();
