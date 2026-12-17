// Only named counters. Do not copy request headers, URLs or form values into events.
const allowed=new Set(["reservar","barbeiro","servico","formulario","fecho","saida","pedido","regresso","vagas","galeria","telefone","verificacao"]);
export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST")return res.status(405).end();
  if(req.headers.origin!=="https://pentehouse.pt"||req.headers["sec-fetch-site"]==="cross-site")return res.status(403).end();
  if(typeof req.body!=="string"||req.body.length>24||!/^([a-z]+):(pt|en)$/.test(req.body))return res.status(400).end();
  const [acao,idioma]=req.body.split(":");
  if(!allowed.has(acao))return res.status(400).end();
  const {PENTE_METRICS_KEY:api_key,PENTE_METRICS_HOST:host}=process.env;
  if(!api_key||!host)return res.status(503).end();
  try{
    const response=await fetch(new URL("/i/v0/e/",host),{
      method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(3000),
      body:JSON.stringify({api_key,event:acao==="verificacao"?"pentehouse_teste":"pentehouse_acao",
        distinct_id:"pentehouse-contador",properties:{acao,idioma,$process_person_profile:false,$geoip_disable:true}})
    });
    return res.status(response.ok?204:502).end();
  }catch{return res.status(502).end()}
}
