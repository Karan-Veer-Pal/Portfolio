const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('DOMContentLoaded',()=>$('#loader')?.classList.add('done'),{once:true});
$('#year').textContent=new Date().getFullYear();

// Theme persistence
const themeSelect=$('#themeSelect');
const savedTheme=localStorage.getItem('karan-portfolio-theme');
if(savedTheme&&['dark','light','aurora'].includes(savedTheme)){document.body.dataset.theme=savedTheme;themeSelect.value=savedTheme;}
themeSelect.addEventListener('change',()=>{document.body.dataset.theme=themeSelect.value;localStorage.setItem('karan-portfolio-theme',themeSelect.value);});

// Mobile navigation
const menuToggle=$('#menuToggle'),navLinks=$('#navLinks');
menuToggle.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});
$$('#navLinks a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));

// Typewriter
const roles=['Data Analyst','MIS Analyst','Business Analyst'];let roleIndex=0,charIndex=0,deleting=false;
function typeRole(){if(reduced){$('#typedRole').textContent=roles[0];return;}const role=roles[roleIndex];$('#typedRole').textContent=role.slice(0,charIndex);if(!deleting&&charIndex<role.length){charIndex++;setTimeout(typeRole,85);}else if(!deleting){deleting=true;setTimeout(typeRole,1400);}else if(charIndex>0){charIndex--;setTimeout(typeRole,40);}else{deleting=false;roleIndex=(roleIndex+1)%roles.length;setTimeout(typeRole,350);}}
typeRole();

// Scroll reveal, active nav and progress
const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target);}}),{threshold:.12});
$$('.reveal').forEach(el=>revealObserver.observe(el));
const sections=$$('main section[id]'),navAnchors=$$('#navLinks a');
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-30% 0px -60% 0px'});
sections.forEach(s=>sectionObserver.observe(s));
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;$('#scrollProgress').style.width=(max>0?scrollY/max*100:0)+'%';},{passive:true});

// Cursor spotlight only for mouse / hover devices
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduced){const glow=$('#cursorGlow');window.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';glow.style.opacity=e.target.closest('.site-header')?'0':'.9';},{passive:true});document.addEventListener('pointerleave',()=>glow.style.opacity='0');}

// Skill category data. Skills from resume are marked as core; broader concepts are labelled as learning/exposure where appropriate.
const skills={
'Programming':[['Python',85,'Core resume skill'],['C Language',70,'Listed technical skill']],
'Databases':[['SQL',86,'Core resume skill'],['PostgreSQL',80,'Core resume skill']],
'Data Analytics':[['Microsoft Excel',92,'Core resume skill'],['Pandas',83,'Python library'],['NumPy',79,'Python library'],['Statistics',74,'Analytical foundation'],['Data Cleaning',90,'Practical experience'],['Exploratory Data Analysis',87,'Practical experience'],['Data Transformation',81,'Resume-supported'],['Data Validation',78,'Analytical workflow']],
'Data Visualization':[['Power BI',84,'Resume-supported'],['Matplotlib',80,'Python library'],['Seaborn',76,'Python library'],['Tableau',65,'Internship exposure']],
'Tools & Platforms':[['Jupyter Notebook',86,'Resume-supported'],['VS Code',91,'Resume-supported'],['Git',72,'Resume-supported'],['GitHub',82,'Resume-supported'],['Microsoft Office',93,'Resume-supported'],['Google Colab',84,'Additional learning tool']],
'Web Technologies':[['HTML',89,'Internship project'],['CSS',82,'Internship project'],['JavaScript',71,'Internship project'],['Bootstrap',68,'Additional web technology'],['WordPress',63,'Freelance project exposure']],
'Soft Skills':[['Analytical Thinking',90,'Resume-listed'],['Problem Solving',88,'Resume-listed'],['Communication',83,'Resume-listed'],['Teamwork',94,'Resume-listed'],['Time Management',81,'Resume-listed'],['Critical Thinking',85,'Professional competency'],['Business Understanding',77,'Professional competency']]
};
function renderSkills(category){$('#skillsDisplay').innerHTML=skills[category].map(([name,level,meta],i)=>`<article class="skill-chip" style="--delay:${i*35}ms"><span>${meta.toUpperCase()}</span><h3>${name}</h3><div class="skill-proficiency" role="img" aria-label="Self-assessed proficiency ${level} percent"><div class="skill-proficiency-track"><i style="--skill-level:${level}%"></i></div><b>${level}%</b></div></article>`).join('');}
renderSkills('Programming');
$$('#skillTabs button').forEach(btn=>btn.addEventListener('click',()=>{$$('#skillTabs button').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderSkills(btn.dataset.skill);}));

// Project filtering
$$('#projectFilters button').forEach(btn=>btn.addEventListener('click',()=>{$$('#projectFilters button').forEach(b=>b.classList.remove('active'));btn.classList.add('active');$$('.project-card').forEach(card=>{const show=btn.dataset.filter==='All'||card.dataset.category===btn.dataset.filter;card.classList.toggle('hidden',!show);});}));

// Analytics workflow, 15 stages
const workflow=[
['Business Understanding','Understand the business context, stakeholders, objectives, and decisions that the analysis needs to support.','A clear business context keeps the analysis focused on a meaningful outcome.','Stakeholder discussions, documentation, Excel','Business objective and success criteria','A retailer wants to understand why sales are increasing while profit is not improving at the same pace.'],
['Problem Definition','Convert the broad business concern into a focused, answerable analytical question.','A precise question prevents unfocused analysis and makes success measurable.','Business requirements, KPI definitions','Problem statement and analytical scope','Define whether margin erosion is associated with discounting, product mix, returns, or operating costs.'],
['Data Collection','Identify and gather the relevant datasets from approved source systems or files.','The analysis can only be as reliable as the relevant data collected.','CSV, Excel, SQL, database exports','Raw source datasets','Collect orders, products, discounts, returns, and regional reference data.'],
['Data Understanding','Inspect the structure, fields, types, records, and meaning of the collected data.','Understanding field meaning helps avoid incorrect joins and interpretations.','Excel, SQL, Python, data dictionary','Data inventory and field definitions','Review order date, revenue, cost, discount, quantity, city, category, and return status.'],
['Data Quality Assessment','Assess completeness, validity, consistency, uniqueness, and accuracy risks.','Quality issues can distort KPIs and conclusions.','Excel, SQL, Python, profiling','Data quality report','Measure missing product costs, duplicate order IDs, invalid dates, and inconsistent city labels.'],
['Data Cleaning','Correct or handle errors, duplicates, missing values, and inconsistent formats using documented rules.','Clean data reduces avoidable analytical errors.','Excel, Power Query, SQL, Pandas','Cleaned dataset and cleaning log','Standardize dates and category labels; investigate duplicate transactions before removing them.'],
['Data Transformation','Create usable fields, standardize structures, join tables, and derive analysis-ready measures.','Transformation aligns source data with the business question.','Power Query, SQL, Pandas','Analysis-ready data model','Calculate gross profit, discount rate, month, and order-level metrics using agreed definitions.'],
['Data Validation','Verify transformed data against source totals, business rules, and expected ranges.','Validation catches errors introduced during cleaning and transformation.','Excel checks, SQL reconciliation','Validated dataset','Reconcile total order count and revenue to the source extract and test date / quantity rules.'],
['Exploratory Data Analysis','Explore distributions, trends, outliers, segments, and relationships in the data.','EDA helps reveal patterns and informs the next analytical steps.','Excel, SQL, Pandas, Matplotlib','EDA findings and charts','Compare profit margin by category, city, discount band, and month.'],
['KPI Development','Define metrics with clear formulas, grain, filters, and business meaning.','Consistent KPI definitions make reporting trustworthy.','Excel, SQL, Power BI','KPI dictionary','Define revenue, gross profit, margin %, discount %, return rate, and average order value.'],
['Hypothesis Testing','Formulate null and alternative hypotheses and use an appropriate statistical test when assumptions are met.','Testing helps assess whether observed differences may reflect more than random variation.','Statistics, Python, Excel','Test result with assumptions and limitations','Test whether average margin differs between discounted and non-discounted orders.'],
['Data Visualization','Choose suitable charts and dashboard layouts to communicate comparisons and trends.','Good visuals make important patterns easier to interpret.','Power BI, Excel, Matplotlib, Tableau','Interactive dashboard','Build monthly trends and category / city profitability views with clear filters.'],
['Insight Generation','Translate verified results into concise observations and business implications.','An insight explains why a finding matters, not just what the chart shows.','EDA results, KPI dashboard','Evidence-backed insights','A category may contribute high revenue but a lower share of total profit because its margin is thinner.'],
['Recommendations','Suggest practical actions linked to findings, constraints, and expected trade-offs.','Recommendations connect analysis to possible business action.','Business context, scenario analysis','Prioritized recommendations','Review discount rules for low-margin products and monitor profit after promotion costs.'],
['Reporting & Documentation','Present the objective, method, assumptions, results, limitations, and next steps.','Documentation makes work understandable, repeatable, and reviewable.','Power BI, Excel, Markdown, presentation tools','Final report and handover','Share the dashboard, KPI definitions, data limitations, and actions for the retail team.']
];
const stepsEl=$('#workflowSteps');
workflow.forEach((item,i)=>{const b=document.createElement('button');b.className='workflow-step'+(i===0?' active':'');b.innerHTML=`<span>${String(i+1).padStart(2,'0')} / 15</span><b>${item[0]}</b>`;b.addEventListener('click',()=>selectWorkflow(i));stepsEl.appendChild(b);});
function selectWorkflow(i){const w=workflow[i];$$('.workflow-step').forEach((b,n)=>b.classList.toggle('active',n===i));$('#workflowIndex').textContent=String(i+1).padStart(2,'0');$('#workflowTitle').textContent=w[0];$('#workflowDescription').textContent=w[1];$('#workflowWhy').textContent=w[2];$('#workflowTools').textContent=w[3];$('#workflowOutput').textContent=w[4];$('#workflowExample').textContent=w[5];}
selectWorkflow(0);

// Contact form: backend must be configured; never show fake success.
// Contact form and Gmail icons. The inbox address is set by the site owner in config.js.
(()=>{
  const form=$('#contactForm'),status=$('#formStatus'),button=$('.submit-button',form),inbox=String(window.PORTFOLIO_EMAIL||'').trim();
  const say=(text,color)=>{status.textContent=text;status.style.color=color;};
  const ready=()=>{button.disabled=false;button.querySelector('span').textContent='Send Message';};
  const done=()=>say('Message sent successfully. Thank you for reaching out!','var(--green)');

  // Gmail icons open a compose window. Phones keep mailto so the mail app opens its compose screen.
  if(inbox&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))$$('.gmail-compose').forEach(a=>{a.href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(inbox);a.target='_blank';a.rel='noreferrer';});

  // Sends the enquiry through FormSubmit with a PDF attached.
  function sendWithPdf(data){
    const submitted=new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
    const relay=document.createElement('form');relay.method='POST';relay.action='https://formsubmit.co/'+inbox;relay.enctype='multipart/form-data';relay.hidden=true;
    const add=(name,value,type='hidden')=>{const field=document.createElement('input');field.type=type;field.name=name;if(value!==null)field.value=value;relay.appendChild(field);return field;};
    ['name','email','phone','subject','purpose','message'].forEach(key=>add(key,String(data[key]||'').trim()||'Not provided'));
    add('_subject','Portfolio enquiry: '+data.subject);add('_template','table');add('_next',location.origin+location.pathname+'?sent=1#contact');
    try{
      const pdf=buildEnquiryPdf({...data,phone:data.phone||'Not provided',submitted});
      const fileName='Enquiry-'+(String(data.name).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'visitor')+'.pdf';
      const box=new DataTransfer();box.items.add(new File([Uint8Array.from(pdf,ch=>ch.charCodeAt(0))],fileName,{type:'application/pdf'}));
      add('attachment',null,'file').files=box.files;
    }catch(error){console.warn('PDF could not be attached',error);}
    document.body.appendChild(relay);
    say('One quick step: tick the "I am not a robot" box on the next page to send your message.','var(--muted)');
    relay.submit();
  }

  const unavailable=()=>say('The contact form is not available right now. Please use the email link on this page.','#f59e0b');
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form).entries());
    if(data.website){done();form.reset();return;}
    if(location.protocol==='file:'){say('This form sends once the website is online. Until then, please use the email link on this page.','#f59e0b');return;}
    button.disabled=true;button.querySelector('span').textContent='Sending...';say('Sending your message securely...','var(--muted)');
    let res=null,result={};
    try{res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout?.(9000)});result=await res.json().catch(()=>({}));}catch(error){res=null;}
    if(res&&res.ok&&result.success){done();form.reset();ready();return;}
    if(res&&(res.status===400||res.status===429)&&result.error){say(result.error,'#f59e0b');ready();return;}
    if(inbox){sendWithPdf(data);return;}
    unavailable();ready();
  });
  addEventListener('pageshow',e=>{if(e.persisted){ready();say('Your message is emailed to Karan along with a PDF copy.','var(--muted)');}});
  if(new URLSearchParams(location.search).get('sent')==='1'){done();history.replaceState(null,'',location.pathname+'#contact');}
})();
$('#backToTop').addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));


// Decorative animated data background. This layer does not interact with or alter page content.
(()=>{
  const canvas=document.getElementById('dataMatrixBackground');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glyphs='0123456789';
  const labels=['SQL','PYTHON','PANDAS','KPI','SELECT *','AVG()','JOIN','EXCEL','POWER BI','DATA','%','∑','↗','01','10'];
  let width=0,height=0,dpr=1,columns=[],nodes=[],last=0,raf=0,paused=document.hidden;
  const rand=(a,b)=>Math.random()*(b-a)+a;
  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,1.5);width=window.innerWidth;height=window.innerHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
    const step=width<600?24:30,count=Math.ceil(width/step);
    columns=Array.from({length:count},(_,i)=>({x:i*step,y:rand(-height,0),speed:rand(.35,1.05),length:Math.floor(rand(5,15)),alpha:rand(.18,.65)}));
    nodes=Array.from({length:Math.max(12,Math.floor(width/85))},()=>({x:rand(0,width),y:rand(0,height),vx:rand(-.13,.13),vy:rand(-.12,.12),r:rand(1,2.1)}));
  }
  function themeColors(){
    const s=getComputedStyle(document.body);
    return {cyan:s.getPropertyValue('--cyan').trim()||'#22d3ee',green:s.getPropertyValue('--green').trim()||'#10b981',blue:s.getPropertyValue('--blue').trim()||'#2563eb'};
  }
  function draw(time){
    raf=0;if(paused)return;
    if(time-last<40&&!reduced){raf=requestAnimationFrame(draw);return;}last=time;
    ctx.clearRect(0,0,width,height);const c=themeColors();
    // Faint data-network nodes and connecting lines.
    nodes.forEach((n,i)=>{
      if(!reduced){n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>width)n.vx*=-1;if(n.y<0||n.y>height)n.vy*=-1;}
      ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fillStyle=c.cyan+'66';ctx.fill();
      for(let j=i+1;j<nodes.length;j++){const m=nodes[j],dx=n.x-m.x,dy=n.y-m.y,d=Math.hypot(dx,dy);if(d<125){ctx.strokeStyle=c.blue+(Math.round((1-d/125)*22)).toString(16).padStart(2,'0');ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(m.x,m.y);ctx.stroke();}}
    });
    // Falling numeric streams.
    ctx.font='11px monospace';columns.forEach(col=>{
      for(let k=0;k<col.length;k++){const y=col.y-k*17;if(y<-20||y>height+20)continue;ctx.fillStyle=k===0?c.green+'cc':c.cyan+Math.round(col.alpha*(1-k/col.length)*150).toString(16).padStart(2,'0');ctx.fillText(glyphs[Math.floor((col.x+y+time/30)%glyphs.length)],col.x,y);}
      if(!reduced){col.y+=col.speed*1.8;if(col.y-col.length*17>height) {col.y=rand(-220,-20);col.speed=rand(.35,1.05);}}
    });
    // Occasional analytics labels, kept subtle and behind the content.
    ctx.font='10px monospace';labels.forEach((label,i)=>{const x=(i*197+time*.006*(i%2?1:-1))%(width+180)-70,y=(i*137+80)%(height+30);ctx.fillStyle=(i%3===0?c.green:c.cyan)+'38';ctx.fillText(label,x,y);});
    if(!reduced)raf=requestAnimationFrame(draw);
  }
  function start(){if(!paused&&!raf)raf=requestAnimationFrame(draw);}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
  document.addEventListener('visibilitychange',()=>{paused=document.hidden;if(paused)stop();else start();});
  window.addEventListener('resize',()=>{resize();if(!reduced)start();else draw(performance.now());},{passive:true});
  const theme=document.getElementById('themeSelect');if(theme)theme.addEventListener('change',()=>{if(reduced)draw(performance.now());});
  resize();if(reduced)draw(0);else start();
})();


// Skill bars start filling when the section is actually on screen.
(()=>{const box=$('#skillsDisplay');new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){box.classList.add('in-view');o.disconnect();}},{threshold:.2}).observe(box);})();

// Academic path line draws itself when visible.
(()=>{const path=$('#eduPath');if(!path)return;new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){path.classList.add('drawn');o.disconnect();}},{threshold:.2}).observe(path);})();

// Interactive data pipeline: raw -> clean -> analyze -> visualize -> decide (illustrative sample data).
(()=>{
  const lab=$('#dataLab'),canvas=$('#labCanvas');if(!lab||!canvas)return;
  const ctx=canvas.getContext('2d'),tip=$('#labTip'),play=$('#labPlay'),stageButtons=$$('.lab-stages button',lab);
  const regions=['North','South','East','West','Central'],months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let records=[],stage=0,W=0,H=0,raf=0,visible=false,playing=!reduced,timer=0,stageStart=0,hover=null;
  const rand=(a,b)=>a+Math.random()*(b-a);
  function makeData(){
    records=Array.from({length:70},(_,i)=>{const month=i%12,region=Math.floor(Math.random()*5);
      return{month,region,value:Math.round(22+month*4.2+rand(-15,15)+region*2.5),issue:null,rx:rand(.04,.96),ry:rand(.08,.92),phase:rand(0,6.28),x:rand(0,600),y:rand(0,300),a:1,tx:0,ty:0,ta:1};});
    const kinds=['Missing value','Duplicate row','Outlier'];
    for(let n=0;n<12;n++){const r=records[n*5+2];r.issue=kinds[n%3];if(n%3===2)r.value=Math.round(rand(150,220));}
  }
  const clean=()=>records.filter(r=>!r.issue);
  const totals=()=>regions.map((_,i)=>clean().filter(r=>r.region===i).reduce((t,r)=>t+r.value,0));
  const best=()=>{const t=totals();return t.indexOf(Math.max(...t));};
  function layout(){
    const pad={l:34,r:14,t:18,b:30},w=W-pad.l-pad.r,h=H-pad.t-pad.b,good=clean();
    records.forEach(r=>{r.ta=1;r.tx=pad.l+r.rx*w;r.ty=pad.t+r.ry*h;});
    if(stage===1){const cols=W<520?8:14,rows=Math.ceil(good.length/cols);
      records.forEach(r=>{if(r.issue){r.ta=0;r.ty=H+20;}});
      good.forEach((r,i)=>{r.tx=pad.l+(i%cols+.5)*w/cols;r.ty=pad.t+(Math.floor(i/cols)+.5)*h/rows;});}
    if(stage===2){records.forEach(r=>{if(r.issue){r.ta=0;return;}r.tx=pad.l+(r.month+.5)*w/12+(r.region-2)*3;r.ty=pad.t+h-Math.min(r.value,100)/100*h;});}
    if(stage>=3){const groups=regions.map((_,i)=>good.filter(r=>r.region===i)),max=Math.max(...totals()),slot=w/5,per=4,cell=Math.min(12,slot*.62/per);
      records.forEach(r=>{if(r.issue)r.ta=0;});
      groups.forEach((g,i)=>{const barH=totals()[i]/max*(h-42),rows=Math.ceil(g.length/per)||1;
        g.forEach((r,k)=>{r.tx=pad.l+slot*i+slot/2+(k%per-(per-1)/2)*cell;r.ty=pad.t+h-(Math.floor(k/per)+.5)*barH/rows;r.ta=stage===4&&i!==best()?.22:1;});});}
  }
  const texts=[
    ()=>'Raw data: mixed rows with missing values, duplicates and outliers (orange rings).',
    ()=>'Clean: problem rows drop out and the remaining records line up in a tidy table.',
    ()=>'Analyze: monthly values are plotted and a trend line shows the direction.',
    ()=>'Visualize: the same records stack into a region-wise comparison.',
    ()=>`Decide: ${regions[best()]} leads on total value, so study what works there first.`];
  function setStage(i){stage=i;stageStart=performance.now();hover=null;tip.hidden=true;
    stageButtons.forEach((b,n)=>{b.classList.toggle('active',n===i);b.classList.toggle('done',n<i);b.setAttribute('aria-pressed',String(n===i));});
    $('#labText').textContent=texts[i]();$('#labRecords').textContent=i===0?records.length:clean().length;$('#labIssues').textContent=i===0?records.length-clean().length:0;
    layout();if(reduced)records.forEach(r=>{r.x=r.tx;r.y=r.ty;r.a=r.ta;});start();}
  function resize(){const box=canvas.parentElement.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);if(!box.width)return;W=box.width;H=box.height;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);layout();start();}
  function draw(now){
    raf=0;const css=getComputedStyle(document.body),v=n=>css.getPropertyValue(n).trim(),cyan=v('--cyan'),green=v('--green'),blue=v('--blue'),muted=v('--muted'),line=v('--line'),text=v('--text'),warn='#f59e0b';
    const t=reduced?1:Math.min(1,(now-stageStart)/900),pad={l:34,r:14,t:18,b:30},w=W-pad.l-pad.r,h=H-pad.t-pad.b;
    ctx.clearRect(0,0,W,H);ctx.lineWidth=1;ctx.strokeStyle=line;ctx.setLineDash([3,5]);
    for(let i=0;i<=4;i++){const y=pad.t+h*i/4;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(W-pad.r,y);ctx.stroke();}ctx.setLineDash([]);
    ctx.font="10px 'DM Mono',monospace";ctx.textAlign='center';ctx.fillStyle=muted;
    if(stage===2){months.forEach((m,i)=>{if(W>520||i%2===0)ctx.fillText(m,pad.l+(i+.5)*w/12,H-10);});}
    if(stage>=3){const tot=totals(),max=Math.max(...tot),slot=w/5;tot.forEach((val,i)=>{const barH=val/max*(h-42)*t,x=pad.l+slot*i+slot*.16,on=stage===4&&i===best();
      ctx.globalAlpha=stage===4&&!on?.1:.2;ctx.fillStyle=on?green:blue;ctx.fillRect(x,pad.t+h-barH,slot*.68,barH);ctx.globalAlpha=1;
      ctx.fillStyle=on?green:muted;ctx.fillText(regions[i],x+slot*.34,H-10);ctx.fillStyle=text;ctx.fillText(val,x+slot*.34,pad.t+h-barH-7);
      if(on){const bob=reduced?0:Math.sin(now/260)*3;ctx.fillStyle=green;ctx.fillText('★ FOCUS HERE',x+slot*.34,pad.t+h-barH-23+bob);}});}
    records.forEach(r=>{const k=reduced?1:.09;r.x+=(r.tx-r.x)*k;r.y+=(r.ty-r.y)*k;r.a+=(r.ta-r.a)*(reduced?1:.07);
      if(r.a<.02)return;const jx=stage===0&&!reduced?Math.sin(now/600+r.phase)*4:0,jy=stage===0&&!reduced?Math.cos(now/750+r.phase)*4:0;r.px=r.x+jx;r.py=r.y+jy;
      ctx.globalAlpha=r.a;ctx.beginPath();ctx.arc(r.px,r.py,hover===r?7:4,0,Math.PI*2);
      if(r.issue){ctx.strokeStyle=warn;ctx.lineWidth=1.8;ctx.stroke();}else{ctx.fillStyle=stage===4&&r.region===best()?green:cyan;ctx.fill();}ctx.globalAlpha=1;});
    if(stage===2){const g=clean(),n=g.length,mx=g.reduce((a,r)=>a+r.month,0)/n,my=g.reduce((a,r)=>a+r.value,0)/n,m=g.reduce((a,r)=>a+(r.month-mx)*(r.value-my),0)/g.reduce((a,r)=>a+(r.month-mx)**2,0),at=i=>[pad.l+(i+.5)*w/12,pad.t+h-(my+m*(i-mx))/100*h];
      const p=at(0),q=at(11*t);ctx.strokeStyle=green;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();}
    ctx.textAlign='left';
    if(visible&&!reduced&&!document.hidden)raf=requestAnimationFrame(draw);
  }
  function start(){if(!raf&&W)raf=requestAnimationFrame(draw);}
  function schedule(){clearInterval(timer);if(playing&&visible)timer=setInterval(()=>{if(!hover&&!document.hidden)setStage((stage+1)%5);},3600);}
  function setPlaying(on){playing=on;play.textContent=on?'❚❚ Pause':'▶ Auto play';schedule();}
  stageButtons.forEach(b=>b.addEventListener('click',()=>{setPlaying(false);setStage(Number(b.dataset.stage));}));
  play.addEventListener('click',()=>setPlaying(!playing));
  $('#labShuffle').addEventListener('click',()=>{makeData();setStage(0);schedule();});
  // Picking one of the 15 workflow stages moves the pipeline to the matching phase.
  $$('#workflowSteps .workflow-step').forEach((b,i)=>b.addEventListener('click',()=>{setPlaying(false);setStage(i<4?0:i<8?1:i<11?2:i<12?3:4);}));
  function point(e){const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
    hover=records.find(r=>r.a>.5&&Math.hypot(r.px-x,r.py-y)<9)||null;tip.hidden=!hover;
    if(hover){tip.textContent=`${regions[hover.region]} · ${months[hover.month]} · ${hover.issue==='Missing value'&&stage===0?'value: missing':'value: '+hover.value}${hover.issue?' · '+hover.issue:''}`;tip.style.left=Math.max(4,Math.min(x+12,W-tip.offsetWidth-4))+'px';tip.style.top=Math.max(4,y-34)+'px';}
    start();}
  canvas.addEventListener('pointermove',point,{passive:true});canvas.addEventListener('pointerdown',point,{passive:true});
  canvas.addEventListener('pointerleave',()=>{hover=null;tip.hidden=true;start();});
  $('#themeSelect').addEventListener('change',()=>start());
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){stageStart=performance.now();start();}schedule();},{threshold:.15}).observe(lab);
  new ResizeObserver(resize).observe(canvas.parentElement);
  makeData();if(reduced)play.hidden=true;setStage(0);setPlaying(playing);
})();

// Navigation: compact header on scroll.
(()=>{
  const header=$('.site-header');$$('#navLinks a').forEach((a,i)=>a.style.setProperty('--i',i));
  const compact=()=>{if(scrollY>60)header.classList.add('scrolled');else if(scrollY<20)header.classList.remove('scrolled');};
  addEventListener('scroll',compact,{passive:true});compact();
})();

// Footer: reactive bar chart, live Agra time, wordmark spotlight and scroll ring.
(()=>{
  const footer=$('#siteFooter'),canvas=$('#footerBars');if(!footer||!canvas)return;
  const ctx=canvas.getContext('2d');let W=0,H=0,raf=0,visible=false,mouse=-999,levels=[];
  function resize(){const dpr=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);levels=Array.from({length:Math.ceil(W/16)},()=>.15);start();}
  function draw(now){raf=0;ctx.clearRect(0,0,W,H);
    levels.forEach((l,i)=>{const x=i*16,near=Math.max(0,1-Math.abs(x-mouse)/150),wave=reduced?.22:.2+Math.sin(now/700+i*.42)*.1+Math.sin(now/1100+i*.17)*.07,target=Math.min(1,wave+near*.7);
      levels[i]=reduced?target:l+(target-l)*.12;const bh=levels[i]*H,g=ctx.createLinearGradient(0,H-bh,0,H);g.addColorStop(0,near>.45?'#10b981':'#22d3ee');g.addColorStop(1,'rgba(59,130,246,.05)');ctx.fillStyle=g;ctx.fillRect(x+3,H-bh,9,bh);});
    if(visible&&!reduced&&!document.hidden)raf=requestAnimationFrame(draw);}
  function start(){if(!raf&&W)raf=requestAnimationFrame(draw);}
  footer.addEventListener('pointermove',e=>{mouse=e.clientX-canvas.getBoundingClientRect().left;const mark=$('#footerWordmark').getBoundingClientRect();footer.style.setProperty('--mx',e.clientX-mark.left+'px');footer.style.setProperty('--my',e.clientY-mark.top+'px');start();},{passive:true});
  footer.addEventListener('pointerleave',()=>{mouse=-999;});
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start();}).observe(footer);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible)start();});
  addEventListener('resize',resize,{passive:true});resize();
  const clock=$('#footerClock'),tick=()=>clock.textContent=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(new Date()).toUpperCase();
  tick();setInterval(tick,1000);
  const ring=$('#topRing'),progress=()=>{const max=document.documentElement.scrollHeight-innerHeight;ring.style.strokeDashoffset=String(94.25*(1-(max>0?Math.min(1,scrollY/max):0)));};
  addEventListener('scroll',progress,{passive:true});progress();
})();
