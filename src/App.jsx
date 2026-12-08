import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Award, BookOpen, Building2, CheckCircle2, ChevronDown, CircleHelp, Clock3, FileCheck2, GraduationCap, Handshake, Leaf, LockKeyhole, Mail, Menu, Microscope, Search, ShieldCheck, Sparkles, Users, Wrench, X } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const callApi = async (path, options = {}, token = '') => {
  const response = await fetch(API + path, {
    ...options,
    headers: { ...(typeof FormData !== 'undefined' && options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
};

const sectors = [
  { title: 'Engineering & Technical Training', category: 'Engineering and Manufacturing', image: '/images/litholi-training-gallery.webp', position: '100% 100%', alt: 'South African trainees inspecting technical equipment and industrial machinery in a workshop.' },
  { title: 'Chemical Manufacturing & Production', category: 'Engineering and Manufacturing', image: '/images/litholi-training-gallery.webp', position: '50% 0%', alt: 'Learner carrying out practical chemical manufacturing work with production equipment.' },
  { title: 'Laboratory & Quality Control', category: 'Engineering and Manufacturing', image: '/images/litholi-training-gallery.webp', position: '100% 0%', alt: 'Learner practising laboratory techniques and chemical quality checks.' },
  { title: 'Construction, Plumbing & Bricklaying', category: 'Construction and Trades', image: '/images/litholi-training-gallery.webp', position: '0% 50%', alt: 'Learner completing practical bricklaying and construction skills training.' },
  { title: 'Welding & Fabrication', category: 'Construction and Trades', image: '/images/litholi-training-gallery.webp', position: '50% 50%', alt: 'Learner practising welding and metal fabrication in a workshop.' },
  { title: 'Agriculture & Poultry Farming', category: 'Agriculture', image: '/images/litholi-training-gallery.webp', position: '100% 50%', alt: 'Learners developing practical agricultural and crop-production skills.' },
  { title: 'Sewing, Clothing & Embroidery', category: 'Textiles and Creative Skills', image: '/images/litholi-training-gallery.webp', position: '0% 100%', alt: 'Learners developing sewing and textile production skills.' },
  { title: 'Computer & Digital Skills', category: 'Digital Skills', image: '/images/litholi-training-gallery.webp', position: '50% 100%', alt: 'Learners developing computer and digital skills in a training room.' },
  { title: 'Security Services & Guarding Awareness', category: 'Safety and Compliance', image: '/images/security-services-training.webp', position: 'center', backgroundSize: 'cover', alt: 'Security staff practising visitor registration and access-control procedures at a training facility.' }
];
const fallbackCourses = [
['Computer Practice Fundamentals','Digital Skills','Computer hardware, operating systems, typing, file management and internet safety.'],
['Professional Document Production','Digital Skills','Create professional documents, reports, forms and correspondence.'],
['Spreadsheet Preparation and Analysis','Digital Skills','Build spreadsheets, use formulas, format data and prepare reports.'],
['Presentation Development','Digital Skills','Develop structured presentations and communicate information visually.'],
['Professional Email and Calendar Management','Digital Skills','Use professional email, calendars and digital collaboration tools.'],
['IT Support and Basic Troubleshooting','Digital Skills','Understand device, connectivity, printer and software troubleshooting.'],
['Chemical Manufacturing Fundamentals','Engineering and Manufacturing','Introduction to chemical processes, raw materials, batch records and manufacturing quality.'],
['Detergent Formulation and Production','Engineering and Manufacturing','Introductory detergent production theory, quality control and safe handling.'],
['Process Operations Fundamentals','Engineering and Manufacturing','Process flow, equipment, operating procedures and production documentation.'],
['Quality Control and Laboratory Practice','Engineering and Manufacturing','Sampling, measurements, laboratory records and quality checks.'],
['Mechanical Engineering Fundamentals','Engineering and Manufacturing','Mechanical systems, maintenance principles and workshop practice.'],
['Electrical Engineering Fundamentals','Engineering and Manufacturing','Foundational electrical concepts, components and safe work awareness.'],
['Bricklaying and Masonry Fundamentals','Construction and Trades','Masonry materials, setting out, mortar, blockwork and quality checks.'],
['Plumbing Fundamentals','Construction and Trades','Water supply, drainage systems, plumbing components and maintenance awareness.'],
['Welding Fundamentals','Construction and Trades','Welding process overview, material identification, workshop preparation and safety.'],
['Carpentry and Joinery Fundamentals','Construction and Trades','Tools, materials, measurement, joints and construction practice.'],
['Painting and Surface Preparation','Construction and Trades','Surface assessment, preparation, coatings and quality inspection.'],
['Construction Site Practice','Construction and Trades','Site organisation, housekeeping, materials control and safe work practices.'],
['Occupational Health and Safety Awareness','Safety and Compliance','Workplace health and safety principles, responsibilities and incident prevention.'],
['Hazard Identification and Risk Assessment','Safety and Compliance','Identify hazards, assess risk and document workplace controls.'],
['Fire Safety and Emergency Preparedness','Safety and Compliance','Fire prevention, emergency roles and evacuation awareness.'],
['Environmental Awareness and Waste Management','Safety and Compliance','Waste segregation, pollution prevention and environmental responsibilities.'],
['Incident Reporting and Investigation Awareness','Safety and Compliance','Document incidents, gather facts and understand corrective action.'],
['Security Services and Guarding Fundamentals','Safety and Compliance','Introductory awareness of the security-services sector, professional conduct, access-control principles, communication, observation, incident reporting, emergency preparedness and compliance responsibilities. This foundational programme does not confer a PSIRA grade, registration or professional authorisation.'],
['Crop Production Fundamentals','Agriculture','Soil, crop selection, planting, irrigation, crop care and harvesting principles.'],
['Poultry Production Fundamentals','Agriculture','Poultry housing, flock management, biosecurity, feeding and records.'],
['Livestock Production Fundamentals','Agriculture','Animal husbandry, welfare, feeding, housing and farm records.'],
['Agribusiness and Farm Entrepreneurship','Agriculture','Farm planning, costing, markets and agricultural enterprise records.'],
['Sewing and Garment Construction','Textiles and Creative Skills','Machine operation, fabric handling, patterns, seams and garment finishing.'],
['Embroidery and Textile Decoration','Textiles and Creative Skills','Embroidery design, machine preparation, stitches and textile finishing.'],
['Pattern Making and Design','Textiles and Creative Skills','Measurements, pattern drafting principles and garment design.'],
['Entrepreneurship and Small Business Management','Business and Administration','Business ideas, customers, operations, costing and planning.'],
['Office Administration and Records Management','Business and Administration','Office workflows, correspondence, records, schedules and administration.'],
['Customer Service and Professional Communication','Business and Administration','Customer service, communication and complaint handling.'],
['Basic Bookkeeping and Financial Literacy','Business and Administration','Financial records, cash flow, budgeting and bookkeeping principles.'],
['CV Development and Job Search Readiness','Career Development','Prepare a clear CV, understand job adverts and organise a job search.'],
['LinkedIn and Professional Digital Branding','Career Development','Build a professional online profile and networking habits.'],
['Interview Preparation and Workplace Readiness','Career Development','Prepare for interviews and understand workplace expectations.'],
['Hospitality, Housekeeping and Hygiene','Hospitality and Services','Hospitality standards, cleaning schedules, service quality and hygiene.'],
['Food Handling and Hygiene Awareness','Hospitality and Services','Safe food handling, personal hygiene and contamination prevention.']
];
const categories = [...new Set(fallbackCourses.map(c => c[1]))];
const APPLICATION_FEE = 250;
const money = value => value == null ? 'Fee to be confirmed' : new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:0}).format(Number(value));

const BUSINESS_INDUSTRIES = ["Agriculture, forestry and fishing","Mining and quarrying","Manufacturing and processing","Electricity, gas, utilities and renewable energy","Water, sanitation and waste services","Construction and built environment","Wholesale and retail trade","Transport, logistics and storage","Accommodation, tourism and travel","Food services, catering and hospitality","Information technology, software and telecommunications","Finance, insurance and fintech","Real estate and property services","Professional, scientific and technical services","Administrative and business support services","Education, training and childcare","Healthcare, medical and social care","Arts, culture, media and entertainment","Creative industries, fashion and textiles","Beauty, personal care and wellness","Automotive, machinery and equipment repairs","Security, guarding and private security services","Cleaning, facilities and property maintenance","Environmental services and recycling","Community services, NGOs and cooperatives","E-commerce and online businesses","Other / mixed industry"];
const BUSINESS_SUPPORT_NEEDS = ["Business idea assessment and viability review","Business model and business plan preparation","Company name selection and CIPC company registration assistance","CIPC amendments, annual returns and company records","SARS income tax, VAT and PAYE registration readiness","UIF and Skills Development Levy (SDL) registration guidance","COIDA / Compensation Fund registration guidance","B-BBEE affidavit or certificate readiness","Central Supplier Database (CSD) and supplier registration readiness","CIDB contractor registration and grading guidance","NHBRC registration guidance","Municipal permits, zoning and trading licence guidance","Industry-specific permits and professional registration guidance","PSIRA business registration, renewal and compliance-readiness guidance","PSIRA individual registration and renewal guidance for security personnel","Security company policies, operating procedures and incident-record systems","Security personnel staffing, training-record and employment-documentation support","Security contracts, service-level agreements and client documentation","Business bank account documentation readiness","Bookkeeping, accounting and financial record setup","Costing, pricing, budgets and cash-flow projections","Funding and grant application preparation","Tender readiness and bid document preparation","Company profile and capability statement","Branding, logo, packaging and product labels","Marketing, social media and customer acquisition","Website, e-commerce and digital tools setup","Product or service development and quality improvement","Business premises, machinery and equipment planning","Supplier sourcing and procurement support","Customer, market access and distribution support","Staff recruitment, HR records and employment documentation","Occupational health, safety and environmental readiness","Operational procedures, SOPs and business record systems","Co-operative or NPO establishment and governance guidance","Export market readiness","Other assistance not listed"];
const BUSINESS_SUPPORT_DOCUMENTS = ["Owner / director identification documents","Proof of business or residential address","CIPC registration documents","SARS tax registration or tax compliance information","Business bank confirmation letter","Business plan or proposal","Financial statements or bookkeeping records","Supplier quotations / equipment quotations","CSD report or supplier registration details","B-BBEE affidavit or certificate","Industry licences or permits","PSIRA registration documents or certificates (if available)","Security service contracts or service-level agreements (if available)","Security personnel training or competency records (if available)","None available yet"];


function App() {
  const [page,setPage]=useState('home');
  const [mobileOpen,setMobileOpen]=useState(false);
  const [courses,setCourses]=useState([]);
  const [bursaries,setBursaries]=useState([]);
  const [selectedBursary,setSelectedBursary]=useState(null);
  const [search,setSearch]=useState('');
  const [category,setCategory]=useState('All programmes');
  const [token,setToken]=useState(localStorage.getItem('litholi_token')||'');
  const [user,setUser]=useState(null);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [businessSupportBusy,setBusinessSupportBusy]=useState(false);
  const [businessSupportFormOpen,setBusinessSupportFormOpen]=useState(false);
  const [businessSupportFeedback,setBusinessSupportFeedback]=useState(null);
  const [dashboard,setDashboard]=useState(null);
  const [adminData,setAdminData]=useState(null);
  const [verifyCode,setVerifyCode]=useState('');
  const [verification,setVerification]=useState(null);
  const [bootstrapEnabled,setBootstrapEnabled]=useState(false);

  const loadPublic=async()=>{
    try { const r=await callApi('/api/courses'); setCourses(r.courses||[]); } catch { setCourses([]); }
    try { const r=await callApi('/api/bursaries'); setBursaries(r.bursaries||[]); } catch { setBursaries([]); }
    try { const r=await callApi('/api/auth/bootstrap-status'); setBootstrapEnabled(Boolean(r.enabled)); } catch { setBootstrapEnabled(false); }
  };
  useEffect(()=>{loadPublic();},[]);
  useEffect(()=>{
    if(!token){setUser(null);return;}
    callApi('/api/auth/me',{},token).then(r=>setUser(r.user)).catch(()=>{localStorage.removeItem('litholi_token');setToken('');setUser(null);});
  },[token]);
  useEffect(()=>{
    if(!user)return;
    if(user.role==='student')callApi('/api/student/dashboard',{},token).then(setDashboard).catch(e=>setNotice(e.message));
    if(user.role==='administrator'||user.role==='finance')callApi('/api/admin/overview',{},token).then(setAdminData).catch(e=>setNotice(e.message));
  },[user,token]);

  const list=useMemo(()=>{
    const source=courses.length?courses:fallbackCourses.map((c,i)=>({id:null,code:'LGS-'+String(i+1).padStart(3,'0'),title:c[0],category:c[1],description:c[2],duration:'1–2 weeks',entry_requirements:'See programme details',accreditation_status:'Not yet confirmed'}));
    return source.filter(c=>(category==='All programmes'||c.category===category)&&((c.title+' '+c.description+' '+c.category).toLowerCase().includes(search.toLowerCase())));
  },[courses,category,search]);

  const goto=(name)=>{setPage(name);setMobileOpen(false);window.scrollTo({top:0,behavior:'smooth'});};
  const gotoSection=(id)=>{
    setMobileOpen(false);
    if(page!=='home'){
      setPage('home');
      window.setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),120);
    }else{
      document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
    }
  };
  const flash=(message)=>{setNotice(message);window.setTimeout(()=>setNotice(''),6000);};
  const logout=()=>{localStorage.removeItem('litholi_token');setToken('');setUser(null);setDashboard(null);setAdminData(null);goto('home');flash('You have signed out.');};

  const submitAuth=async(e)=>{
    e.preventDefault();setBusy(true);
    const form=new FormData(e.currentTarget);
    const isRegister=page==='register';
    try{
      if(isRegister){
        form.set('funding_required',form.get('funding_required')==='on'?'true':'false');
        form.set('privacy_consent',form.get('privacy_consent')==='on'?'true':'false');
        form.set('application_fee_acknowledged',form.get('application_fee_acknowledged')==='on'?'true':'false');
      }
      const r=await callApi(isRegister?'/api/auth/register':'/api/auth/login',isRegister
        ? {method:'POST',body:form}
        : {method:'POST',body:JSON.stringify({email:form.get('email'),password:form.get('password')})});
      localStorage.setItem('litholi_token',r.token);setToken(r.token);setUser(r.user);goto('portal');
      flash(isRegister
        ? 'Learner account created. Student number: '+r.student_number+'. Application reference: '+(r.application?.reference||'pending')+'. Application-fee invoice: '+(r.application_fee_invoice?.invoice_number||'issued')+'. The R250 fee is outstanding and review starts once payment is recorded.'+(r.cv_uploaded?' Your CV has been securely attached to this application.':'')
        : 'Welcome back, '+r.user.full_name+'.');
    }catch(err){flash(err.message);}
    finally{setBusy(false);}
  };
  const submitBootstrap=async(e)=>{
    e.preventDefault();setBusy(true);const form=new FormData(e.currentTarget);
    const body={full_name:form.get('full_name'),email:form.get('email'),password:form.get('password'),bootstrap_token:form.get('bootstrap_token')};
    try{
      const r=await callApi('/api/auth/bootstrap-admin',{method:'POST',body:JSON.stringify(body)});
      localStorage.setItem('litholi_token',r.token);setToken(r.token);setUser(r.user);setBootstrapEnabled(false);goto('portal');flash('Initial administrator account created successfully.');
    }catch(err){flash(err.message);}
    finally{setBusy(false);}
  };
  const submitAdmissions=async(e)=>{
    e.preventDefault();setBusy(true);
    const form=new FormData(e.currentTarget);
    form.set('funding_required',form.get('funding_required')==='on'?'true':'false');
    form.set('privacy_consent',form.get('privacy_consent')==='on'?'true':'false');
    form.set('application_fee_acknowledged',form.get('application_fee_acknowledged')==='on'?'true':'false');
    try{
      const r=await callApi('/api/admissions/apply',{method:'POST',body:form});
      e.currentTarget.reset();
      flash('Application created. Reference: '+r.application.reference+'. R250 application-fee invoice: '+(r.application_fee_invoice?.invoice_number||'issued')+'. Your application will move to review once payment is recorded.'+(r.cv_uploaded?' Your CV has been securely attached to this application.':''));
    }catch(err){flash(err.message);}
    finally{setBusy(false);}
  };
  const submitBusinessSupport=async(e)=>{
    e.preventDefault();
    setBusinessSupportBusy(true);
    setBusinessSupportFeedback(null);
    const form=e.currentTarget;
    const f=new FormData(form);
    const body=Object.fromEntries(f.entries());
    body.support_needs=f.getAll('support_needs');
    body.documents_available=f.getAll('documents_available');
    body.funding_amount=body.funding_amount?Number(body.funding_amount):undefined;
    body.privacy_consent=f.get('privacy_consent')==='on';
    body.approval_acknowledgement=f.get('approval_acknowledgement')==='on';
    try{
      const r=await callApi('/api/business-support/apply',{method:'POST',body:JSON.stringify(body)});
      setBusinessSupportFeedback({type:'success',message:'Your business-support application has been received. Reference: '+r.application.reference+'. Our team will review the information and contact you.'});
      form.reset();
    }catch(error){
      setBusinessSupportFeedback({type:'error',message:error.message||'We could not submit your form. Please check the required fields and try again.'});
    }finally{
      setBusinessSupportBusy(false);
    }
  };
  const submitVerify=async(e)=>{
    e.preventDefault();setVerification(null);
    try{const r=await callApi('/api/certificates/verify/'+encodeURIComponent(verifyCode.trim()));setVerification(r);}
    catch(err){setVerification({valid:false,message:err.message});}
  };
  const applyBursary=(id)=>{
    if(!user){goto('login');flash('Create a learner account or sign in first, then return to the funding opportunity.');return;}
    setSelectedBursary(id);
  };
  const submitBursaryApplication=async(e)=>{
    e.preventDefault();if(!selectedBursary)return;
    const form=new FormData(e.currentTarget);
    try{
      const r=await callApi('/api/bursaries/'+selectedBursary+'/apply',{method:'POST',body:JSON.stringify({motivation:form.get('motivation'),household_income_band:form.get('household_income_band')})},token);
      flash('Bursary application submitted. Reference: '+r.application.reference);
      setSelectedBursary(null);const d=await callApi('/api/student/dashboard',{},token);setDashboard(d);
    }catch(err){flash(err.message);}
  };

  return <div className="site-shell">
    <div className="topline"><div className="container topline-inner"><span>ENGCOBO · EASTERN CAPE · SOUTH AFRICA</span><span>Skills. Innovation. Opportunity.</span></div></div>
    <header className="header">
      <div className="container nav-row">
        <button className="brand" onClick={()=>goto('home')} aria-label="Litholi home">
          <img src="/litholi-crest.svg" alt="Official Litholi Global Spark Centre crest" />
          <span><strong>LITHOLI GLOBAL</strong><small>SPARK CENTRE (PTY) LTD</small></span>
        </button>
        <button className="mobile-toggle" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Open navigation">{mobileOpen?<X/>:<Menu/>}</button>
        <nav className={mobileOpen?'nav-links open':'nav-links'}>
          <button onClick={()=>goto('home')} className={page==='home'?'active':''}>Home</button>
          <button onClick={()=>goto('programmes')} className={page==='programmes'?'active':''}>Programmes</button>
          <button onClick={()=>goto('admissions')} className={page==='admissions'?'active':''}>Admissions</button>
          <button onClick={()=>goto('bursaries')} className={page==='bursaries'?'active':''}>Bursaries</button>
          <button onClick={()=>gotoSection('business-support')}>Business Support</button>
          <button onClick={()=>{document.getElementById('partners')?.scrollIntoView({behavior:'smooth'});setMobileOpen(false);}}>Partners</button>
          <button onClick={()=>goto('about')} className={page==='about'?'active':''}>About Us</button>
          <a className="nav-contact" href="https://wa.me/27774573727" target="_blank" rel="noopener noreferrer">WhatsApp 077 457 3727</a>
          <button className="nav-apply" onClick={()=>goto('admissions')}>Apply Now</button>
          <button className="nav-portal" onClick={()=>goto(user?'portal':'login')}>{user?'My portal':'Student portal'} <ArrowUpRight size={15}/></button>
        </nav>
      </div>
    </header>

    {notice&&<div className="notice container" role="status"><span>{notice}</span><button onClick={()=>setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}

    {page==='home'&&<main>
      <section className="hero">
        <div className="hero-image" aria-hidden="true"></div>
        <div className="container hero-content">
          <div className="eyebrow"><span></span> LITHOLI GLOBAL SPARK CENTRE</div>
          <h1>We are Building<br/><em>Man Power Engcobo</em></h1>
          <p className="hero-copy">at Eastern Cape and National Skills Development in South Africa</p>
          <p className="hero-tagline">( Sizisa Intuthuko Emakhaya )</p>
          <div className="hero-pillars">
            <span><GraduationCap size={27}/>Skills<br/>Training</span>
            <span><Users size={27}/>Youth<br/>Empowerment</span>
            <span><Building2 size={27}/>Job<br/>Creation</span>
            <span><ShieldCheck size={27}/>National Skills<br/>Development</span>
            <span><Leaf size={27}/>Rural Economic<br/>Growth</span>
          </div>
          <div className="hero-actions">
            <button className="btn btn-gold" onClick={()=>goto('admissions')}>Apply for Training <ArrowRight size={17}/></button>
            <button className="btn btn-outline-light" onClick={()=>goto('programmes')}>View Programmes <ArrowRight size={17}/></button>
          </div>
          <div className="hero-foot"><span><MapPinText/> Kwa Sandile, Tozane, Engcobo</span><span>Eastern Cape · South Africa</span></div>
        </div>
      </section>
      <AccreditationNotice />
      <PartnersSection />
      <MakwandeBrandLockup />
      <FounderImpactSection />
      <section className="section sectors-section">
        <div className="container">
          <div className="programmes-heading"><div className="eyebrow dark">SKILLS · TRAINING · EMPLOYMENT</div><h2>Our Training Programmes</h2></div>
          <div className="sector-grid">{sectors.map((sector,index)=><article className="sector-card" key={sector.title}>
            <div className="sector-photo"><div className="sector-photo-tile" role="img" aria-label={sector.alt} style={{backgroundImage: `url(${sector.image})`, backgroundPosition: sector.position, backgroundSize: sector.backgroundSize || undefined}}/></div>
            <div className="sector-caption"><span>0{index+1}</span><h3>{sector.title}</h3></div>
            <div className="sector-credit">PRACTICAL SKILLS DEVELOPMENT</div>
            <button className="sector-explore" onClick={()=>{setCategory(sector.category);goto('programmes');}}>Explore programme <ArrowUpRight size={13}/></button>
          </article>)}</div>
          <p className="photo-attribution-note">Practical learning across technical, manufacturing, construction, agriculture, digital, security-services and workplace-safety disciplines. Security awareness training is introductory and is not a PSIRA qualification.</p>
        </div>
      </section>
      <section className="business-support-section" id="business-support">
        <div className="container">
          <div className="business-support-head">
            <div>
              <div className="eyebrow dark">ADULTS · ENTREPRENEURS · RURAL ENTERPRISE</div>
              <h2>From business idea to<br/><em>established enterprise.</em></h2>
            </div>
            <p>Practical business-development support for adults in rural communities. Whether you are starting from an idea, operating informally or growing an existing small business, the Centre can help you work through the steps needed to formalise and establish your enterprise.</p>
          </div>
          <div className="business-support-audience">
            <span>Start-ups</span><span>Informal traders</span><span>Co-operatives</span><span>Small businesses</span><span>Security companies</span><span>Rural and agricultural enterprises</span>
          </div>
          <div className="business-support-grid">
            {[
              {number:'01',title:'Business assessment',copy:'Discuss your idea, customers, location, products or services, start-up needs and the practical steps required to move forward.'},
              {number:'02',title:'Company registration & formalisation',copy:'Get assistance with company registration, business records and sector-specific compliance-readiness planning, including support needs commonly faced by security companies.'},
              {number:'03',title:'Business plan & application support',copy:'Prepare a business plan, company profile, basic financial projections, supporting documents and application information for relevant business-support opportunities.'},
              {number:'04',title:'Establishment after approval',copy:'After the relevant business plan or application has been approved and its successful upload or acceptance is confirmed, receive support to turn the approved plan into an operating business.'}
            ].map(item=><article className="business-support-card" key={item.number}>
              <span className="business-support-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>)}
          </div>
          <div className={`business-support-bottom ${businessSupportFormOpen?'form-open':''}`}>
            <div className="business-support-bottom-row">
            <div className="business-support-approval">
              <FileCheck2 size={25}/>
              <div><strong>What happens after approval?</strong><p>Support can continue with operational planning, premises and equipment preparation, supplier and customer connections, branding, marketing, record-keeping and launch planning—based on the approved business plan and available resources.</p></div>
            </div>
            <button type="button" className="business-support-cta" aria-expanded={businessSupportFormOpen} aria-controls="business-support-form-panel" onClick={()=>{const opening=!businessSupportFormOpen;setBusinessSupportFormOpen(opening);if(opening)window.setTimeout(()=>document.getElementById('business-support-form-panel')?.scrollIntoView({behavior:'smooth',block:'start'}),100);}}>{businessSupportFormOpen?'Close application form':'Complete the business support form'} <ChevronDown size={17} className={businessSupportFormOpen?'business-cta-chevron open':''}/></button>
            </div>
            {businessSupportFormOpen&&<div className="business-intake-panel" id="business-support-form-panel">
          <form className="business-intake-form" id="business-support-form" onSubmit={submitBusinessSupport}>
            <div className="business-intake-heading">
              <div><div className="eyebrow dark">BUSINESS SUPPORT APPLICATION</div><h3>Tell us about your business and what you need.</h3></div>
              <p>Complete all relevant sections. Select as many support services as you need so our team can understand the full scope of assistance required.</p>
            </div>
            <div className="business-form-section">
              <h4><span>01</span> Your contact details</h4>
              <div className="business-form-grid">
                <label className="field">Full name and surname *<input name="full_name" required minLength="2" maxLength="120" autoComplete="name" placeholder="Enter your full name"/></label>
                <label className="field">Mobile / WhatsApp number *<input name="phone" required minLength="7" maxLength="30" autoComplete="tel" placeholder="e.g. 077 000 0000"/></label>
                <label className="field">Email address *<input type="email" name="email" required autoComplete="email" placeholder="name@example.com"/></label>
                <label className="field">Preferred contact method *<select name="preferred_contact" defaultValue="WhatsApp" required><option>WhatsApp</option><option>Phone call</option><option>Email</option></select></label>
              </div>
            </div>
            <div className="business-form-section">
              <h4><span>02</span> Business profile</h4>
              <div className="business-form-grid">
                <label className="field">Registered or proposed business name<input name="business_name" maxLength="160" placeholder="Enter the name, if available"/></label>
                <label className="field">Current business stage *<select name="business_stage" required defaultValue=""><option value="">Select current stage</option><option value="idea">Business idea only</option><option value="planning">Planning / preparing to start</option><option value="newly_registered">Newly registered</option><option value="operating">Already operating</option><option value="growing">Existing business ready to expand</option><option value="cooperative">Co-operative</option><option value="informal_trading">Informal trading / unregistered enterprise</option></select></label>
                <label className="field">Business legal structure<select name="legal_structure" defaultValue=""><option value="">Not decided / not applicable</option><option>Private company (Pty) Ltd</option><option>Sole proprietor</option><option>Partnership</option><option>Co-operative</option><option>Non-profit company (NPC)</option><option>Non-profit organisation (NPO)</option><option>Trust</option><option>Other / need guidance</option></select></label>
                <label className="field">Company registration status *<select name="registration_status" required defaultValue=""><option value="">Select registration status</option><option value="not_registered">Not registered</option><option value="registered">Already registered</option><option value="registration_in_progress">Registration in progress</option><option value="not_sure">Not sure / need guidance</option></select></label>
                <label className="field">Company registration number<input name="registration_number" maxLength="80" placeholder="If already registered"/></label>
                <label className="field">Industry / sector *<select name="industry" required defaultValue=""><option value="">Choose the main industry</option>{BUSINESS_INDUSTRIES.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
                <label className="field">Specific activity / sub-sector<input name="sub_sector" maxLength="160" placeholder="e.g. poultry farming, plumbing, tailoring"/></label>
                <label className="field">Business start date (if operating)<input name="start_date" type="date"/></label>
                <label className="field">Number of employees / people involved<select name="employees" defaultValue=""><option value="">Select</option><option>Just me</option><option>2–5</option><option>6–10</option><option>11–20</option><option>21–50</option><option>More than 50</option><option>Not started yet</option></select></label>
                <label className="field full">Describe your products or services and what the business will do *<textarea name="business_description" required minLength="20" maxLength="3000" rows="4" placeholder="Explain your business idea or existing operations, products/services, customers and what makes the business valuable."/></label>
                <label className="field full">Who are your target customers or markets?<textarea name="customer_market" rows="3" maxLength="1500" placeholder="Describe the people, communities, businesses or institutions you intend to serve."/></label>
                <label className="field full">Website, social media page or online presence (if any)<input name="website_social" maxLength="300" placeholder="Paste a link or write Not yet available"/></label>
              </div>
            </div>
            <div className="business-form-section">
              <h4><span>03</span> Where the business is based</h4>
              <div className="business-form-grid">
                <label className="field">Village / town / suburb *<input name="village_town" required maxLength="120" placeholder="e.g. Kwa Sandile, Tozane"/></label>
                <label className="field">Municipality *<input name="municipality" required maxLength="120" placeholder="Enter local municipality"/></label>
                <label className="field">District municipality<input name="district" maxLength="120"/></label>
                <label className="field">Province *<select name="province" required defaultValue="Eastern Cape"><option>Eastern Cape</option><option>Free State</option><option>Gauteng</option><option>KwaZulu-Natal</option><option>Limpopo</option><option>Mpumalanga</option><option>Northern Cape</option><option>North West</option><option>Western Cape</option></select></label>
                <label className="field full">Physical / operating address (if available)<input name="physical_address" maxLength="300" placeholder="Street, village, site or farm details"/></label>
                <label className="field">Postal code<input name="postal_code" maxLength="12"/></label>
              </div>
            </div>
            <div className="business-form-section">
              <h4><span>04</span> What support do you need?</h4>
              <p className="business-form-help">Tick every service that applies. You may select multiple services across registration, finance, compliance, funding, operations and business growth.</p>
              <div className="business-needs-grid">{BUSINESS_SUPPORT_NEEDS.map(x=><label className="business-check-option" key={x}><input type="checkbox" name="support_needs" value={x}/><span>{x}</span></label>)}</div>
              <label className="field business-other-field">Tell us about any other assistance you require<textarea name="other_support" rows="3" maxLength="2000" placeholder="Add services, challenges or requirements not listed above."/></label>
            </div>
            <div className="business-form-section">
              <h4><span>05</span> Business plan and funding position</h4>
              <div className="business-form-grid">
                <label className="field">Business plan / proposal status *<select name="business_plan_status" required defaultValue=""><option value="">Select status</option><option value="not_started">Not started</option><option value="drafting">Being drafted</option><option value="ready_for_submission">Ready for submission / upload</option><option value="submitted_waiting">Submitted and awaiting a decision</option><option value="approved">Approved</option><option value="uploaded">Approved and successfully uploaded</option><option value="declined">Not approved / declined</option><option value="not_applicable">Not applicable / not sure</option></select></label>
                <label className="field">Funding application status *<select name="funding_status" required defaultValue=""><option value="">Select status</option><option value="not_seeking">Not seeking funding</option><option value="exploring">Exploring funding options</option><option value="preparing">Preparing an application</option><option value="submitted">Application submitted</option><option value="awaiting_decision">Awaiting funder decision</option><option value="approved">Funding approved</option><option value="declined">Funding declined</option><option value="not_sure">Not sure / need guidance</option></select></label>
                <label className="field">Funding institution / programme (if known)<input name="funding_provider" maxLength="180" placeholder="Name the funder, agency or programme"/></label>
                <label className="field">Estimated funding amount required (R)<input name="funding_amount" type="number" min="0" max="100000000" step="100" placeholder="Optional estimate"/></label>
                <label className="field full">What would the funding be used for?<textarea name="funding_purpose" rows="3" maxLength="1500" placeholder="e.g. equipment, stock, premises, machinery, working capital or expansion."/></label>
              </div>
            </div>
            <div className="business-form-section">
              <h4><span>06</span> Documents you already have</h4>
              <p className="business-form-help">Tick what is currently available. Do not upload identity, bank or financial documents in this form; the Centre will advise on a secure submission channel if documents are needed.</p>
              <div className="business-documents-grid">{BUSINESS_SUPPORT_DOCUMENTS.map(x=><label className="business-check-option" key={x}><input type="checkbox" name="documents_available" value={x}/><span>{x}</span></label>)}</div>
            </div>
            <div className="business-form-section">
              <h4><span>07</span> Timing, resources and additional information</h4>
              <div className="business-form-grid">
                <label className="field">When would you like to begin? *<select name="preferred_timeline" required defaultValue=""><option value="">Select preferred timeline</option><option>Immediately</option><option>Within 1 month</option><option>Within 3 months</option><option>Within 6 months</option><option>More than 6 months</option><option>Just gathering information</option></select></label>
                <label className="field">Current contribution / available budget (optional)<input name="available_budget" maxLength="120" placeholder="e.g. No budget yet / R5,000"/></label>
                <label className="field full">Anything else we should know?<textarea name="additional_notes" rows="4" maxLength="2500" placeholder="Tell us about your challenges, deadlines, approvals already received or any special circumstances."/></label>
              </div>
            </div>
            <div className="business-consent">
              <label><input type="checkbox" name="privacy_consent" required/><span>I consent to Litholi Global Spark Centre processing the information in this form to assess and respond to my business-support request. I understand that my information will be handled under the Centre's privacy notice.</span></label>
              <label><input type="checkbox" name="approval_acknowledgement" required/><span>I understand that the Centre can provide guidance and application support, but company registrations, permits, funding awards and approvals are decided by the relevant authorities or funders and are not guaranteed.</span></label>
            </div>
            <label className="business-honeypot">Website<input name="website_url" tabIndex="-1" autoComplete="off"/></label>
            {businessSupportFeedback&&<div className={'business-form-feedback '+businessSupportFeedback.type} role="status" aria-live="polite">{businessSupportFeedback.message}</div>}
            <div className="business-form-submit"><p>Fields marked * are required. Your form will be stored securely for authorised Centre staff to review.</p><button className="btn btn-navy" type="submit" disabled={businessSupportBusy}>{businessSupportBusy?'Submitting your application…':'Submit business support application'} <ArrowRight size={17}/></button></div>
          </form>
            </div>}
          </div>
          <p className="business-support-disclaimer">The Centre can assist with preparation, registration support and business-development administration. Company registrations, licences, regulatory permissions and funding decisions remain subject to the relevant authorities and institutions. Funding or approval is not guaranteed.</p>



        </div>
      </section>
      <section className="bursary-feature">
        <div className="container bursary-feature-grid">
          <div><div className="eyebrow light">ACCESS TO EDUCATION</div><h2>Funding should not<br/>be the end of a <em>dream.</em></h2><p>Find bursary and scholarship opportunities published by verified funding providers. Check the eligibility requirements and closing dates before applying.</p><button className="btn btn-gold" onClick={()=>goto('bursaries')}>Explore funding opportunities <ArrowRight size={17}/></button></div>
          <div className="funding-mark"><Award size={65}/><span>LEARN</span><strong>GROW</strong><span>CONTRIBUTE</span></div>
        </div>
      </section>
      <section className="section process-section"><div className="container"><div className="section-heading"><div><div className="eyebrow dark">YOUR NEXT STEP</div><h2>From interest to <em>achievement.</em></h2></div><p className="heading-note">A clear pathway into learning and practical development.</p></div><div className="process-grid">{[['01','Explore','Find a programme aligned with your goals.'],['02','Apply','Submit your application through our admissions process.'],['03','Learn','Engage with facilitators, learning resources and practical sessions.'],['04','Progress','Complete assessments and build evidence of your learning.']].map(x=><div className="process-card" key={x[0]}><span>{x[0]}</span><h3>{x[1]}</h3><p>{x[2]}</p></div>)}</div></div></section>
      <section className="cta-strip"><div className="container cta-inner"><div><div className="eyebrow light">BEGIN YOUR JOURNEY</div><h2>Make your next move count.</h2></div><button className="btn btn-gold" onClick={()=>goto('admissions')}>Start an application <ArrowRight size={17}/></button></div></section>
    </main>}

    {page==='programmes'&&<main className="page-main"><PageHero label="LEARNING PORTFOLIO" title={<>Programmes for a <em>changing world.</em></>} text="Explore a broad portfolio of introductory and practical learning programmes across nine industry and professional divisions."/><section className="section"><div className="container"><div className="course-tools"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search programmes, skills or industries"/></div><div className="select-wrap"><select value={category} onChange={e=>setCategory(e.target.value)}><option>All programmes</option>{categories.map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={16}/></div></div><div className="catalogue-meta"><span>{list.length} programme outlines</span><span>Indicative portfolio · availability subject to confirmation</span></div><div className="course-grid">{list.map(c=><article className="course-card" key={c.id||c.code}><div className="course-card-top"><span>{c.category||'Learning programme'}</span><span className="course-code">{c.code}</span></div><h3>{c.title}</h3><p>{c.description}</p><div className="course-meta"><span><Clock3 size={14}/>{c.duration||'Duration to be confirmed'}</span><span>{c.accreditation_status||'Not yet confirmed'}</span></div><div className="course-card-bottom"><span>Tuition fee: {money(c.indicative_fee)}</span><button onClick={()=>goto('admissions')}>Apply <ArrowRight size={14}/></button></div></article>)}</div></div></section><section className="notice-band"><div className="container"><ShieldCheck size={22}/><p><strong>Accreditation transparency.</strong> Programme outlines are not automatically accredited qualifications. Accreditation, assessment arrangements, duration, fees and intake availability must be confirmed for each programme before enrolment.</p></div></section></main>}

    {page==='bursaries'&&<main className="page-main"><PageHero label="FUNDING & STUDENT SUPPORT" title={<>Find support for your <em>next chapter.</em></>} text="Explore bursaries and scholarships that the Centre has verified and published. Each opportunity should carry clear eligibility criteria, provider details and a closing date."/><section className="section"><div className="container"><div className="funding-guidance"><div><Award size={24}/><h3>Funding opportunities</h3><p>Only opportunities entered and published by authorised administrators appear here. Check each provider's official application instructions.</p></div><div><FileCheck2 size={24}/><h3>Prepare your documents</h3><p>Applicants may need identity documents, academic records, proof of residence and household income evidence. Requirements differ by funder.</p></div><div><LockKeyhole size={24}/><h3>Track your application</h3><p>Create a student account to submit and track applications when a bursary is accepting applications.</p></div></div>
        {bursaries.length?<><div className="bursary-list">{bursaries.map(b=><article className="bursary-card" key={b.id}><div><span className="status-pill">OPEN</span><h3>{b.title}</h3><p>{b.description}</p><div className="bursary-facts"><span><strong>Provider</strong>{b.provider_name||'See opportunity details'}</span><span><strong>Closing date</strong>{b.closes_at||'See provider details'}</span><span><strong>Funding</strong>{b.funding_value||'As stated by provider'}</span></div><p className="small-note">Eligibility: {(b.eligibility||[]).join(' · ')||'Review the published funding criteria.'}</p>{(b.coverage||[]).length>0&&<p className="small-note">Coverage: {b.coverage.join(' · ')}</p>}{b.application_instructions&&<p className="small-note">Application instructions: {b.application_instructions}</p>}<div className="bursary-links">{b.external_url&&<a href={b.external_url} target="_blank" rel="noopener noreferrer">Official application / opportunity details <ArrowUpRight size={13}/></a>}{b.provider_website&&<a href={b.provider_website} target="_blank" rel="noopener noreferrer">Provider website <ArrowUpRight size={13}/></a>}{b.provider_email&&<a href={'mailto:'+b.provider_email}>Contact provider: {b.provider_email}</a>}</div></div><button className="btn btn-navy" onClick={()=>applyBursary(b.id)}>Apply / track <ArrowRight size={16}/></button></article>)}</div>{selectedBursary&&<form className="form-card bursary-apply-form" onSubmit={submitBursaryApplication}><div className="eyebrow dark">FUNDING APPLICATION</div><h3>Apply for this opportunity</h3><label className="field">Motivation statement *<textarea name="motivation" rows="5" minLength="50" required placeholder="Explain your study goals, reasons for applying and how this funding would support your learning."/></label><label className="field">Household income band (optional)<select name="household_income_band" defaultValue=""><option value="">Prefer not to disclose here</option><option>Below R3,500 per month</option><option>R3,501–R7,500 per month</option><option>R7,501–R15,000 per month</option><option>Above R15,000 per month</option><option>Not currently known</option></select></label><p className="form-privacy">The funding provider may request supporting documents separately. Do not upload identity or financial documents to an unverified channel.</p><div className="form-actions"><button className="btn btn-navy">Submit funding application <ArrowRight size={16}/></button><button type="button" className="btn btn-outline-dark" onClick={()=>setSelectedBursary(null)}>Cancel</button></div></form>}</>:<div className="empty-state"><Award size={34}/><h3>No verified opportunities published at present</h3><p>Funding listings will appear here when provider information, eligibility requirements and application dates have been checked.</p><button className="btn btn-navy" onClick={()=>goto(user?'portal':'register')}>{user?'Open student portal':'Create a student account'} <ArrowRight size={16}/></button></div>}
      </div></section></main>}

    {page==='about'&&<main className="page-main"><PageHero label="ABOUT THE INSTITUTION" title={<>A spark for learning.<br/><em>A platform for progress.</em></>} text="Litholi Global Spark Centre (Pty) Ltd is a developing skills and learning institution based in the Engcobo area of the Eastern Cape."/><section className="section"><div className="container about-grid"><div><div className="eyebrow dark">OUR PURPOSE</div><h2>Local roots.<br/><em>Wider horizons.</em></h2><p>Our ambition is to create accessible opportunities for young people and adults to strengthen their knowledge, practical capability and readiness for work and enterprise.</p><p>The Centre's learning portfolio brings together digital literacy, technical foundations, safety awareness, agriculture, textiles, business and career development.</p></div><div className="about-panel"><img src="/litholi-crest.svg" alt="Official Litholi Global Spark Centre crest"/><h3>Learning with purpose</h3><p>Skills · Innovation · Opportunity</p><span>ESTABLISHED 2022</span></div></div></section><section className="section muted-section"><div className="container"><div className="eyebrow dark">OUR PRINCIPLES</div><div className="principles-grid">{[['Access','Create learning pathways that are understandable and welcoming.'],['Practical learning','Connect concepts with supervised practice and real-world context.'],['Integrity','Represent programme status, funding and certification accurately.'],['Progression','Encourage continued learning, career development and enterprise.']].map(x=><div key={x[0]}><h3>{x[0]}</h3><p>{x[1]}</p></div>)}</div></div></section><AccreditationNotice /><PartnersSection /></main>}

    {page==='admissions'&&<main className="page-main"><PageHero label="ADMISSIONS & LEARNER APPLICATIONS" title={<>Apply to learn. <em>Prepare to progress.</em></>} text="Submit your learner application with complete and accurate details. The admissions team will use your reference number to track and respond to your application."/><section className="section"><div className="container form-layout"><div className="form-aside"><div className="eyebrow dark">APPLICATION PROCESS</div><h2>Your details.<br/><em>Your next step.</em></h2><p>Applications are reviewed against programme availability and published entry requirements. Submission does not guarantee admission, a bursary or a funded place.</p><div className="contact-line"><MapPinText/><span>Kwa Sandile, Tozane, Engcobo, Eastern Cape, South Africa</span></div><div className="contact-line"><Mail size={17}/><span>info@litholiprojects.co.za</span></div><div className="application-note"><strong>Already want a student portal?</strong><p>Register an account to receive a student number, sign in and follow your learner records.</p><button type="button" className="text-link" onClick={()=>goto('register')}>Create learner account <ArrowRight size={14}/></button></div></div>
      <form className="form-card learner-registration-form" onSubmit={submitAdmissions}><h3>Full learner application</h3><p className="form-intro">Fields marked * are required. Your information will be used to assess this application and contact you about the next steps.</p><FeeSummary />
        <h3 className="form-section-title">Personal information</h3><div className="form-grid">
          <Field label="Full legal name *" name="applicant_name" required/><Field label="Email address *" name="email" type="email" required/>
          <Field label="Mobile number *" name="phone" required/><Field label="Date of birth" name="date_of_birth" type="date"/>
          <Field label="South African ID / passport number" name="id_number"/><Field label="Residential address" name="address"/>
          <Field label="Town / municipality" name="municipality"/><label className="field">Province *<select name="province" defaultValue="Eastern Cape" required><option>Eastern Cape</option><option>KwaZulu-Natal</option><option>Gauteng</option><option>Western Cape</option><option>Free State</option><option>Limpopo</option><option>Mpumalanga</option><option>North West</option><option>Northern Cape</option></select></label>
          <Field label="Nationality" name="nationality" defaultValue="South African"/><Field label="Highest qualification" name="education_level"/>
          <label className="field full">Employment status<select name="employment_status" defaultValue=""><option value="">Select status</option><option>Unemployed</option><option>Employed</option><option>Self-employed</option><option>Student</option><option>Currently in training</option></select></label>
          <label className="field full">Previous training / work experience<textarea name="previous_training" rows="3" placeholder="List relevant previous studies, courses or practical experience."/></label>
        <label className="field full">Upload your CV (optional)
          <input type="file" name="cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"/>
          <small>PDF, DOC or DOCX · Maximum 8 MB. The CV is linked to your application reference and visible only to authorised admissions staff.</small>
        </label>
        </div><h3 className="form-section-title">Emergency contact and learner support</h3><div className="form-grid">
          <Field label="Emergency contact full name" name="emergency_contact_name"/><Field label="Emergency contact phone" name="emergency_contact_phone"/>
          <label className="field full">Support or accessibility requirements<textarea name="support_needs" rows="3" placeholder="Share support arrangements you would like the Centre to discuss with you."/></label>
        </div><h3 className="form-section-title">Programme and funding</h3><div className="form-grid">
          <label className="field full">Programme of interest *<select name="course_id" defaultValue="" required><option value="">Select a programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title} — {c.category}</option>)}</select></label>
          <label className="field full">Motivation / learning goals<textarea name="motivation" rows="3" placeholder="Why are you interested in this programme?"/></label>
          <label className="field full funding-check"><input type="checkbox" name="funding_required"/> I would like information about bursaries or funding support.</label>
          <label className="field full">Funding notes (optional)<textarea name="funding_notes" rows="2" placeholder="Any funding questions or details for the admissions team."/></label>
        </div><label className="consent-check application-fee-acknowledgement"><input type="checkbox" name="application_fee_acknowledged" required/><span>I acknowledge the compulsory R250 application fee for this programme application. A separate application fee applies to each programme application. Registration and tuition fees are separate charges.</span></label><h3 className="form-section-title">Declaration and consent</h3><label className="consent-check"><input type="checkbox" name="privacy_consent" required/><span>I confirm that the details supplied are accurate and consent to the Centre using them to process this application, contact me about admissions and maintain an application record in accordance with the Centre's privacy notice.</span></label><button type="button" className="inline-link privacy-link" onClick={()=>goto('privacy')}>Read the privacy notice</button>
        <p className="form-privacy">A successful submission generates an application reference. Supporting documents must only be sent through a secure channel formally provided by the Centre.</p>
        <button className="btn btn-navy" disabled={busy||!courses.length}>{busy?'Submitting…':'Submit learner application'} <ArrowRight size={16}/></button>
      </form></div></section></main>}
    {(page==='login'||page==='register'||page==='setup')&&<main className="page-main auth-page"><div className="container auth-wrap"><div className="auth-aside"><img src="/litholi-crest.svg" alt="Litholi Global Spark Centre crest"/><div className="eyebrow light">LITHOLI DIGITAL CAMPUS</div><h1>{page==='register'?'Start your learner journey.':page==='setup'?'Set up institutional access.':'Welcome back.'}</h1><p>Register your details, apply for a programme and use the student portal to follow your admissions and learning progress.</p><div className="auth-aside-points"><span>01 · Learner registration</span><span>02 · Programme application</span><span>03 · Student record and support</span></div></div><form className="auth-card learner-registration-form" onSubmit={page==='setup'?submitBootstrap:submitAuth}><div className="eyebrow dark">{page==='register'?'NEW LEARNER REGISTRATION':page==='setup'?'INITIAL ADMINISTRATOR':'SECURE SIGN IN'}</div><h2>{page==='register'?'Learner registration':page==='setup'?'Set up the first administrator':'Sign in to your portal'}</h2>
      {page==='register'&&<><p className="form-intro">Complete the required fields accurately. Your details create your learner profile and a linked admissions application. Fields marked * are required.</p><FeeSummary /><h3 className="form-section-title">Personal information</h3><div className="form-grid">
        <Field label="Full legal name *" name="full_name" required/><Field label="Email address *" name="email" type="email" required/>
        <Field label="Mobile number *" name="phone" required/><Field label="Date of birth *" name="date_of_birth" type="date" required/>
        <Field label="South African ID / passport number *" name="id_number" required/><label className="field">Gender (optional)<select name="gender" defaultValue=""><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></label>
        <Field label="Nationality *" name="nationality" defaultValue="South African" required/><Field label="Residential address *" name="address" required/>
        <Field label="Town / municipality *" name="municipality" required/><label className="field">Province *<select name="province" defaultValue="Eastern Cape" required><option>Eastern Cape</option><option>KwaZulu-Natal</option><option>Gauteng</option><option>Western Cape</option><option>Free State</option><option>Limpopo</option><option>Mpumalanga</option><option>North West</option><option>Northern Cape</option></select></label>
      </div><h3 className="form-section-title">Education and employment</h3><div className="form-grid">
        <label className="field">Highest qualification *<select name="highest_qualification" defaultValue="" required><option value="">Select qualification</option><option>Below Grade 9</option><option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12 / Matric</option><option>N1–N6</option><option>Higher Certificate</option><option>Diploma</option><option>Advanced Diploma</option><option>Bachelor's degree</option><option>Honours degree</option><option>Postgraduate qualification</option><option>Other</option></select></label>
        <label className="field">Employment status *<select name="employment_status" defaultValue="" required><option value="">Select status</option><option>Unemployed</option><option>Employed</option><option>Self-employed</option><option>Student</option><option>Currently in training</option></select></label>
        <label className="field full">Previous training, experience or relevant skills<textarea name="previous_training" rows="3" placeholder="List previous courses, work experience, practical skills or relevant exposure."/></label>
        <label className="field full">Upload your CV (optional)
          <input type="file" name="cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"/>
          <small>PDF, DOC or DOCX · Maximum 8 MB. The CV is linked to your application reference and visible only to authorised admissions staff.</small>
        </label>
      </div><h3 className="form-section-title">Emergency contact and learner support</h3><div className="form-grid">
        <Field label="Emergency contact full name *" name="emergency_contact_name" required/><Field label="Emergency contact phone *" name="emergency_contact_phone" required/>
        <label className="field full">Learning support or accessibility requirements (optional)<textarea name="support_needs" rows="3" placeholder="Share any support arrangements you would like the Centre to discuss with you."/></label>
      </div><h3 className="form-section-title">Programme and funding</h3><div className="form-grid">
        <label className="field full">Programme you wish to apply for *<select name="course_id" defaultValue="" required><option value="">Select a programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title} — {c.category}</option>)}</select></label>
        <label className="field full">Why would you like to attend this programme?<textarea name="motivation" rows="3" placeholder="Briefly describe your goals and reasons for applying."/></label>
        <label className="field full funding-check"><input type="checkbox" name="funding_required"/> I would like information about bursaries or other funding support.</label>
        <label className="field full">Funding information (optional)<textarea name="funding_notes" rows="2" placeholder="Share any funding questions or circumstances relevant to your enquiry."/></label>
      </div><label className="consent-check application-fee-acknowledgement"><input type="checkbox" name="application_fee_acknowledged" required/><span>I acknowledge the compulsory R250 application fee for this programme application. A separate application fee applies to each programme application. Registration and tuition fees are separate charges.</span></label><h3 className="form-section-title">Account security and consent</h3><Field label="Create password (minimum 12 characters) *" name="password" type="password" required placeholder="Use a strong password of at least 12 characters"/>
      <label className="consent-check"><input type="checkbox" name="privacy_consent" required/><span>I confirm that the information supplied is accurate and consent to Litholi Global Spark Centre using these details to process my learner registration and admissions enquiry, contact me about the application and maintain the related learner record in accordance with the Centre's privacy notice.</span></label><button type="button" className="inline-link privacy-link" onClick={()=>goto('privacy')}>Read the privacy notice</button>
      <p className="form-privacy">Your optional CV is saved with your admissions reference and is available only to authorised admissions staff. Upload a PDF, DOC or DOCX file up to 8 MB. Do not submit bank card details or unrelated sensitive information.</p>
      </>}
      {page==='setup'&&<><Field label="Administrator full name" name="full_name" required/><Field label="Institutional email" name="email" type="email" required/><Field label="Password (minimum 12 characters)" name="password" type="password" required placeholder="At least 12 characters"/><Field label="One-time setup token" name="bootstrap_token" required placeholder="Copy from Render environment"/></>}
      {page==='login'&&<><Field label="Email address" name="email" type="email" required/><Field label="Password" name="password" type="password" required/></>}
      <button className="btn btn-navy full-btn" disabled={busy||(page==='register'&&!courses.length)}>{busy?'Please wait…':page==='register'?'Submit learner registration':page==='setup'?'Create administrator account':'Sign in'} <ArrowRight size={16}/></button>
      {page==='setup'?<p>Already set up? <button type="button" className="inline-link" onClick={()=>goto('login')}>Return to sign in</button></p>:<p>{page==='register'?'Already registered?':'New to Litholi?'} <button type="button" className="inline-link" onClick={()=>goto(page==='register'?'login':'register')}>{page==='register'?'Sign in':'Register as a learner'}</button></p>}
      {page==='login'&&bootstrapEnabled&&<p>First-time system setup? <button type="button" className="inline-link" onClick={()=>goto('setup')}>Create the initial administrator</button></p>}
      {page==='register'&&!courses.length&&<p className="form-privacy">The live programme catalogue is loading. Registration becomes available when programme data is connected.</p>}
      {page==='setup'&&<p className="form-privacy">The one-time setup token is available only in your private Render service environment. Setup closes automatically after the first administrator is created.</p>}
    </form></div></main>}
    {page==='portal'&&<main className="page-main portal-page"><div className="container">{!user?<div className="empty-state"><LockKeyhole size={36}/><h2>Sign in to access your portal</h2><p>Student, facilitator, assessor, finance and administrator access is role-controlled.</p><button className="btn btn-navy" onClick={()=>goto('login')}>Sign in <ArrowRight size={16}/></button></div>:<><div className="portal-header"><div><div className="eyebrow dark">LITHOLI DIGITAL CAMPUS</div><h1>Welcome, <em>{user.full_name.split(' ')[0]}.</em></h1><p>{user.role.replace('_',' ')} account · {user.email}</p></div><button className="btn btn-outline-dark" onClick={logout}>Sign out</button></div>
      {user.role==='student'?<StudentDashboard data={dashboard} token={token} onRefresh={()=>callApi('/api/student/dashboard',{},token).then(setDashboard)} onNotice={flash}/>:<AdminDashboard data={adminData} token={token} onNotice={flash} role={user.role}/>}
      </>}</div></main>}

    {page==='privacy'&&<main className="page-main"><PageHero label="INFORMATION & DATA PROTECTION" title={<>Learner information. <em>Handled with care.</em></>} text="This notice explains the information Litholi Global Spark Centre requests through its website and learner systems, and how that information is used."/><section className="section"><div className="container privacy-content"><div className="privacy-updated">Website privacy notice · Draft for institutional review · Last updated 8 December 2026</div><h2>1. Who is responsible for your information?</h2><p>Litholi Global Spark Centre (Pty) Ltd, based at Kwa Sandile, Tozane, Engcobo, Eastern Cape, South Africa, is responsible for the learner and application information submitted through this platform. Privacy enquiries can be sent to <a href="mailto:info@litholiprojects.co.za">info@litholiprojects.co.za</a>.</p><h2>2. What information may be collected?</h2><p>Depending on the service you use, the Centre may collect your name, contact details, date of birth, identity or passport reference, address, education and employment history, selected programme, emergency contact, learner support requests, bursary interest, application correspondence, attendance, assessment, enrolment, finance and certificate records. Technical logs may also be generated when you use the website.</p><h2>3. Why is the information used?</h2><p>Information is used to process admissions, create learner records, communicate about applications, administer programmes, support attendance and assessment, respond to learner support needs, manage funding applications, administer invoices and verify certificates. Information will not be requested for unrelated purposes through this form.</p><h2>4. Who may receive the information?</h2><p>Access is intended to be limited to authorised Centre personnel who need the information for their duties. Relevant information may be shared with a funding provider, delivery partner, employer, regulator or other authorised institution only where it is needed for a stated programme purpose and an appropriate basis and safeguards are in place. Being named as a prospective collaborator on this website does not automatically give an organisation access to learner records.</p><h2>5. Security and document handling</h2><p>The Centre will apply access controls and reasonable technical and organisational safeguards to learner records. Applicants may attach an optional CV in PDF, DOC or DOCX format (maximum 8 MB) to a programme application. CV files are stored with the related admissions record and can be downloaded only by authorised administrator or facilitator accounts. Do not upload bank card details or unrelated sensitive information; other supporting documents should only be supplied through a secure channel formally confirmed by the Centre.</p><h2>6. Retention and correction</h2><p>Records should be retained only for as long as required for the application, learning, funding, financial, legal and institutional purposes for which they were collected. You may contact the Centre to ask about access to or correction of information, or to raise a privacy concern. Requests may require identity verification before action is taken.</p><h2>7. Applicants under 18</h2><p>Where an applicant is under 18, the Centre may need to obtain appropriate parent or guardian involvement or consent before processing certain information or confirming enrolment. The admissions team should provide the correct process through an appropriate secure channel.</p><h2>8. Changes and review</h2><p>This is an operational website notice and must be reviewed and approved by the Centre's designated Information Officer or legal adviser before being treated as the final institutional privacy policy. The Centre may update it as its systems and processes develop.</p><p className="privacy-contact"><strong>Privacy enquiries:</strong> <a href="mailto:info@litholiprojects.co.za">info@litholiprojects.co.za</a></p></div></section></main>}
    {page==='verify'&&<main className="page-main"><PageHero label="CREDENTIAL AUTHENTICITY" title={<>Verify a Litholi <em>certificate.</em></>} text="Enter the unique verification code printed on a certificate to check its status against the Centre's verification register."/><section className="section"><div className="container verify-wrap"><form className="verify-card" onSubmit={submitVerify}><ShieldCheck size={32}/><h2>Certificate verification</h2><label className="field">Verification code<input value={verifyCode} onChange={e=>setVerifyCode(e.target.value)} required placeholder="Enter certificate verification code"/></label><button className="btn btn-navy">Verify credential <ArrowRight size={16}/></button>{verification&&<div className={verification.valid?'verify-result valid':'verify-result invalid'}>{verification.valid?<CheckCircle2/>:<CircleHelp/>}<div><strong>{verification.valid?'Certificate record found':'Verification unsuccessful'}</strong><p>{verification.message||((verification.certificate.full_name)+' · '+verification.certificate.course_title+' · '+verification.certificate.certificate_number+' · Status: '+verification.certificate.status)}</p></div></div>}</form><p className="verify-note">Verification confirms the record currently held in the Centre's database. It does not independently establish external accreditation or qualification recognition.</p></div></section></main>}

    <footer className="footer">
      <div className="container footer-book-feature">
        <div className="footer-book-visual"><img src="/images/makwande-gcora-mastering-linkedin-cover-2026.webp" alt="Book cover of Mastering LinkedIn to Land Your Dream Job by Makwande Gcora" loading="eager" decoding="async" fetchPriority="high"/></div>
        <div className="footer-book-copy">
          <span className="footer-kicker">FEATURED BOOK · VOLUME 1</span>
          <h2>Mastering LinkedIn to Land Your Dream Job</h2>
          <p className="footer-book-subtitle">Stand Out &amp; Connect</p>
          <p>A practical guide for jobseekers and professionals who want to strengthen their LinkedIn presence, build meaningful connections and improve their visibility to opportunities.</p>
          <p className="footer-book-author">By Makwande Gcora</p>
          <div className="footer-book-actions">
            <a className="footer-primary-link" href="https://wa.me/27774573727?text=Hello%20Litholi%20Global%20Spark%20Centre%2C%20I%20would%20like%20to%20enquire%20about%20Mastering%20LinkedIn%20to%20Land%20Your%20Dream%20Job." target="_blank" rel="noopener noreferrer">Enquire about the book <ArrowUpRight size={15}/></a>
            <a className="footer-secondary-link" href="mailto:info@litholiprojects.co.za?subject=Book%20enquiry%20-%20Mastering%20LinkedIn%20to%20Land%20Your%20Dream%20Job">Email an enquiry</a>
          </div>
        </div>
      </div>
      <div className="container footer-directory">
        <section className="footer-column footer-location">
          <div className="footer-brand"><img src="/litholi-crest.svg" alt="Official Litholi Global Spark Centre crest"/><div><strong>LITHOLI GLOBAL</strong><span>SPARK CENTRE (PTY) LTD</span></div></div>
          <p className="footer-tagline">Skills. Innovation. Opportunity.<br/>A learning initiative rooted in Engcobo, Eastern Cape.</p>
          <h3>VISIT OUR CENTRE</h3>
          <p className="footer-address">Kwa Sandile, Tozane<br/>Engcobo, Chris Hani District<br/>Eastern Cape 5050<br/>South Africa</p>
          <a className="footer-text-link" href="https://www.google.com/maps/search/?api=1&amp;query=Kwa%20Sandile%2C%20Tozane%2C%20Engcobo%2C%20Eastern%20Cape%205050%2C%20South%20Africa" target="_blank" rel="noopener noreferrer"><MapPinText/> Get directions to the campus <ArrowUpRight size={13}/></a>
        </section>
        <section className="footer-column">
          <h3>CONTACT THE CENTRE</h3>
          <a className="footer-contact-link" href="tel:+27774573727"><span>PHONE</span>077 457 3727</a>
          <a className="footer-contact-link" href="https://wa.me/27774573727" target="_blank" rel="noopener noreferrer"><span>WHATSAPP</span>Message our team <ArrowUpRight size={13}/></a>
          <a className="footer-contact-link" href="mailto:info@litholiprojects.co.za"><span>EMAIL</span>info@litholiprojects.co.za <ArrowUpRight size={13}/></a>
          <p>For admissions, programme information, learner support and general enquiries.</p>
          <a className="footer-text-link" href="https://za.linkedin.com/in/makwandegcora" target="_blank" rel="noopener noreferrer">Founder: Makwande Gcora on LinkedIn <ArrowUpRight size={13}/></a>
        </section>
        <nav className="footer-column footer-nav-column" aria-label="Explore Litholi">
          <h3>EXPLORE</h3>
          <button onClick={()=>goto('home')}>Home</button>
          <button onClick={()=>goto('about')}>About the Centre</button>
          <button onClick={()=>goto('programmes')}>Training programmes</button>
          <button onClick={()=>goto('admissions')}>Admissions &amp; applications</button>
          <button onClick={()=>goto('bursaries')}>Bursaries &amp; scholarships</button>
          <button onClick={()=>goto('home')}>Partners &amp; stakeholders</button>
        </nav>
        <nav className="footer-column footer-nav-column" aria-label="Learner resources">
          <h3>LEARNER RESOURCES</h3>
          <button onClick={()=>goto(user?'portal':'login')}>Student portal <ArrowUpRight size={13}/></button>
          <button onClick={()=>goto('register')}>Create learner account</button>
          <button onClick={()=>goto('verify')}>Certificate verification</button>
          <button onClick={()=>goto('privacy')}>Privacy notice</button>
          <a href="https://za.linkedin.com/company/litholi-global-spark-academy" target="_blank" rel="noopener noreferrer">Litholi on LinkedIn <ArrowUpRight size={13}/></a>
          <p className="footer-fee-note"><strong>Application fee: R250</strong> per programme application. Registration and tuition fees are separate charges.</p>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Litholi Global Spark Centre (Pty) Ltd. All rights reserved.</span>
        <span>Engcobo · Eastern Cape · South Africa</span>
        <span><a href="mailto:info@litholiprojects.co.za">info@litholiprojects.co.za</a></span>
      </div>
    </footer>
  </div>;
}

function AccreditationNotice(){
  return <section className="accreditation-section"><div className="container accreditation-strip">
    <div className="accreditation-title"><span className="accreditation-seal"><ShieldCheck size={25}/></span><div><strong>ACCREDITATION STATUS</strong><small>Registration and accreditation processes are underway.</small></div></div>
    <div className="accreditation-copy"><p>Provider registration is currently being pursued with the <strong>QCTO, relevant SETAs and CHIETA</strong>. Programme-specific accreditation and approvals are not yet confirmed.</p></div>
    <div className="authority-tags"><span>QCTO</span><span>SETA</span><span>CHIETA</span></div>
  </div></section>;
}
function PartnersSection(){
  const partners=[
    {name:'Chartell Solutions', logo:null, href:null, alt:'Chartell Solutions wordmark'},
    {name:'eSTUDY', logo:'https://www.estudysa.co.za/wp-content/uploads/2023/11/social-share.png', href:'https://www.estudysa.co.za/', alt:'eSTUDY official brand artwork'},
    {name:'Training Force', logo:'https://www.clindz-careers.co.za/wp-content/uploads/2024/04/Training-force.jpg', href:'https://trainingforce.co.za/', alt:'Training Force logo'},
    {name:'Transcend', logo:'https://www.transcend.co.za/hs-fs/hubfs/Icons/Transcend%20Logo%20Web%20%28RGB%29.png?height=777&name=Transcend+Logo+Web+%28RGB%29.png&width=2350', href:'https://www.transcend.co.za/', alt:'Transcend official corporate logo'},
    {name:'Makwande Careers', logo:'/images/makwande-careers-from-team-photo.webp', href:'https://www.makwandecareer.co.za/', alt:'Makwande Careers logo from the supplied Makwande team photograph'},
    {name:'Makwande Chemicals', logo:'/images/makwande-chemicals-from-team-photo.webp', href:null, alt:'Makwande Chemicals logo from the supplied Makwande team photograph'},
    {name:'Chemin', logo:'/images/chemin-official-logo.webp', href:'https://www.chemin.co.za/', alt:'Official Chemin logo — South African Chemical Technology Incubator'},
    {name:'ECDC', logo:'https://cisp.cachefly.net/assets/articles/images/resized/0001170898_resized_slide1.jpeg', href:'https://www.ecdc.co.za/', alt:'Eastern Cape Development Corporation official corporate emblem'},
    {name:'Eastern Cape Department of Education', logo:'https://www.ecdoe.gov.za/assets/img/logos/growth-logo.png', href:'https://www.ecdoe.gov.za/', alt:'Eastern Cape Department of Education official Building Blocks for Growth logo'},
    {name:'CAPACITI', logo:'/images/capaciti-logo-mark.jpg', href:'https://capaciti.org.za/', alt:'CAPACITI brand emblem'}
  ];
  return <section className="partners-section" id="partners"><div className="container">
    <div className="partner-strip-heading"><strong>OUR PARTNERS &amp; INSTITUTIONAL STAKEHOLDERS</strong><span>BUILDING SKILLS &amp; OPPORTUNITY</span></div>
    <div className="partner-logo-strip">{partners.map((partner)=><div className="partner-logo-item" key={partner.name}>
      {partner.href?<a href={partner.href} target="_blank" rel="noopener noreferrer" aria-label={partner.name}>{partner.logo?<img className={partner.name==='CAPACITI'?'capaciti-partner-logo':undefined} src={partner.logo} alt={partner.alt} loading={partner.name==='CAPACITI'?'eager':'lazy'} decoding="async"/>:<span className={partner.descriptor?'partner-wordmark partner-wordmark-with-caption':'partner-wordmark'}>{partner.name}{partner.descriptor&&<small>{partner.descriptor}</small>}</span>}</a>:<>{partner.logo?<img className={partner.name==='CAPACITI'?'capaciti-partner-logo':undefined} src={partner.logo} alt={partner.alt} loading={partner.name==='CAPACITI'?'eager':'lazy'} decoding="async"/>:<span className={partner.descriptor?'partner-wordmark partner-wordmark-with-caption':'partner-wordmark'}>{partner.name}{partner.descriptor&&<small>{partner.descriptor}</small>}</span>}</>}
    </div>)}</div>
    <p className="partner-disclaimer">Organisations shown are part of the Centre's intended collaboration ecosystem. Any partnership, sponsorship, referral, programme delivery or placement arrangement remains subject to the relevant formal agreement and confirmed scope.</p>
  </div></section>;
}
function MakwandeBrandLockup(){
  return <section className="mkw-brand-section">
    <div className="container mkw-brand-layout">
      <div className="mkw-brand-copy">
        <div className="eyebrow dark">A CONNECTED SKILLS ECOSYSTEM</div>
        <h2>One vision. <em>Shared impact.</em></h2>
        <p>Litholi Global Spark Centre, Makwande Careers and Makwande Chemicals bring together skills development, career readiness and practical chemical-industry experience in support of opportunity and enterprise in South Africa.</p>
      </div>
      <div className="mkw-brand-lockup" aria-label="Litholi Global Spark Centre, Makwande Careers and Makwande Chemicals">
        <div className="mkw-brand-mark litholi"><img src="/litholi-crest.svg" alt="Litholi Global Spark Centre crest"/><strong>LITHOLI GLOBAL</strong><small>SPARK CENTRE</small></div>
        <div className="mkw-brand-divider"></div>
        <div className="mkw-brand-mark"><img src="/images/makwande-careers-from-team-photo.webp" alt="Makwande Careers logo"/></div>
        <div className="mkw-brand-divider"></div>
        <div className="mkw-brand-mark"><img src="/images/makwande-chemicals-from-team-photo.webp" alt="Makwande Chemicals logo"/></div>
      </div>
    </div>
  </section>;
}
function FounderImpactSection(){
  return <section className="founder-impact-section" id="founder">
    <div className="container">
      <div className="founder-impact-kicker"><span></span> LEADERSHIP · REACH · OPPORTUNITY</div>
      <div className="founder-impact-grid">
        <div className="founder-impact-portrait">
          <img src="/images/founder-makwande-gcora-2026.webp" alt="Makwande Gcora wearing the Litholi Global Spark Academy crest, Founder and Director of Litholi Global Spark Centre" loading="eager" fetchPriority="high" decoding="async"/>
          <div className="founder-impact-portrait-label"><strong>MAKWANDE GCORA</strong><span>FOUNDER &amp; DIRECTOR</span></div>
        </div>
        <div className="founder-impact-content">
          <div className="eyebrow dark">FROM ENGCOBO TO A GLOBAL PROFESSIONAL NETWORK</div>
          <h2>Leadership with <em>reach and purpose.</em></h2>
          <h3>Makwande Gcora</h3>
          <p className="founder-impact-role">Founder &amp; Director · Litholi Global Spark Centre</p>
          <p className="founder-impact-bio">A Chemical Engineer and entrepreneur, Makwande Gcora brings together skills development, career support and enterprise-building. Through Makwande Careers and Makwande Chemicals, his work connects people, industry and practical opportunities. At Litholi Global Spark Centre, that experience supports a clear ambition: strengthen skills locally in Engcobo while creating pathways to opportunity across South Africa and beyond.</p>
          <div className="founder-impact-stats">
            <div><strong>322,000+</strong><span>LinkedIn followers</span></div>
            <div><strong>30M+</strong><span>Post impressions · 365 days</span></div>
            <div><strong>200+</strong><span>Graduates supported · 4 years</span></div>
          </div>
          <p className="founder-impact-global">GLOBAL PROFESSIONAL VISIBILITY</p>
          <p className="founder-impact-global-copy">A network connecting graduates, jobseekers, recruiters, employers, HR professionals and training organisations. The platform creates opportunities for conversations, visibility and collaboration that extend beyond South Africa’s borders.</p>
          <a className="founder-linkedin-button" href="https://za.linkedin.com/in/makwandegcora" target="_blank" rel="noopener noreferrer">View Founder’s LinkedIn profile <ArrowUpRight size={17}/></a>
          <p className="founder-impact-source">LinkedIn figures are snapshots of the Founder’s personal profile and recent published activity, not the Centre’s own page metrics. Impressions are content views, not unique individuals; totals change over time. Graduate-support figure reflects opportunities accessed through internships, learnerships, recruitment and employment support.</p>
        </div>
      </div>
    </div>
  </section>;
}
function PageHero({label,title,text}){return <section className="page-hero"><div className="container"><div className="eyebrow light">{label}</div><h1>{title}</h1><p>{text}</p></div></section>;}
function FeeSummary(){
  return <section className="fee-summary" aria-label="Application, registration and tuition fees">
    <div className="fee-summary-heading"><strong>FEES &amp; CHARGES</strong><span>PLEASE READ BEFORE APPLYING</span></div>
    <div className="fee-summary-grid">
      <article className="fee-summary-item fee-summary-application"><span>APPLICATION FEE · PER APPLICATION</span><strong>{money(APPLICATION_FEE)}</strong><p>Compulsory for every programme application. A separate invoice is generated for each application, and review begins once payment is recorded.</p></article>
      <article className="fee-summary-item"><span>REGISTRATION FEE</span><strong>Separate charge</strong><p>A once-off enrolment administration fee, communicated separately when an applicant accepts an offer and proceeds to register.</p></article>
      <article className="fee-summary-item"><span>TUITION FEE</span><strong>Programme-specific</strong><p>The cost of training and programme delivery. It varies by programme and is shown in the course listing or confirmed in writing.</p></article>
    </div>
    <p className="fee-summary-footnote">The R250 application fee does not include, replace or offset the registration fee or tuition fee. Payment instructions are provided by the Centre; applications remain pending until the application fee is recorded as paid.</p>
  </section>;
}
function Field({label,name,type='text',required=false,placeholder='',defaultValue}){return <label className="field">{label}<input name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue}/></label>;}
function MapPinText(){return <span className="pin-glyph">⌖</span>;}

function StudentDashboard({data,onRefresh,onNotice,token}){
  const [editing,setEditing]=useState(false);
  const [saving,setSaving]=useState(false);
  if(!data)return <div className="empty-state"><div className="loader"></div><p>Loading your student records…</p></div>;
  const profile=data.profile||{};
  const saveProfile=async(e)=>{
    e.preventDefault();setSaving(true);
    const payload=Object.fromEntries(new FormData(e.currentTarget).entries());
    try{await callApi('/api/student/profile',{method:'PATCH',body:JSON.stringify(payload)},token);setEditing(false);await onRefresh();onNotice('Your learner profile has been updated.');}
    catch(error){onNotice(error.message);}
    finally{setSaving(false);}
  };
  return <div className="dashboard-grid">
    <section className="dash-main"><div className="dash-stats"><Stat label="Active enrolments" value={(data.enrolments||[]).filter(x=>x.status==='active').length}/><Stat label="Admission applications" value={(data.admissions||[]).length}/><Stat label="Bursary applications" value={(data.bursaryApplications||[]).length}/><Stat label="Certificates" value={(data.certificates||[]).length}/></div>
    <DashPanel title="My programmes"><Rows rows={(data.enrolments||[]).map(x=>({title:x.course_title,sub:x.code+' · '+x.status}))} empty="No enrolments yet. Your accepted programmes will appear here."/></DashPanel>
    <DashPanel title="Admissions tracking"><Rows rows={(data.admissions||[]).map(x=>({title:x.reference,sub:'Application status: '+x.status}))} empty="You do not have admissions applications linked to this account."/></DashPanel>
    <DashPanel title="Fees and invoices"><Rows rows={(data.invoices||[]).map(x=>({title:x.invoice_number+' · '+x.description,sub:money(x.amount)+' · '+x.status}))} empty="No invoices are linked to this learner account yet."/></DashPanel>
    <DashPanel title="Bursary applications"><Rows rows={(data.bursaryApplications||[]).map(x=>({title:x.bursary_title,sub:x.reference+' · '+x.status}))} empty="Bursary applications you submit will be listed here."/></DashPanel>
    <DashPanel title="Assessment results"><Rows rows={(data.assessments||[]).map(x=>({title:x.assessment_title,sub:x.mark===null?'Not marked':x.mark+' / '+x.max_mark+' · '+x.status}))} empty="Assessment results will appear when they are released."/></DashPanel>
    <DashPanel title="Attendance summary"><Rows rows={(data.attendance||[]).map(x=>({title:x.status,sub:x.count+' recorded sessions'}))} empty="Attendance will appear after you are enrolled and a facilitator records sessions."/></DashPanel></section>
    <aside className="dash-aside"><div className="profile-card"><div className="profile-avatar">{(profile.student_number||'L').slice(0,1)}</div><h3>Student profile</h3><p>{profile.student_number||'Student number pending'}</p><div className="profile-details"><span>{profile.province||'Province not added'}</span><span>{profile.municipality||'Municipality not added'}</span><span>{profile.highest_qualification||'Qualification not added'}</span><span>{profile.address||'Address not added'}</span></div><button className="text-link" onClick={()=>setEditing(!editing)}>{editing?'Close profile editor':'Edit learner profile'} <ArrowRight size={14}/></button></div>
    {editing&&<form className="profile-card profile-edit-form" onSubmit={saveProfile}><h3>Update learner details</h3><Field label="Mobile number" name="phone" defaultValue={profile.phone}/><Field label="Date of birth" name="date_of_birth" type="date" defaultValue={profile.date_of_birth?.slice(0,10)}/><Field label="ID / passport number" name="id_number" defaultValue={profile.id_number}/><Field label="Residential address" name="address" defaultValue={profile.address}/><Field label="Municipality" name="municipality" defaultValue={profile.municipality}/><Field label="Province" name="province" defaultValue={profile.province}/><Field label="Nationality" name="nationality" defaultValue={profile.nationality}/><Field label="Highest qualification" name="highest_qualification" defaultValue={profile.highest_qualification}/><Field label="Employment status" name="employment_status" defaultValue={profile.employment_status}/><Field label="Emergency contact name" name="emergency_contact_name" defaultValue={profile.emergency_contact_name}/><Field label="Emergency contact number" name="emergency_contact_phone" defaultValue={profile.emergency_contact_phone}/><label className="field">Previous training<textarea name="previous_training" rows="2" defaultValue={profile.previous_training||''}/></label><label className="field">Learning support requirements<textarea name="support_needs" rows="2" defaultValue={profile.support_needs||''}/></label><button className="btn btn-navy full-btn" disabled={saving}>{saving?'Saving…':'Save profile'} <CheckCircle2 size={15}/></button></form>}
    <div className="quick-card"><h3>Quick links</h3><button onClick={()=>window.location.assign('/#programmes')}>Browse programmes <ArrowUpRight size={14}/></button><button onClick={()=>window.location.assign('/#bursaries')}>Funding opportunities <ArrowUpRight size={14}/></button><button onClick={onRefresh}>Refresh records <ArrowUpRight size={14}/></button></div></aside>
  </div>;
}
function AdminDashboard({data,token,onNotice,role}){
  const [tab,setTab]=useState('overview');
  const [admissions,setAdmissions]=useState([]);
  const [invoices,setInvoices]=useState([]);
  const [businessSupportApps,setBusinessSupportApps]=useState([]);
  const [paymentForm,setPaymentForm]=useState(null);
  const [bursaryApps,setBursaryApps]=useState([]);
  const [bursaryRecords,setBursaryRecords]=useState([]);
  const [users,setUsers]=useState([]);
  const [adminCourses,setAdminCourses]=useState([]);
  const [loading,setLoading]=useState(false);
  const emptyBursaryForm={title:'',description:'',provider_name:'',provider_website:'',provider_email:'',provider_phone:'',external_url:'',opens_at:'',closes_at:'',funding_value:'',eligibility:'',supported_fields:'',study_level:'',province:'Eastern Cape',coverage:'',application_instructions:''};
  const [bursaryForm,setBursaryForm]=useState(emptyBursaryForm);
  const load=async()=>{
    try{const r=await callApi('/api/admin/admissions',{},token);setAdmissions(r.applications||[]);}catch{}
    try{const r=await callApi('/api/admin/business-support-applications',{},token);setBusinessSupportApps(r.applications||[]);}catch{}
    try{const r=await callApi('/api/admin/invoices',{},token);setInvoices(r.invoices||[]);}catch{}
    try{const r=await callApi('/api/admin/bursary-applications',{},token);setBursaryApps(r.applications||[]);}catch{}
    try{const r=await callApi('/api/admin/bursaries',{},token);setBursaryRecords(r.bursaries||[]);}catch{}
    try{const r=await callApi('/api/admin/users',{},token);setUsers(r.users||[]);}catch{}
    try{const r=await callApi('/api/admin/courses',{},token);setAdminCourses(r.courses||[]);}catch{}
  };
  useEffect(()=>{load();},[]);
  const changeAdmission=async(id,status)=>{try{await callApi('/api/admin/admissions/'+id,{method:'PATCH',body:JSON.stringify({status})},token);await load();onNotice('Admission application updated.');}catch(e){onNotice(e.message);}};
  const downloadCv=async(application)=>{
    try{
      const response=await fetch(API+'/api/admin/admissions/'+application.id+'/cv',{headers:{Authorization:'Bearer '+token}});
      if(!response.ok){
        const error=await response.json().catch(()=>({}));
        throw new Error(error.error||'The CV could not be downloaded.');
      }
      const blob=await response.blob();
      const url=window.URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=url;
      link.download=application.cv_filename||('CV-'+application.reference);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(()=>window.URL.revokeObjectURL(url),1000);
    }catch(error){onNotice(error.message||'The CV could not be downloaded.');}
  };

  const changeBusinessSupportStatus=async(id,status)=>{try{await callApi('/api/admin/business-support-applications/'+id,{method:'PATCH',body:JSON.stringify({status})},token);await load();onNotice('Business-support application status updated.');}catch(e){onNotice(e.message);}};
  const recordPayment=async(e)=>{e.preventDefault();if(!paymentForm)return;setLoading(true);try{await callApi('/api/admin/invoices/'+paymentForm.invoice_id+'/payments',{method:'POST',body:JSON.stringify({amount:Number(paymentForm.amount),method:paymentForm.method,provider_reference:paymentForm.provider_reference||undefined})},token);setPaymentForm(null);await load();onNotice('Payment recorded. The invoice and linked application status have been updated.');}catch(error){onNotice(error.message);}finally{setLoading(false);}};
  const createBursary=async(e)=>{
    e.preventDefault();setLoading(true);
    try{
      await callApi('/api/admin/bursaries',{method:'POST',body:JSON.stringify({
        ...bursaryForm,
        eligibility:bursaryForm.eligibility.split('\n').map(x=>x.trim()).filter(Boolean),
        supported_fields:bursaryForm.supported_fields.split('\n').map(x=>x.trim()).filter(Boolean),
        study_level:bursaryForm.study_level.split('\n').map(x=>x.trim()).filter(Boolean),
        province:bursaryForm.province.split(',').map(x=>x.trim()).filter(Boolean),
        coverage:bursaryForm.coverage.split('\n').map(x=>x.trim()).filter(Boolean),
        opens_at:bursaryForm.opens_at||undefined,closes_at:bursaryForm.closes_at||undefined,
        provider_website:bursaryForm.provider_website||undefined,provider_email:bursaryForm.provider_email||undefined,
        provider_phone:bursaryForm.provider_phone||undefined,external_url:bursaryForm.external_url||undefined
      })},token);
      setBursaryForm(emptyBursaryForm);
      await load();onNotice('Funding opportunity saved as a draft. Verify the provider and official application details before publishing.');
    }catch(err){onNotice(err.message);}
    finally{setLoading(false);}
  };
  const publishBursary=async(id)=>{try{await callApi('/api/admin/bursaries/'+id,{method:'PATCH',body:JSON.stringify({status:'open'})},token);await load();onNotice('Bursary published to the public funding page.');}catch(e){onNotice(e.message);}};
  const changeRole=async(id,role)=>{try{await callApi('/api/admin/users/'+id,{method:'PATCH',body:JSON.stringify({role})},token);await load();onNotice('User role updated.');}catch(e){onNotice(e.message);}};
  return <div className="admin-layout"><aside className="admin-sidebar"><div className="admin-label">INSTITUTIONAL MANAGEMENT</div>{[['overview','Overview'],['admissions','Admissions'],...(role==='administrator'||role==='finance'?[['fees','Fees & payments']]:[]),...(role==='administrator'||role==='facilitator'?[['business-support','Business support']]:[]),['bursaries','Bursaries & scholarships'],['courses','Programmes'],['people','Students & staff']].map(x=><button className={tab===x[0]?'selected':''} key={x[0]} onClick={()=>setTab(x[0])}>{x[1]}</button>)}<div className="admin-note">Access level: <strong>{role?.replace('_',' ')||'authorised staff'}</strong><br/>Manage learner records responsibly and restrict sensitive data to authorised staff.</div></aside><div className="admin-content">
    {tab==='overview'&&<><div className="eyebrow dark">INSTITUTIONAL SNAPSHOT</div><h2>Management overview</h2><div className="dash-stats"><Stat label="Published course outlines" value={data?.courses??'—'}/><Stat label="Open funding opportunities" value={data?.openBursaries??'—'}/><Stat label="Recorded payments" value={money(data?.recordedPayments??0)}/><Stat label="Registered accounts" value={(data?.users||[]).reduce((n,x)=>n+Number(x.count||0),0)}/></div><div className="admin-kpi-note">Funding opportunities shown here must be verified before publication. Programme outlines are not representations of accredited qualifications.</div><DashPanel title="Admissions pipeline"><Rows rows={(data?.admissions||[]).map(x=>({title:x.status.replace('_',' '),sub:x.count+' applications'}))} empty="No admission applications yet."/></DashPanel><DashPanel title="Bursary application pipeline"><Rows rows={(data?.bursaryApplications||[]).map(x=>({title:x.status,sub:x.count+' applications'}))} empty="No bursary applications yet."/></DashPanel></>}
    {tab==='admissions'&&<><div className="eyebrow dark">APPLICANT MANAGEMENT</div><h2>Admissions applications</h2><div className="table-wrap"><table><thead><tr><th>Applicant</th><th>Programme</th><th>Reference</th><th>Education</th><th>CV / résumé</th><th>Application fee</th><th>Status</th><th>Review</th></tr></thead><tbody>{admissions.map(a=><tr key={a.id}><td>{a.applicant_name}<small>{a.email} · {a.phone}</small></td><td>{a.course_title||'Not selected'}</td><td>{a.reference}</td><td>{a.education_level||'Not supplied'}</td><td>{a.cv_document_id?<><button type="button" className="inline-link" onClick={()=>downloadCv(a)}>Download CV <ArrowUpRight size={13}/></button><small>{a.cv_filename} · {Math.max(1,Math.ceil(Number(a.cv_file_size||0)/1024))} KB</small></>:<span className="status-pill">Not provided</span>}</td><td><span className="status-pill">{a.application_fee_status||'Not invoiced'}</span>{a.application_fee_amount!=null&&<small>{money(a.application_fee_amount)} · {a.application_fee_invoice||'Invoice'}</small>}</td><td><span className="status-pill">{a.status.replaceAll('_',' ')}</span></td><td><select value={a.status} onChange={e=>changeAdmission(a.id,e.target.value)}><option value="awaiting_application_fee">Awaiting R250 fee</option><option value="received">Received</option><option value="under_review">Under review</option><option value="shortlisted">Shortlisted</option><option value="accepted">Accepted</option><option value="waitlisted">Waitlisted</option><option value="declined">Declined</option><option value="enrolled">Enrolled</option></select></td></tr>)}</tbody></table>{!admissions.length&&<p className="table-empty">No applications have been received.</p>}</div><button className="btn btn-outline-dark admin-refresh" onClick={load}>Refresh applications <ArrowRight size={15}/></button></>}
    {tab==='business-support'&&<><div className="eyebrow dark">RURAL ENTERPRISE DEVELOPMENT</div><h2>Business-support applications</h2><p className="admin-intro">Review the full information supplied by entrepreneurs. Treat contact and business information as confidential and use it only for the requested support assessment.</p><div className="table-wrap"><table><thead><tr><th>Applicant</th><th>Business / industry</th><th>Support requested</th><th>Received</th><th>Application status</th><th>Full intake</th></tr></thead><tbody>{businessSupportApps.map(a=><tr key={a.id}><td>{a.full_name}<small>{a.email}<br/>{a.phone}</small><small>Ref: {a.reference}</small></td><td>{a.business_name||'Name not supplied'}<small>{a.industry}</small><small>{String(a.business_stage||'').replaceAll('_',' ')}</small></td><td>{(a.support_needs||[]).slice(0,3).join(' · ')}{(a.support_needs||[]).length>3&&<small>+ {(a.support_needs||[]).length-3} more services</small>}</td><td>{new Date(a.created_at).toLocaleString('en-ZA')}</td><td><select value={a.status} onChange={e=>changeBusinessSupportStatus(a.id,e.target.value)}><option value="new">New enquiry</option><option value="contacted">Contacted</option><option value="consultation_booked">Consultation booked</option><option value="in_development">In development</option><option value="awaiting_external_decision">Awaiting external decision</option><option value="approved">Approved</option><option value="established">Established</option><option value="closed">Closed</option></select></td><td><details className="business-review-details"><summary>View full form</summary><div className="business-review-content"><h4>Services requested</h4><p>{(a.support_needs||[]).join(' · ')||'Not supplied'}</p>{Object.entries(a.details||{}).filter(([key])=>!['support_needs','privacy_consent','approval_acknowledgement','website_url'].includes(key)).map(([key,value])=><div className="business-review-row" key={key}><strong>{key.replaceAll('_',' ')}</strong><span>{Array.isArray(value)?value.join(' · '):value==null||value===''?'Not supplied':String(value).replaceAll('_',' ')}</span></div>)}{a.reviewer_notes&&<p><strong>Internal notes:</strong> {a.reviewer_notes}</p>}</div></details></td></tr>)}</tbody></table>{!businessSupportApps.length&&<p className="table-empty">No business-support applications have been received.</p>}</div><button className="btn btn-outline-dark admin-refresh" onClick={load}>Refresh business-support applications <ArrowRight size={15}/></button></>}
    {tab==='fees'&&<><div className="eyebrow dark">APPLICATION FEE MANAGEMENT</div><h2>Invoices and payment records</h2><p className="admin-intro">The compulsory programme application fee is R250 per application. Registration fees and tuition fees are separate charges. Record a payment only after the funds have cleared in the Centre's account.</p><div className="table-wrap"><table><thead><tr><th>Applicant</th><th>Application reference</th><th>Invoice</th><th>Description</th><th>Amount</th><th>Paid</th><th>Status</th><th>Action</th></tr></thead><tbody>{invoices.map(inv=><tr key={inv.id}><td>{inv.applicant_name||inv.student_name||'Applicant account not linked'}<small>{inv.email||''}</small></td><td>{inv.application_reference||'—'}</td><td>{inv.invoice_number}</td><td>{inv.description}</td><td>{money(inv.amount)}</td><td>{money(inv.paid_amount||0)}</td><td><span className="status-pill">{inv.status}</span></td><td><button className="small-action" disabled={inv.status==='paid'||inv.status==='cancelled'} onClick={()=>setPaymentForm({invoice_id:inv.id,invoice_number:inv.invoice_number,amount:String(Math.max(0,Number(inv.amount)-Number(inv.paid_amount||0)).toFixed(2)),method:'EFT',provider_reference:''})}>Record payment</button></td></tr>)}</tbody></table>{!invoices.length&&<p className="table-empty">No invoices have been issued.</p>}</div>{paymentForm&&<form className="form-card admin-form" onSubmit={recordPayment}><h3>Record payment · {paymentForm.invoice_number}</h3><div className="form-grid"><label className="field">Amount received (R) *<input type="number" min="0.01" step="0.01" value={paymentForm.amount} onChange={e=>setPaymentForm({...paymentForm,amount:e.target.value})} required/></label><label className="field">Payment method *<select value={paymentForm.method} onChange={e=>setPaymentForm({...paymentForm,method:e.target.value})}><option value="EFT">EFT</option><option value="Cash">Cash</option><option value="Card">Card</option><option value="Other">Other</option></select></label><label className="field full">Bank / receipt reference (optional)<input value={paymentForm.provider_reference} onChange={e=>setPaymentForm({...paymentForm,provider_reference:e.target.value})}/></label></div><p className="form-privacy">Check the bank statement or official receipt before recording a payment. This action updates the invoice and, when the R250 application fee is fully paid, releases the linked application to the admissions review queue.</p><div className="form-actions"><button className="btn btn-navy" disabled={loading}>{loading?'Saving…':'Confirm payment received'} <CheckCircle2 size={15}/></button><button type="button" className="btn btn-outline-dark" onClick={()=>setPaymentForm(null)}>Cancel</button></div></form>}</>}
    {tab==='bursaries'&&<><div className="eyebrow dark">FUNDING MANAGEMENT</div><h2>Bursaries and scholarships</h2><p className="admin-intro">Add funding opportunities only after checking the funder, official application route, eligibility and closing date. New entries start as drafts and are not visible to learners until published.</p><form className="form-card admin-form" onSubmit={createBursary}><h3>New bursary / scholarship draft</h3>
      <div className="form-grid">
        <label className="field full">Opportunity title *<input required value={bursaryForm.title} onChange={e=>setBursaryForm({...bursaryForm,title:e.target.value})}/></label>
        <label className="field">Funding provider *<input required value={bursaryForm.provider_name} onChange={e=>setBursaryForm({...bursaryForm,provider_name:e.target.value})}/></label>
        <label className="field">Provider website<input type="url" value={bursaryForm.provider_website} onChange={e=>setBursaryForm({...bursaryForm,provider_website:e.target.value})}/></label>
        <label className="field">Provider contact email<input type="email" value={bursaryForm.provider_email} onChange={e=>setBursaryForm({...bursaryForm,provider_email:e.target.value})}/></label>
        <label className="field">Provider contact phone<input value={bursaryForm.provider_phone} onChange={e=>setBursaryForm({...bursaryForm,provider_phone:e.target.value})}/></label>
        <label className="field full">Official application / opportunity URL<input type="url" value={bursaryForm.external_url} onChange={e=>setBursaryForm({...bursaryForm,external_url:e.target.value})}/></label>
        <label className="field full">Description *<textarea required minLength="20" rows="3" value={bursaryForm.description} onChange={e=>setBursaryForm({...bursaryForm,description:e.target.value})}/></label>
        <label className="field">Opening date<input type="date" value={bursaryForm.opens_at} onChange={e=>setBursaryForm({...bursaryForm,opens_at:e.target.value})}/></label>
        <label className="field">Closing date<input type="date" value={bursaryForm.closes_at} onChange={e=>setBursaryForm({...bursaryForm,closes_at:e.target.value})}/></label>
        <label className="field">Funding value / coverage<input value={bursaryForm.funding_value} onChange={e=>setBursaryForm({...bursaryForm,funding_value:e.target.value})}/></label>
        <label className="field">Applicable provinces<input value={bursaryForm.province} onChange={e=>setBursaryForm({...bursaryForm,province:e.target.value})} placeholder="Eastern Cape, Gauteng"/></label>
        <label className="field full">Eligibility criteria (one per line)<textarea rows="3" value={bursaryForm.eligibility} onChange={e=>setBursaryForm({...bursaryForm,eligibility:e.target.value})}/></label>
        <label className="field">Supported fields (one per line)<textarea rows="3" value={bursaryForm.supported_fields} onChange={e=>setBursaryForm({...bursaryForm,supported_fields:e.target.value})}/></label>
        <label className="field">Study levels (one per line)<textarea rows="3" value={bursaryForm.study_level} onChange={e=>setBursaryForm({...bursaryForm,study_level:e.target.value})}/></label>
        <label className="field">What the funding covers (one per line)<textarea rows="3" value={bursaryForm.coverage} onChange={e=>setBursaryForm({...bursaryForm,coverage:e.target.value})}/></label>
        <label className="field full">Application instructions<textarea rows="3" value={bursaryForm.application_instructions} onChange={e=>setBursaryForm({...bursaryForm,application_instructions:e.target.value})}/></label>
      </div><button className="btn btn-navy" disabled={loading}>{loading?'Saving…':'Save as draft'} <ArrowRight size={16}/></button></form><DashPanel title="Published and draft opportunities"><div className="table-wrap"><table><thead><tr><th>Opportunity</th><th>Provider</th><th>Closing date</th><th>Status</th><th>Action</th></tr></thead><tbody>{bursaryRecords.map(b=><tr key={b.id}><td>{b.title}</td><td>{b.provider_name||'Not recorded'}</td><td>{b.closes_at||'Not recorded'}</td><td><span className="status-pill">{b.status}</span></td><td>{b.status==='draft'?<button className="small-action" onClick={()=>publishBursary(b.id)}>Publish</button>:<span>—</span>}</td></tr>)}</tbody></table>{!bursaryRecords.length&&<p className="table-empty">No bursary opportunities have been entered.</p>}</div></DashPanel><DashPanel title="Learner bursary applications"><Rows rows={bursaryApps.map(x=>({title:x.student_name+' · '+x.bursary_title,sub:x.reference+' · '+x.status}))} empty="No bursary applications received."/></DashPanel></>}
    {tab==='courses'&&<><div className="eyebrow dark">PROGRAMME CATALOGUE</div><h2>Training programme management</h2><p className="admin-intro">Review the 40 initial programme outlines, their delivery information and accreditation disclosures. Edit or publish only programmes approved for intake.</p><div className="table-wrap"><table><thead><tr><th>Code</th><th>Programme</th><th>Division</th><th>Duration</th><th>Accreditation status</th></tr></thead><tbody>{adminCourses.map(c=><tr key={c.id}><td>{c.code}</td><td>{c.title}</td><td>{c.category}</td><td>{c.duration||'To be confirmed'}</td><td>{c.accreditation_status||'Not yet confirmed'}</td></tr>)}</tbody></table></div></>}
    {tab==='people'&&<><div className="eyebrow dark">PEOPLE & ACCESS CONTROL</div><h2>Students, staff and role management</h2><p className="admin-intro">Assign roles only after confirming the person's identity and institutional responsibilities. Never assign administrator access for routine learner support.</p><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Current role</th><th>Change role</th><th>Status</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td>{u.phone||'—'}</td><td>{u.role}</td><td><select value={u.role} onChange={e=>changeRole(u.id,e.target.value)}><option value="student">Student</option><option value="facilitator">Facilitator</option><option value="assessor">Assessor</option><option value="finance">Finance</option><option value="employer">Employer</option><option value="administrator">Administrator</option></select></td><td>{u.is_active?'Active':'Inactive'}</td></tr>)}</tbody></table>{!users.length&&<p className="table-empty">No learner or staff accounts have been registered.</p>}</div></>}
  </div></div>;
}
function Stat({label,value}){return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>;}
function DashPanel({title,children}){return <section className="dash-panel"><h3>{title}</h3>{children}</section>;}
function Rows({rows,empty}){return rows.length?<div className="data-rows">{rows.map((r,i)=><div className="data-row" key={i}><span>{r.title}</span><small>{r.sub}</small></div>)}</div>:<p className="empty-copy">{empty}</p>;}
export default App;
