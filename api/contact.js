// Vercel serverless function: /api/contact
// Required environment variables:
// RESEND_API_KEY (CONTACT_TO and CONTACT_FROM are optional, defaults below)
// Every enquiry is emailed with a PDF copy attached.
const buildPdf = require('../lib/enquiry-pdf');
// Optional robust rate limiting: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const safe = (v, max=3000) => String(v || '').trim().slice(0,max);
async function rateLimit(ip) {
  const url=process.env.UPSTASH_REDIS_REST_URL, token=process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return; // Configure Upstash for persistent distributed rate limiting in production.
  const key='portfolio-contact:'+ip;
  const r=await fetch(url+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify([['INCR',key],['EXPIRE',key,3600]])});
  if(!r.ok) throw new Error('Rate-limit service unavailable');
  const data=await r.json(); const count=Number(data?.[0]?.result||0);
  if(count>5) { const e=new Error('Too many messages. Please try again later.'); e.status=429; throw e; }
}
module.exports = async (req,res) => {
  res.setHeader('Content-Type','application/json');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
  const {RESEND_API_KEY,CONTACT_TO='karanpalveer@gmail.com',CONTACT_FROM='Portfolio <onboarding@resend.dev>'}=process.env;
  if(!RESEND_API_KEY) return res.status(503).json({error:'Email delivery is not configured yet. Please email karanpalveer@gmail.com directly.'});
  const body=req.body||{};
  if(safe(body.website,200)) return res.status(200).json({ok:true}); // Honeypot
  const name=safe(body.name,100), email=safe(body.email,254), phone=safe(body.phone,40), subject=safe(body.subject,160), purpose=safe(body.purpose,80), message=safe(body.message,4000);
  if(name.length<2||!EMAIL_RE.test(email)||!subject||!purpose||message.length<10) return res.status(400).json({error:'Please check the required fields and try again.'});
  try {
    const forwarded=req.headers['x-forwarded-for']||'unknown'; const ip=String(forwarded).split(',')[0].trim();
    await rateLimit(ip);
    const text=`New portfolio enquiry\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone||'Not provided'}\nSubject: ${subject}\nPurpose: ${purpose}\n\nMessage:\n${message}`;
    const submitted=new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
    const pdf=buildPdf({name,email,phone:phone||'Not provided',subject,purpose,message,submitted});
    const filename=`Enquiry-${name.replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'visitor'}.pdf`;
    const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:CONTACT_FROM,to:[CONTACT_TO],reply_to:email,subject:`Portfolio enquiry: ${subject}`,text,attachments:[{filename,content:pdf.toString('base64')}]})});
    const result=await mail.json().catch(()=>({}));
    if(!mail.ok) return res.status(502).json({error:'Email provider could not deliver the message. Please try again or email directly.'});
    return res.status(200).json({ok:true,id:result.id});
  } catch(err) {
    return res.status(err.status||503).json({error:err.status===429?err.message:'Contact service is temporarily unavailable. Please email directly.'});
  }
};
