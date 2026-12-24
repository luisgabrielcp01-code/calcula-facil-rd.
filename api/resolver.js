// Sustituye api/resolver.js en GitHub por este archivo.
// Configura GEMINI_API_KEY como variable de entorno en Vercel.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'Metodo no permitido'});
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({error:'Falta GEMINI_API_KEY en Vercel.'});
  const {text, image} = req.body || {};
  if (typeof text !== 'string' || text.length > 4000) return res.status(400).json({error:'Texto invalido.'});
  if (image && (typeof image !== 'string' || image.length > 6000000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image))) return res.status(400).json({error:'Imagen invalida o demasiado grande.'});
  if (!text.trim() && !image) return res.status(400).json({error:'Escribe un problema o selecciona una foto.'});
  const parts = [{text:'Resuelve este problema matematico en espanol. Si hay foto, transcribe el enunciado antes de resolver. Explica paso a paso, comprueba el resultado y usa unidades cuando corresponda. Si no puedes leer el problema, dilo sin inventar. Problema: '+(text||'ver fotografia')}];
  if (image) {
    const match = image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    parts.push({inline_data:{mime_type:match[1],data:match[2]}});
  }
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{maxOutputTokens:1800}})
    });
    const data = await response.json();
    if (!response.ok) {
      const code = response.status;
      const message = code===429?'Limite gratuito alcanzado. Intenta mas tarde.':code===401||code===403?'Clave de Gemini sin permisos o invalida.':code===404?'Modelo no disponible para tu proyecto.':'Gemini no pudo procesar la solicitud.';
      console.error('Gemini error HTTP',code,data?.error?.status||'');
      return res.status(502).json({error:message+' (HTTP '+code+')'});
    }
    const solution=(data.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('\n').trim();
    return res.status(200).json({solution:solution||'No se obtuvo respuesta. Intenta con una imagen mas clara.'});
  } catch(e) {
    console.error('Gemini connection error',e?.message);
    return res.status(502).json({error:'Error de conexion con Gemini.'});
  }
}
