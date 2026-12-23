export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({error:'Método no permitido'});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:'Configura OPENAI_API_KEY en Vercel.'});
  const {text,image}=req.body||{};
  if(typeof text!=='string'||text.length>4000)return res.status(400).json({error:'Texto inválido o demasiado largo.'});
  if(image&&(typeof image!=='string'||image.length>6000000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)))return res.status(400).json({error:'Imagen inválida o demasiado grande.'});
  if(!text.trim()&&!image)return res.status(400).json({error:'Introduce un problema o una fotografía.'});
  const content=[{type:'input_text',text:'Resuelve el problema matemático en español. Transcribe primero el enunciado si hay foto, muestra pasos claros, unidades y verificación. Si no es legible, indícalo sin inventar. Problema: '+(text||'en la fotografía')}];
  if(image)content.push({type:'input_image',image_url:image});
  try{const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Authorization':'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4.1-mini',input:[{role:'user',content}],max_output_tokens:1200,store:false})});const data=await response.json();if(!response.ok)return res.status(502).json({error:'No se pudo completar la consulta con OpenAI. Revisa la clave, saldo y configuración.'});const solution=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');return res.status(200).json({solution:solution||'No se obtuvo una respuesta legible.'})}catch{return res.status(502).json({error:'Error de conexión con OpenAI.'})}
}
