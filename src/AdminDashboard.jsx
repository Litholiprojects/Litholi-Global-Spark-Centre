import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownToLine, ArrowRight, Award, BookOpen, BriefcaseBusiness, Building2,
  CalendarDays, CheckCircle2, ClipboardCheck, FileText, GraduationCap, LayoutDashboard,
  Megaphone, RefreshCw, Search, ShieldCheck, Users, Wallet, X
} from 'lucide-react';
import './admin.css';

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const money = value => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(Number(value || 0));
const dateLabel = value => value ? new Date(value).toLocaleDateString('en-ZA') : '—';
const dateTime = value => value ? new Date(value).toLocaleString('en-ZA') : '—';

async function adminApi(path, options = {}, token = '') {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      ...(typeof FormData !== 'undefined' && options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The administration request could not be completed.');
  return data;
}

const roleTabs = {
  administrator: [
    ['overview','Overview',LayoutDashboard],['admissions','Admissions',FileText],['registrations','Registrations',ClipboardCheck],['learners','Learners',GraduationCap],
    ['enrolments','Enrolments',BookOpen],['attendance','Attendance',CalendarDays],['assessments','Assessments',ClipboardCheck],
    ['certificates','Certificates',Award],['programmes','Programmes',BookOpen],['modules','Learning content',BookOpen],['progress','Learning progress',Activity],
    ['business-support','Business support',Building2],['finance','Finance',Wallet],['bursaries','Funding',ShieldCheck],
    ['career-support','Makwande Careers',BriefcaseBusiness],['careers','Jobs & applications',BriefcaseBusiness],['employers','Employers',Building2],
    ['communications','Communications',Megaphone],['people','Users & access',Users],['audit','Audit trail',Activity],['reports','Reports & exports',ArrowDownToLine]
  ],
  facilitator: [
    ['overview','Overview',LayoutDashboard],['admissions','Admissions',FileText],['learners','Learners',GraduationCap],
    ['enrolments','Enrolments',BookOpen],['attendance','Attendance',CalendarDays],['assessments','Assessments',ClipboardCheck],
    ['programmes','Programmes',BookOpen],['modules','Learning content',BookOpen],['progress','Learning progress',Activity],['business-support','Business support',Building2],['career-support','Makwande Careers',BriefcaseBusiness]
  ],
  assessor: [
    ['overview','Overview',LayoutDashboard],['learners','Learners',GraduationCap],
    ['assessments','Assessments',ClipboardCheck],['certificates','Certificates',Award],['programmes','Programmes',BookOpen],['modules','Learning content',BookOpen],['progress','Learning progress',Activity]
  ],
  finance: [
    ['overview','Overview',LayoutDashboard],['registrations','Registrations',ClipboardCheck],['finance','Finance',Wallet],['bursaries','Funding',ShieldCheck],['learners','Learners',GraduationCap],['reports','Reports & exports',ArrowDownToLine]
  ]
};

function Metric({ label, value, caption }) {
  return <article className="admin-metric"><span>{label}</span><strong>{value == null ? '—' : value}</strong>{caption && <small>{caption}</small>}</article>;
}
function SectionHeading({ eyebrow, title, note, actions }) {
  return <div className="admin-section-heading"><div><span className="admin-eyebrow">{eyebrow}</span><h2>{title}</h2>{note && <p>{note}</p>}</div>{actions && <div className="admin-heading-actions">{actions}</div>}</div>;
}
function Empty({ children = 'No records have been entered yet.' }) {
  return <div className="admin-empty"><FileText size={22}/><span>{children}</span></div>;
}
function Table({ headers, children, empty }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table>{empty && <Empty>{empty}</Empty>}</div>;
}
function Status({ value }) {
  const text = String(value || 'unknown').replaceAll('_',' ');
  return <span className={'admin-status status-' + String(value || '').toLowerCase().replaceAll('_','-')}>{text}</span>;
}
function Field({ label, children, wide = false }) {
  return <label className={wide ? 'wide' : ''}>{label}{children}</label>;
}

export function EmployerDashboard({ token, onNotice }) {
  const [jobs,setJobs] = useState([]);
  const [applications,setApplications] = useState([]);
  const [form,setForm] = useState({title:'',organisation:'',location:'',description:'',requirements:'',closing_date:'',external_url:''});
  const [busy,setBusy] = useState(false);
  const load = async () => {
    try {
      const [j,a] = await Promise.all([adminApi('/api/employer/jobs',{},token),adminApi('/api/employer/applications',{},token)]);
      setJobs(j.jobs||[]); setApplications(a.applications||[]);
    } catch (e) { onNotice(e.message); }
  };
  useEffect(()=>{load();},[token]);
  const submit = async e => {
    e.preventDefault(); setBusy(true);
    try {
      await adminApi('/api/employer/jobs',{method:'POST',body:JSON.stringify({...form,closing_date:form.closing_date||undefined,external_url:form.external_url||undefined})},token);
      setForm({title:'',organisation:'',location:'',description:'',requirements:'',closing_date:'',external_url:''});
      await load(); onNotice('Vacancy saved as a draft for institutional review.');
    } catch(e){onNotice(e.message);} finally{setBusy(false);}
  };
  const update = async (id,status) => {
    try { await adminApi('/api/employer/applications/'+id,{method:'PATCH',body:JSON.stringify({status})},token); await load(); onNotice('Candidate status updated.'); }
    catch(e){onNotice(e.message);}
  };
  return <section className="admin-shell employer-shell">
    <header className="admin-topbar"><div><span className="admin-eyebrow">EMPLOYER WORKSPACE</span><h2>Vacancy and candidate management</h2><p>Your vacancies remain drafts until approved for publication.</p></div><button className="admin-btn secondary" onClick={load}><RefreshCw size={15}/> Refresh</button></header>
    <div className="admin-grid four"><Metric label="Your vacancies" value={jobs.length}/><Metric label="Published vacancies" value={jobs.filter(j=>j.status==='published').length}/><Metric label="Applications received" value={applications.length}/><Metric label="Shortlisted" value={applications.filter(a=>a.status==='shortlisted').length}/></div>
    <div className="admin-panel"><h3>Create a vacancy</h3><form className="admin-form-grid" onSubmit={submit}>
      <Field label="Job title *"><input required minLength="3" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></Field>
      <Field label="Organisation *"><input required minLength="2" value={form.organisation} onChange={e=>setForm({...form,organisation:e.target.value})}/></Field>
      <Field label="Location"><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></Field>
      <Field label="Closing date"><input type="date" value={form.closing_date} onChange={e=>setForm({...form,closing_date:e.target.value})}/></Field>
      <Field label="Job description *" wide><textarea required minLength="20" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></Field>
      <Field label="Requirements" wide><textarea rows="3" value={form.requirements} onChange={e=>setForm({...form,requirements:e.target.value})}/></Field>
      <Field label="External application URL" wide><input type="url" value={form.external_url} onChange={e=>setForm({...form,external_url:e.target.value})}/></Field>
      <div className="wide"><button className="admin-btn primary" disabled={busy}>{busy?'Saving…':'Save vacancy draft'} <ArrowRight size={15}/></button></div>
    </form></div>
    <div className="admin-panel"><h3>Your vacancies</h3><Table headers={['Vacancy','Location','Status','Created']} empty={!jobs.length?'No vacancies created yet.':null}>
      {jobs.map(j=><tr key={j.id}><td><strong>{j.title}</strong><small>{j.organisation}</small></td><td>{j.location||'—'}</td><td><Status value={j.status}/></td><td>{dateLabel(j.created_at)}</td></tr>)}
    </Table></div>
    <div className="admin-panel"><h3>Candidate applications</h3><Table headers={['Candidate','Vacancy','Submitted','Pipeline status']} empty={!applications.length?'No candidate applications received yet.':null}>
      {applications.map(a=><tr key={a.id}><td><strong>{a.student_name}</strong><small>{a.student_email}</small></td><td>{a.job_title}</td><td>{dateLabel(a.created_at)}</td><td><select value={a.status} onChange={e=>update(a.id,e.target.value)}><option value="reviewing">Reviewing</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="offered">Offered</option><option value="declined">Declined</option></select></td></tr>)}
    </Table></div>
  </section>;
}

export default function AdminDashboard({data,token,onNotice,role}) {
  const isAdmin=role==='administrator', isAssessor=role==='assessor', isFinance=role==='finance';
  const tabs=roleTabs[role]||roleTabs.administrator;
  const [tab,setTab]=useState('overview');
  const [search,setSearch]=useState('');
  const [busy,setBusy]=useState(false);
  const [overview,setOverview]=useState(data||{});
  const [admissions,setAdmissions]=useState([]);
  const [registrations,setRegistrations]=useState([]);
  const [registrationFee,setRegistrationFee]=useState('');
  const [businessApps,setBusinessApps]=useState([]);
  const [careerRequests,setCareerRequests]=useState([]);
  const [students,setStudents]=useState([]);
  const [enrolments,setEnrolments]=useState([]);
  const [sessions,setSessions]=useState([]);
  const [roster,setRoster]=useState([]);
  const [assessments,setAssessments]=useState([]);
  const [results,setResults]=useState([]);
  const [certificates,setCertificates]=useState([]);
  const [courses,setCourses]=useState([]);
  const [modules,setModules]=useState([]);
  const [learningProgress,setLearningProgress]=useState([]);
  const [invoices,setInvoices]=useState([]);
  const [bursaries,setBursaries]=useState([]);
  const [bursaryApps,setBursaryApps]=useState([]);
  const [jobs,setJobs]=useState([]);
  const [jobApps,setJobApps]=useState([]);
  const [employers,setEmployers]=useState([]);
  const [announcements,setAnnouncements]=useState([]);
  const [users,setUsers]=useState([]);
  const [newAdmin,setNewAdmin]=useState({full_name:'',email:'',phone:'',password:''});
  const [auditLogs,setAuditLogs]=useState([]);
  const [selectedSession,setSelectedSession]=useState('');
  const [selectedAssessment,setSelectedAssessment]=useState('');
  const [markDrafts,setMarkDrafts]=useState({});
  const [newCourse,setNewCourse]=useState({code:'',title:'',category:'Digital Skills',description:'',duration:'',indicative_fee:'',is_published:false});
  const [newEnrolment,setNewEnrolment]=useState({student_id:'',course_id:'',admission_application_id:'',cohort:'',start_date:'',expected_end_date:''});
  const [newSession,setNewSession]=useState({course_id:'',session_date:new Date().toISOString().slice(0,10),cohort:'',topic:''});
  const [newAssessment,setNewAssessment]=useState({course_id:'',title:'',description:'',due_date:'',max_mark:'100'});
  const [newCertificate,setNewCertificate]=useState({student_id:'',course_id:'',result:'Pass',expiry_date:''});
  const [newModule,setNewModule]=useState({course_id:'',title:'',description:'',sequence_no:'1',learning_material_url:''});
  const [newInvoice,setNewInvoice]=useState({student_id:'',description:'',amount:'',due_date:''});
  const [payment,setPayment]=useState(null);
  const [bursaryForm,setBursaryForm]=useState({title:'',description:'',provider_name:'',external_url:'',closes_at:'',funding_value:''});
  const [announcement,setAnnouncement]=useState({title:'',body:'',audience:'all'});
  const [notes,setNotes]=useState({});

  useEffect(()=>{if(data)setOverview(data);},[data]);
  useEffect(()=>{if(!tabs.some(t=>t[0]===tab))setTab(tabs[0]?.[0]||'overview');},[role]);
  const load=async()=>{
    const get=async(path,setter,key)=>{try{const r=await adminApi(path,{},token);setter(r[key]||[]);}catch(e){console.warn(path,e.message);}};
    try{setOverview(await adminApi('/api/admin/overview',{},token));}catch(e){onNotice(e.message);}
    await Promise.all([
      get('/api/admin/admissions',setAdmissions,'applications'),
      get('/api/admin/registrations',setRegistrations,'registrations'),
      get('/api/admin/business-support-applications',setBusinessApps,'applications'),
      get('/api/admin/career-support',setCareerRequests,'requests'),
      get('/api/admin/students',setStudents,'students'),
      get('/api/admin/enrolments',setEnrolments,'enrolments'),
      get('/api/admin/attendance/sessions',setSessions,'sessions'),
      get('/api/admin/assessments',setAssessments,'assessments'),
      get('/api/admin/certificates',setCertificates,'certificates'),
      get('/api/admin/courses',setCourses,'courses'),
      get('/api/admin/modules',setModules,'modules'),
      get('/api/admin/module-progress',setLearningProgress,'progress'),
      get('/api/admin/invoices',setInvoices,'invoices'),
      get('/api/admin/bursaries',setBursaries,'bursaries'),
      get('/api/admin/bursary-applications',setBursaryApps,'applications'),
      get('/api/admin/jobs',setJobs,'jobs'),
      get('/api/admin/job-applications',setJobApps,'applications'),
      get('/api/admin/employers',setEmployers,'employers'),
      get('/api/admin/announcements',setAnnouncements,'announcements'),
      get('/api/admin/users',setUsers,'users'),
      get('/api/admin/audit-logs?limit=150',setAuditLogs,'logs')
    ]);
  };
  useEffect(()=>{load();},[token,role]);
  useEffect(()=>{if(role==='administrator'||role==='finance'){adminApi('/api/admin/registration-settings',{},token).then(r=>setRegistrationFee(String(r.settings?.amount??0))).catch(e=>console.warn(e.message));}},[token,role]);
  const notifyError=e=>onNotice(e?.message||'The change could not be saved.');
  const action=async(fn,message)=>{setBusy(true);try{await fn();await load();onNotice(message);return true;}catch(e){notifyError(e);return false;}finally{setBusy(false);}};
  const filtered=(rows,keys)=>rows.filter(row=>keys.some(key=>String(row[key]??'').toLowerCase().includes(search.toLowerCase())));
  const filteredAdmissions=useMemo(()=>filtered(admissions,['applicant_name','email','phone','reference','course_title','status']),[admissions,search]);
  const filteredStudents=useMemo(()=>filtered(students,['full_name','email','phone','student_number','province','municipality']),[students,search]);
  const filteredBusiness=useMemo(()=>filtered(businessApps,['full_name','business_name','industry','email','reference','status']),[businessApps,search]);
  const filteredCareer=useMemo(()=>filtered(careerRequests,['full_name','email','phone','reference','location','qualification','field_of_study','experience_level','target_roles','preferred_sectors','preferred_locations','status']),[careerRequests,search]);
  const filteredEnrolments=useMemo(()=>filtered(enrolments,['student_name','student_email','student_number','course_title','cohort','status']),[enrolments,search]);
  const filteredInvoices=useMemo(()=>filtered(invoices,['invoice_number','student_name','applicant_name','description','status']),[invoices,search]);
  const filteredJobs=useMemo(()=>filtered(jobs,['title','organisation','location','status']),[jobs,search]);
  const downloadFile=async(path,filename)=>{
    try{const r=await fetch(API+path,{headers:{Authorization:'Bearer '+token}});if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(e.error||'File download failed.');}
      const blob=await r.blob();const url=window.URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename||'document';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>window.URL.revokeObjectURL(url),1200);
    }catch(e){notifyError(e);}
  };
  const changeAdmission=(id,status)=>action(()=>adminApi('/api/admin/admissions/'+id,{method:'PATCH',body:JSON.stringify({status})},token),'Admission status updated.');
  const saveRegistrationFee=()=>action(()=>adminApi('/api/admin/registration-settings',{method:'PATCH',body:JSON.stringify({amount:Number(registrationFee),currency:'ZAR'})},token),'Registration fee updated.');
  const issueRegistrationInvoice=id=>action(()=>adminApi('/api/admin/registrations/'+id+'/issue-invoice',{method:'POST',body:JSON.stringify({})},token),'Registration invoice issued.');
  const verifyRegistrationPayment=id=>action(()=>adminApi('/api/admin/registrations/'+id+'/verify-payment',{method:'PATCH',body:JSON.stringify({})},token),'Payment verified and learner formally registered.');
  const changeBusiness=(a,status)=>action(()=>adminApi('/api/admin/business-support-applications/'+a.id,{method:'PATCH',body:JSON.stringify({status,reviewer_notes:notes[a.id]??a.reviewer_notes??''})},token),'Business-support record updated.');
  const saveBusinessNotes=a=>action(()=>adminApi('/api/admin/business-support-applications/'+a.id,{method:'PATCH',body:JSON.stringify({status:a.status,reviewer_notes:notes[a.id]??a.reviewer_notes??''})},token),'Internal case notes saved.');
  const updateCareerRequest=(a,status)=>action(()=>adminApi('/api/admin/career-support/'+a.id,{method:'PATCH',body:JSON.stringify({status,reviewer_notes:notes[a.id]??a.reviewer_notes??''})},token),'Makwande Careers case updated.');
  const saveCareerNotes=a=>action(()=>adminApi('/api/admin/career-support/'+a.id,{method:'PATCH',body:JSON.stringify({status:a.status,reviewer_notes:notes[a.id]??a.reviewer_notes??''})},token),'Makwande Careers case notes saved.');
  const updateUser=(u,changes)=>action(()=>adminApi('/api/admin/users/'+u.id,{method:'PATCH',body:JSON.stringify(changes)},token),'User access updated.');
  const updateEnrolment=(e,status)=>action(()=>adminApi('/api/admin/enrolments/'+e.id,{method:'PATCH',body:JSON.stringify({status})},token),'Enrolment status updated.');
  const updateCourse=(c,is_published)=>action(()=>adminApi('/api/admin/courses/'+c.id,{method:'PATCH',body:JSON.stringify({is_published})},token),is_published?'Programme published.':'Programme moved to draft.');
  const saveCourseFee=c=>action(()=>adminApi('/api/admin/courses/'+c.id,{method:'PATCH',body:JSON.stringify({indicative_fee:Number(c.feeDraft)})},token),'Course tuition fee updated.');
  const updateJob=(j,status)=>action(()=>adminApi('/api/admin/jobs/'+j.id,{method:'PATCH',body:JSON.stringify({status})},token),'Vacancy status updated.');
  const updateJobApp=(a,status)=>action(()=>adminApi('/api/admin/job-applications/'+a.id,{method:'PATCH',body:JSON.stringify({status})},token),'Candidate pipeline updated.');
  const revokeCertificate=c=>action(()=>adminApi('/api/admin/certificates/'+c.id,{method:'PATCH',body:JSON.stringify({status:'revoked'})},token),'Certificate revoked.');
  const publishAnnouncement=a=>action(()=>adminApi('/api/admin/announcements/'+a.id,{method:'PATCH',body:JSON.stringify({published:!a.published})},token),a.published?'Announcement unpublished.':'Announcement published.');
  const submitCourse=async e=>{e.preventDefault();if(await action(()=>adminApi('/api/admin/courses',{method:'POST',body:JSON.stringify(newCourse)},token),'Programme saved.'))setNewCourse({code:'',title:'',category:'Digital Skills',description:'',duration:'',indicative_fee:'',is_published:false});};
  const submitEnrolment=async e=>{e.preventDefault();if(await action(()=>adminApi('/api/admin/enrolments',{method:'POST',body:JSON.stringify({...newEnrolment,student_id:Number(newEnrolment.student_id),course_id:Number(newEnrolment.course_id),admission_application_id:newEnrolment.admission_application_id?Number(newEnrolment.admission_application_id):undefined,start_date:newEnrolment.start_date||undefined,expected_end_date:newEnrolment.expected_end_date||undefined})},token),'Learner enrolled.'))setNewEnrolment({student_id:'',course_id:'',admission_application_id:'',cohort:'',start_date:'',expected_end_date:''});};
  const submitSession=async e=>{e.preventDefault();const saved=await action(async()=>{const r=await adminApi('/api/admin/attendance/sessions',{method:'POST',body:JSON.stringify({...newSession,course_id:Number(newSession.course_id)})},token);setSelectedSession(String(r.session.id));await loadRoster(String(r.session.id));},'Attendance session created.');if(saved)setNewSession({course_id:'',session_date:new Date().toISOString().slice(0,10),cohort:'',topic:''});};
  const loadRoster=async id=>{setSelectedSession(id);if(!id){setRoster([]);return;}try{const r=await adminApi('/api/admin/attendance/sessions/'+id+'/roster',{},token);setRoster((r.roster||[]).map(x=>({...x,status:x.status||''})));}catch(e){notifyError(e);}};
  const saveRoster=async()=>action(()=>adminApi('/api/admin/attendance/sessions/'+selectedSession+'/records',{method:'POST',body:JSON.stringify({records:roster.map(x=>({student_id:x.student_id,status:x.status,notes:x.notes||''}))})},token),'Attendance records saved.');
  const submitAssessment=async e=>{e.preventDefault();const saved=await action(async()=>{const r=await adminApi('/api/admin/assessments',{method:'POST',body:JSON.stringify({...newAssessment,course_id:Number(newAssessment.course_id),max_mark:Number(newAssessment.max_mark),due_date:newAssessment.due_date||undefined})},token);await loadAssessmentResults(String(r.assessment.id));},'Assessment created.');if(saved)setNewAssessment({course_id:'',title:'',description:'',due_date:'',max_mark:'100'});};
  const loadAssessmentResults=async id=>{setSelectedAssessment(id);if(!id){setResults([]);return;}try{const r=await adminApi('/api/admin/assessments/'+id+'/results',{},token);setResults(r.results||[]);setMarkDrafts(Object.fromEntries((r.results||[]).map(x=>[x.student_id,{mark:x.mark==null?'':String(x.mark),feedback:x.feedback||''}])));}catch(e){notifyError(e);}};
  const saveMarks=async()=>action(async()=>{for(const r of results){const d=markDrafts[r.student_id]||{};if(d.mark===''||d.mark==null)continue;await adminApi('/api/admin/assessments/'+selectedAssessment+'/results',{method:'POST',body:JSON.stringify({student_id:r.student_id,mark:Number(d.mark),feedback:d.feedback||''})},token);}},'Assessment results saved.');
  const submitCertificate=async e=>{e.preventDefault();let verificationCode='';if(await action(async()=>{const r=await adminApi('/api/admin/certificates',{method:'POST',body:JSON.stringify({...newCertificate,student_id:Number(newCertificate.student_id),course_id:Number(newCertificate.course_id),expiry_date:newCertificate.expiry_date||undefined})},token);verificationCode=r.certificate.verification_code;},'Certificate issued.')){setNewCertificate({student_id:'',course_id:'',result:'Pass',expiry_date:''});onNotice('Certificate issued. Verification code: '+verificationCode);}};
  const submitModule=async e=>{e.preventDefault();if(await action(()=>adminApi('/api/admin/modules',{method:'POST',body:JSON.stringify({...newModule,course_id:Number(newModule.course_id),sequence_no:Number(newModule.sequence_no),learning_material_url:newModule.learning_material_url||undefined})},token),'Learning module created.'))setNewModule({course_id:'',title:'',description:'',sequence_no:'1',learning_material_url:''});};
  const submitInvoice=async e=>{e.preventDefault();if(await action(()=>adminApi('/api/admin/invoices',{method:'POST',body:JSON.stringify({...newInvoice,student_id:Number(newInvoice.student_id),amount:Number(newInvoice.amount),due_date:newInvoice.due_date||undefined})},token),'Invoice issued.'))setNewInvoice({student_id:'',description:'',amount:'',due_date:''});};
  const recordPayment=async e=>{e.preventDefault();if(!payment)return;if(await action(()=>adminApi('/api/admin/invoices/'+payment.invoice_id+'/payments',{method:'POST',body:JSON.stringify({amount:Number(payment.amount),method:payment.method,provider_reference:payment.provider_reference||undefined})},token),'Payment recorded.'))setPayment(null);};
  const submitBursary=async e=>{e.preventDefault();if(await action(()=>adminApi('/api/admin/bursaries',{method:'POST',body:JSON.stringify({...bursaryForm,closes_at:bursaryForm.closes_at||undefined,external_url:bursaryForm.external_url||undefined,status:'draft'})},token),'Funding opportunity saved as draft.'))setBursaryForm({title:'',description:'',provider_name:'',external_url:'',closes_at:'',funding_value:''});};
  const submitAnnouncement=async e=>{e.preventDefault();if(await action(()=>adminApi('/api/admin/announcements',{method:'POST',body:JSON.stringify({...announcement,published:false})},token),'Announcement saved as a draft.'))setAnnouncement({title:'',body:'',audience:'all'});};

  const reportItems = isFinance ? [
    { title:'Learner registry', description:'Learner identities, student numbers and contact records.', rows:students },
    { title:'Invoices and payment records', description:'Invoice balances, charges and recorded payments.', rows:invoices },
    { title:'Funding opportunities', description:'Bursaries and scholarship opportunities.', rows:bursaries },
    { title:'Funding applications', description:'Learner funding applications and review outcomes.', rows:bursaryApps }
  ] : [
    { title:'Admissions', description:'Applications, references, programme choices and application-fee status.', rows:admissions },
    { title:'Learner registry', description:'Learner identities, student numbers and contact records.', rows:students },
    { title:'Enrolments', description:'Learner-to-programme registrations, cohorts and enrolment status.', rows:enrolments },
    { title:'Attendance sessions', description:'Scheduled sessions and attendance register records.', rows:sessions },
    { title:'Assessments', description:'Assessment definitions, due dates and assessment status.', rows:assessments },
    { title:'Certificates', description:'Issued credentials, verification codes and certificate status.', rows:certificates },
    { title:'Programmes', description:'Programme catalogue, publication and delivery information.', rows:courses },
    { title:'Learning modules', description:'Programme modules and learning-resource references.', rows:modules },
    { title:'Learning progress', description:'Learner module completion and progress records.', rows:learningProgress },
    { title:'Business support', description:'Enterprise-support cases and case-management status.', rows:businessApps },
    { title:'Makwande Careers requests', description:'Job-search and application-assistance client enquiries.', rows:careerRequests },
    { title:'Invoices and payments', description:'Charges, balances and recorded payment information.', rows:invoices },
    { title:'Funding opportunities', description:'Bursaries and scholarship opportunities.', rows:bursaries },
    { title:'Funding applications', description:'Learner funding applications and review outcomes.', rows:bursaryApps },
    { title:'Vacancies', description:'Centre and employer job opportunities.', rows:jobs },
    { title:'Job applications', description:'Candidate applications and recruitment pipeline status.', rows:jobApps },
    { title:'Employers', description:'Employer accounts and organisation records.', rows:employers },
    { title:'Announcements', description:'Institutional notices and publication settings.', rows:announcements },
    { title:'Users and access', description:'Portal account roles and account activation status.', rows:users },
    { title:'Audit trail', description:'Administrative activity and recorded audit events.', rows:auditLogs }
  ];
  const downloadCsv = (filename, rows) => {
    if (!rows?.length) { onNotice('There are no records in this section to export yet.'); return; }
    const columns = [...new Set(rows.flatMap(row => Object.keys(row || {})))];
    const cell = value => {
      const raw = value == null ? '' : (typeof value === 'object' ? JSON.stringify(value) : String(value));
      return '"' + raw.replaceAll('"','""') + '"';
    };
    const csv = [columns.map(cell).join(','), ...rows.map(row => columns.map(column => cell(row[column])).join(','))].join('\r\n');
    const blob = new Blob(['\ufeff',csv], { type:'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  };

  return <div className="admin-shell">
    <aside className="admin-rail">
      <div className="admin-rail-brand"><span>L</span><div><strong>LITHOLI</strong><small>OPERATIONS CONSOLE</small></div></div>
      <div className="admin-rail-label">WORKSPACE</div>
      <nav>{tabs.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>{setTab(id);setSearch('');}}><Icon size={16}/><span>{label}</span></button>)}</nav>
      <div className="admin-rail-footer"><span>Signed-in role</span><strong>{role.replaceAll('_',' ')}</strong><small>Access is restricted by your account permissions.</small></div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span className="admin-eyebrow">LITHOLI GLOBAL SPARK CENTRE · MANAGEMENT</span><h1>{tabs.find(t=>t[0]===tab)?.[1]||'Administration'}</h1><p>Centralised learner, programme, finance and institutional operations.</p></div><button className="admin-btn secondary" onClick={load} disabled={busy}><RefreshCw size={15}/> Refresh records</button></header>
      {tab!=='overview'&&<div className="admin-toolbar"><label><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search this workspace…"/></label><span>{role.replaceAll('_',' ')} access</span></div>}
      {tab==='overview'&&<section>
        <SectionHeading eyebrow="LIVE INSTITUTIONAL SNAPSHOT" title="Management overview" note="Current operational indicators are taken from the central PostgreSQL records." actions={<button className="admin-btn secondary" onClick={load}><RefreshCw size={14}/> Refresh</button>}/>
        <div className="admin-grid four">
          <Metric label="Learner accounts" value={overview.students??0} caption="Registered learner profiles"/>
          <Metric label="Admission applications" value={overview.admissionApplications??0} caption="All received applications"/>
          <Metric label="Active enrolments" value={(overview.enrolments||[]).find(x=>x.status==='active')?.count??0} caption="Learners currently enrolled"/>
          <Metric label="Published programmes" value={overview.publishedCourses??0} caption={(overview.courses??0)+' programme records'}/>
          <Metric label="Recorded payments" value={money(overview.recordedPayments)} caption="Confirmed payment entries"/>
          <Metric label="Outstanding invoices" value={money(overview.outstandingInvoices)} caption={(overview.invoices??0)+' invoice records'}/>
          <Metric label="Business support cases" value={(overview.businessSupport||[]).reduce((n,x)=>n+Number(x.count),0)} caption="Entrepreneur enquiries"/>
          <Metric label="Published vacancies" value={(overview.publishedJobs??0)+' / '+(overview.jobs??0)} caption={(overview.jobApplications??0)+' candidate applications'}/>
        </div>
        <div className="admin-grid two">
          <div className="admin-panel"><h3>Admissions pipeline</h3>{(overview.admissions||[]).length?<div className="admin-pipeline">{overview.admissions.map(x=><div key={x.status}><span>{x.status.replaceAll('_',' ')}</span><strong>{x.count}</strong></div>)}</div>:<Empty>No admissions applications yet.</Empty>}</div>
          <div className="admin-panel"><h3>Business-support pipeline</h3>{(overview.businessSupport||[]).length?<div className="admin-pipeline">{overview.businessSupport.map(x=><div key={x.status}><span>{x.status.replaceAll('_',' ')}</span><strong>{x.count}</strong></div>)}</div>:<Empty>No business-support cases yet.</Empty>}</div>
        </div>
        <div className="admin-panel"><h3>Operational coverage</h3><div className="admin-coverage"><span><CalendarDays/> {overview.attendanceSessions??0} attendance sessions</span><span><ClipboardCheck/> {overview.assessments??0} assessments</span><span><Award/> {overview.certificates??0} active certificates</span><span><BookOpen/> {overview.learningModules??0} learning modules</span><span><Building2/> {overview.employers??0} active employer accounts</span><span><Wallet/> {overview.openBursaries??0} open funding opportunities</span></div></div>
      </section>}

      {tab==='admissions'&&<section><SectionHeading eyebrow="APPLICANT MANAGEMENT" title="Admissions applications" note="Review each application, check its R250 application-fee status and keep the applicant's CV linked to the reference."/>
        <Table headers={['Applicant','Programme','Reference','CV / résumé','Supporting documents','Application fee','Status','Review']} empty={!filteredAdmissions.length?'No matching admission applications.':null}>
          {filteredAdmissions.map(a=><tr key={a.id}><td><strong>{a.applicant_name}</strong><small>{a.email} · {a.phone}</small><details className="admin-record-details"><summary>Applicant details</summary><div><p><strong>Education:</strong> {a.education_level||'—'}</p><p><strong>Date of birth:</strong> {dateLabel(a.date_of_birth)}</p><p><strong>Location:</strong> {[a.municipality,a.province].filter(Boolean).join(', ')||'—'}</p><p><strong>Address:</strong> {a.address||'—'}</p><p><strong>Employment:</strong> {a.employment_status||'—'}</p><p><strong>Emergency contact:</strong> {a.emergency_contact_name||'—'} · {a.emergency_contact_phone||'—'}</p><p><strong>Previous training:</strong> {a.previous_training||'—'}</p><p><strong>Motivation:</strong> {a.message||'—'}</p></div></details></td><td>{a.course_title||'Not selected'}</td><td>{a.reference}</td><td>{a.cv_document_id?<button className="admin-link" onClick={()=>downloadFile('/api/admin/admissions/'+a.id+'/cv',a.cv_filename)}><ArrowDownToLine size={13}/> {a.cv_filename}</button>:<span className="muted">Not provided</span>}</td><td><div className="admin-document-list">{(Array.isArray(a.supporting_documents)?a.supporting_documents:[]).map(doc=><button key={doc.id} className="admin-link" onClick={()=>downloadFile('/api/admin/admissions/'+a.id+'/documents/'+doc.id,doc.original_filename)}><ArrowDownToLine size={13}/> {doc.original_filename}</button>)}{!(a.supporting_documents||[]).length&&<span className="muted">None attached</span>}</div></td><td><Status value={a.application_fee_status||'not invoiced'}/><small>{a.application_fee_amount!=null?money(a.application_fee_amount):'—'} {a.application_fee_invoice||''}</small></td><td><Status value={a.status}/></td><td><select value={a.status} disabled={a.status==='awaiting_application_fee'&&a.application_fee_status!=='paid'} onChange={e=>changeAdmission(a.id,e.target.value)}>{a.status==='awaiting_application_fee'&&<option value="awaiting_application_fee">Awaiting R250 fee</option>}<option value="received">Received</option><option value="under_review">Under review</option><option value="shortlisted">Shortlisted</option><option value="accepted">Accepted</option><option value="waitlisted">Waitlisted</option><option value="declined">Declined</option><option value="enrolled">Enrolled</option></select></td></tr>)}
        </Table>
      </section>}

      {tab==='registrations'&&<section>
        <SectionHeading eyebrow="FORMAL LEARNER REGISTRATION" title="Registration management" note="Issue a separate registration invoice after admission, verify payment and activate the learner's institutional registration."/>
        {isAdmin&&<div className="admin-panel"><h3>Registration fee configuration</h3><p className="muted">This fee is separate from the R250 application fee. Changes apply to future registration invoices; issued invoices retain their original amount.</p><div className="admin-form-grid"><Field label="Registration fee (ZAR)"><input type="number" min="0.01" step="0.01" value={registrationFee} onChange={e=>setRegistrationFee(e.target.value)}/></Field><div><button className="admin-btn primary" disabled={busy||!registrationFee||Number(registrationFee)<=0} onClick={saveRegistrationFee}>Save registration fee</button></div></div></div>}
        <div className="admin-panel"><h3>Accepted applicants awaiting registration invoice</h3><Table headers={['Applicant','Programme','Admission reference','Action']} empty={!admissions.some(a=>a.status==='accepted')?'No accepted applicants are awaiting registration.':null}>
          {admissions.filter(a=>a.status==='accepted'&&!registrations.some(r=>String(r.admission_application_id)===String(a.id))).map(a=><tr key={a.id}><td><strong>{a.applicant_name}</strong><small>{a.email} · {a.phone}</small></td><td>{a.course_title||'—'}</td><td>{a.reference}</td><td><button className="admin-btn primary" disabled={busy} onClick={()=>issueRegistrationInvoice(a.id)}>Issue registration invoice</button></td></tr>)}
        </Table></div>
        <div className="admin-panel"><h3>Registration invoices and learner records</h3><Table headers={['Learner','Programme','Registration reference','Invoice / fee','Payment','Registration','Action']} empty={!registrations.length?'No registration invoices have been issued.':null}>
          {registrations.map(r=><tr key={r.id}><td><strong>{r.applicant_name||r.student_name}</strong><small>{r.email}</small>{r.student_number&&<small>Student no. {r.student_number}</small>}</td><td>{r.course_title}</td><td>{r.registration_reference}<small>Admission: {r.admission_reference}</small></td><td>{r.invoice_number}<small>{money(r.fee_amount)}</small></td><td><Status value={r.payment_status}/></td><td><Status value={r.registration_status}/></td><td>{r.payment_status!=='paid'?<button className="admin-btn primary" disabled={busy||!isAdmin&&!isFinance} onClick={()=>verifyRegistrationPayment(r.id)}>Verify payment & register</button>:<span className="muted">Completed · {dateLabel(r.registered_at)}</span>}</td></tr>)}
        </Table></div>
      </section>}

      {tab==='learners'&&<section><SectionHeading eyebrow="LEARNER RECORDS" title="Learner registry" note="Central record of learner contact details, student numbers, education profiles and active enrolments."/>
        <Table headers={isFinance?['Learner','Student number','Account']:['Learner','Student number','Location','Qualification','Enrolments','Account']} empty={!filteredStudents.length?'No learner accounts have been registered.':null}>
          {filteredStudents.map(s=><tr key={s.id}><td><strong>{s.full_name}</strong><small>{s.email} · {s.phone||'No phone recorded'}</small>{!isFinance&&<details className="admin-record-details"><summary>Profile details</summary><div><p><strong>Date of birth:</strong> {dateLabel(s.date_of_birth)}</p><p><strong>ID / passport:</strong> {s.id_number||'—'}</p><p><strong>Gender:</strong> {s.gender||'—'}</p><p><strong>Nationality:</strong> {s.nationality||'—'}</p><p><strong>Address:</strong> {s.address||'—'}</p><p><strong>Emergency contact:</strong> {s.emergency_contact_name||'—'} · {s.emergency_contact_phone||'—'}</p><p><strong>Previous training:</strong> {s.previous_training||'—'}</p><p><strong>Learning support:</strong> {s.support_needs||'—'}</p></div></details>}</td><td>{s.student_number||'Not assigned'}</td>{!isFinance&&<><td>{[s.municipality,s.province].filter(Boolean).join(', ')||'Not supplied'}</td><td>{s.highest_qualification||'Not supplied'}</td><td>{s.active_enrolments||0} active</td></>}<td><Status value={s.is_active?'active':'inactive'}/></td></tr>)}
        </Table>
      </section>}

      {tab==='enrolments'&&<section><SectionHeading eyebrow="PROGRAMME REGISTRATION" title="Enrolment management" note="Create a learner-to-programme record and monitor progression from active registration to completion or withdrawal."/>
        {isAdmin&&<div className="admin-panel"><h3>Register a learner</h3><form className="admin-form-grid" onSubmit={submitEnrolment}>
          <Field label="Learner *"><select required value={newEnrolment.student_id} onChange={e=>setNewEnrolment({...newEnrolment,student_id:e.target.value})}><option value="">Select learner</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} · {s.student_number||s.email}</option>)}</select></Field>
          <Field label="Programme *"><select required value={newEnrolment.course_id} onChange={e=>setNewEnrolment({...newEnrolment,course_id:e.target.value})}><option value="">Select programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.code} · {c.title}</option>)}</select></Field>
          <Field label="Accepted admission application (optional)"><select value={newEnrolment.admission_application_id} onChange={e=>{const application=admissions.find(a=>String(a.id)===e.target.value);setNewEnrolment({...newEnrolment,admission_application_id:e.target.value,student_id:application?String(application.student_id||'') :newEnrolment.student_id,course_id:application?String(application.course_id||''):newEnrolment.course_id});}}><option value="">No linked application</option>{admissions.filter(a=>['accepted','enrolled'].includes(a.status)&&a.student_id&&a.course_id).map(a=><option key={a.id} value={a.id}>{a.reference} · {a.applicant_name}</option>)}</select></Field>
          <Field label="Cohort / intake"><input value={newEnrolment.cohort} onChange={e=>setNewEnrolment({...newEnrolment,cohort:e.target.value})}/></Field>
          <Field label="Start date"><input type="date" value={newEnrolment.start_date} onChange={e=>setNewEnrolment({...newEnrolment,start_date:e.target.value})}/></Field>
          <Field label="Expected completion"><input type="date" value={newEnrolment.expected_end_date} onChange={e=>setNewEnrolment({...newEnrolment,expected_end_date:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary" disabled={busy||!students.length||!courses.length}>Create enrolment <ArrowRight size={14}/></button></div>
        </form></div>}
        <Table headers={['Learner','Programme','Admission ref','Cohort','Start','Expected end','Status']} empty={!filteredEnrolments.length?'No enrolments recorded.':null}>
          {filteredEnrolments.map(e=><tr key={e.id}><td><strong>{e.student_name}</strong><small>{e.student_number||e.student_email}</small></td><td>{e.course_code} · {e.course_title}</td><td>{e.admission_reference||'Manual enrolment'}</td><td>{e.cohort||'—'}</td><td>{dateLabel(e.start_date)}</td><td>{dateLabel(e.expected_end_date)}</td><td><select value={e.status} onChange={x=>updateEnrolment(e,x.target.value)}><option value="active">Active</option><option value="completed">Completed</option><option value="deferred">Deferred</option><option value="withdrawn">Withdrawn</option></select></td></tr>)}
        </Table>
      </section>}

      {tab==='attendance'&&<section><SectionHeading eyebrow="LEARNER ENGAGEMENT" title="Attendance register" note="Create a dated learning session, load the active learner roster for its course and record attendance."/>
        <div className="admin-panel"><h3>Schedule an attendance session</h3><form className="admin-form-grid" onSubmit={submitSession}>
          <Field label="Programme *"><select required value={newSession.course_id} onChange={e=>setNewSession({...newSession,course_id:e.target.value})}><option value="">Select programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.code} · {c.title}</option>)}</select></Field>
          <Field label="Session date *"><input required type="date" value={newSession.session_date} onChange={e=>setNewSession({...newSession,session_date:e.target.value})}/></Field>
          <Field label="Cohort (optional)"><input value={newSession.cohort} onChange={e=>setNewSession({...newSession,cohort:e.target.value})}/></Field>
          <Field label="Topic / learning activity"><input value={newSession.topic} onChange={e=>setNewSession({...newSession,topic:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Create session <ArrowRight size={14}/></button></div>
        </form></div>
        <div className="admin-panel"><Field label="Select an attendance session"><select value={selectedSession} onChange={e=>loadRoster(e.target.value)}><option value="">Choose session</option>{sessions.map(s=><option key={s.id} value={s.id}>{s.session_date} · {s.course_title} {s.cohort?'· '+s.cohort:''}</option>)}</select></Field>
          {selectedSession&&<><Table headers={['Learner','Student number','Attendance status','Notes']} empty={!roster.length?'There are no active enrolments matching this course and cohort.':null}>
            {roster.map((r,i)=><tr key={r.student_id}><td>{r.full_name}</td><td>{r.student_number||'—'}</td><td><select required value={r.status} onChange={e=>setRoster(rows=>rows.map((x,j)=>j===i?{...x,status:e.target.value}:x))}><option value="">Select status</option><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="excused">Excused</option></select></td><td><input value={r.notes||''} onChange={e=>setRoster(rows=>rows.map((x,j)=>j===i?{...x,notes:e.target.value}:x))} placeholder="Optional note"/></td></tr>)}
          </Table><button className="admin-btn primary" disabled={!roster.length||roster.some(r=>!r.status)||busy} onClick={saveRoster}>Save attendance <CheckCircle2 size={14}/></button></>}
        </div>
        <div className="admin-panel"><h3>Attendance sessions</h3><Table headers={['Date','Programme','Topic','Cohort','Records']} empty={!sessions.length?'No attendance sessions yet.':null}>{sessions.map(s=><tr key={s.id}><td>{dateLabel(s.session_date)}</td><td>{s.course_title}</td><td>{s.topic||'—'}</td><td>{s.cohort||'—'}</td><td>{s.recorded||0}</td></tr>)}</Table></div>
      </section>}

      {tab==='assessments'&&<section><SectionHeading eyebrow="ASSESSMENT & MODERATION" title="Assessment register" note="Create course assessments, select a registered cohort and record learner marks and feedback."/>
        {(isAdmin||isAssessor)&&<div className="admin-panel"><h3>Create assessment</h3><form className="admin-form-grid" onSubmit={submitAssessment}>
          <Field label="Programme *"><select required value={newAssessment.course_id} onChange={e=>setNewAssessment({...newAssessment,course_id:e.target.value})}><option value="">Select programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.code} · {c.title}</option>)}</select></Field>
          <Field label="Assessment title *"><input required minLength="3" value={newAssessment.title} onChange={e=>setNewAssessment({...newAssessment,title:e.target.value})}/></Field>
          <Field label="Due date"><input type="date" value={newAssessment.due_date} onChange={e=>setNewAssessment({...newAssessment,due_date:e.target.value})}/></Field>
          <Field label="Maximum mark *"><input type="number" min="1" value={newAssessment.max_mark} onChange={e=>setNewAssessment({...newAssessment,max_mark:e.target.value})}/></Field>
          <Field label="Assessment instructions" wide><textarea rows="3" value={newAssessment.description} onChange={e=>setNewAssessment({...newAssessment,description:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Create assessment <ArrowRight size={14}/></button></div>
        </form></div>}
        <div className="admin-panel"><Field label="Assessment to mark"><select value={selectedAssessment} onChange={e=>loadAssessmentResults(e.target.value)}><option value="">Select assessment</option>{assessments.map(a=><option key={a.id} value={a.id}>{a.course_title} · {a.title}</option>)}</select></Field>
          {selectedAssessment&&<><Table headers={['Learner','Mark','Feedback']} empty={!results.length?'No active or completed enrolments for this assessment.':null}>
            {results.map(r=><tr key={r.student_id}><td><strong>{r.full_name}</strong><small>{r.student_number||'—'} · {r.result_status||'Not marked'}</small></td><td>{(isAdmin||isAssessor)?<input type="number" min="0" max={assessments.find(a=>String(a.id)===selectedAssessment)?.max_mark||100} step="0.01" value={markDrafts[r.student_id]?.mark??''} onChange={e=>setMarkDrafts(d=>({...d,[r.student_id]:{...d[r.student_id],mark:e.target.value}}))}/>:r.mark??'—'}</td><td>{(isAdmin||isAssessor)?<input value={markDrafts[r.student_id]?.feedback??''} onChange={e=>setMarkDrafts(d=>({...d,[r.student_id]:{...d[r.student_id],feedback:e.target.value}}))} placeholder="Feedback"/>:r.feedback||'—'}</td></tr>)}
          </Table>{(isAdmin||isAssessor)&&<button className="admin-btn primary" disabled={!results.length||busy} onClick={saveMarks}>Save marked results <CheckCircle2 size={14}/></button>}</>}
        </div>
        <div className="admin-panel"><h3>Assessments</h3><Table headers={['Programme','Assessment','Due date','Maximum mark','Created']} empty={!assessments.length?'No assessments created yet.':null}>{assessments.map(a=><tr key={a.id}><td>{a.course_title}</td><td>{a.title}</td><td>{dateLabel(a.due_date)}</td><td>{a.max_mark}</td><td>{dateLabel(a.created_at)}</td></tr>)}</Table></div>
      </section>}

      {tab==='certificates'&&<section><SectionHeading eyebrow="CREDENTIAL MANAGEMENT" title="Certificate register" note="Issue a certificate only after the learner's programme completion and assessment records have been checked. Revocation is logged."/>
        {isAdmin&&<div className="admin-panel"><h3>Issue certificate</h3><p className="admin-note">The learner must have a recorded completed enrolment for the selected programme. Certificate issuance creates a unique number and public verification code.</p><form className="admin-form-grid" onSubmit={submitCertificate}>
          <Field label="Learner *"><select required value={newCertificate.student_id} onChange={e=>setNewCertificate({...newCertificate,student_id:e.target.value})}><option value="">Select learner</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} · {s.student_number||s.email}</option>)}</select></Field>
          <Field label="Programme *"><select required value={newCertificate.course_id} onChange={e=>setNewCertificate({...newCertificate,course_id:e.target.value})}><option value="">Select programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
          <Field label="Result / achievement"><input value={newCertificate.result} onChange={e=>setNewCertificate({...newCertificate,result:e.target.value})}/></Field>
          <Field label="Expiry date"><input type="date" value={newCertificate.expiry_date} onChange={e=>setNewCertificate({...newCertificate,expiry_date:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Issue certificate <Award size={15}/></button></div>
        </form></div>}
        <Table headers={['Certificate number','Learner','Programme','Issue date','Expiry','Status','Action']} empty={!certificates.length?'No certificates have been issued.':null}>
          {certificates.map(c=><tr key={c.id}><td><strong>{c.certificate_number}</strong><small>Code: {c.verification_code}</small></td><td>{c.student_name}<small>{c.student_number||c.student_email}</small></td><td>{c.course_title}</td><td>{dateLabel(c.issue_date)}</td><td>{dateLabel(c.expiry_date)}</td><td><Status value={c.status}/></td><td>{c.status==='issued'&&isAdmin?<button className="admin-btn danger small" onClick={()=>revokeCertificate(c)}>Revoke</button>:'—'}</td></tr>)}
        </Table>
      </section>}

      {tab==='programmes'&&<section><SectionHeading eyebrow="PROGRAMME CATALOGUE" title="Programme management" note="Manage the training catalogue, publication state, delivery duration and accreditation disclosures."/>
        {isAdmin&&<div className="admin-panel"><h3>Add a programme</h3><form className="admin-form-grid" onSubmit={submitCourse}>
          <Field label="Programme code *"><input required value={newCourse.code} onChange={e=>setNewCourse({...newCourse,code:e.target.value.toUpperCase()})}/></Field>
          <Field label="Programme title *"><input required minLength="3" value={newCourse.title} onChange={e=>setNewCourse({...newCourse,title:e.target.value})}/></Field>
          <Field label="Division / category *"><input required value={newCourse.category} onChange={e=>setNewCourse({...newCourse,category:e.target.value})}/></Field>
          <Field label="Duration"><input value={newCourse.duration} onChange={e=>setNewCourse({...newCourse,duration:e.target.value})}/></Field>
          <Field label="Tuition fee (ZAR) *"><input type="number" min="0" step="0.01" required value={newCourse.indicative_fee} onChange={e=>setNewCourse({...newCourse,indicative_fee:e.target.value})}/></Field>
          <Field label="Description *" wide><textarea required minLength="20" rows="3" value={newCourse.description} onChange={e=>setNewCourse({...newCourse,description:e.target.value})}/></Field>
          <label className="admin-check wide"><input type="checkbox" checked={newCourse.is_published} onChange={e=>setNewCourse({...newCourse,is_published:e.target.checked})}/> Publish immediately</label>
          <div className="wide"><button className="admin-btn primary">Save programme <ArrowRight size={14}/></button></div>
        </form></div>}
        <Table headers={['Code','Programme','Division','Duration','Tuition fee','Accreditation disclosure','Visibility']} empty={!courses.length?'No programmes found.':null}>
          {courses.map(c=><tr key={c.id}><td>{c.code}</td><td><strong>{c.title}</strong><small>{c.description}</small></td><td>{c.category||'—'}</td><td>{c.duration||'—'}</td><td><input aria-label={'Tuition fee for '+c.title} type="number" min="0" step="0.01" defaultValue={c.indicative_fee??''} onChange={e=>{c.feeDraft=e.target.value;}} style={{width:'110px'}}/><button className="admin-btn secondary small" disabled={busy} onClick={()=>saveCourseFee(c)}>Save fee</button>{c.indicative_fee!=null&&<small>{money(c.indicative_fee)}</small>}</td><td>{c.accreditation_status||'Not yet confirmed'}<small>{c.accrediting_body||''}</small></td><td>{isAdmin?<button className="admin-btn secondary small" onClick={()=>updateCourse(c,!c.is_published)}>{c.is_published?'Unpublish':'Publish'}</button>:<Status value={c.is_published?'published':'draft'}/>}</td></tr>)}
        </Table>
      </section>}

      {tab==='modules'&&<section><SectionHeading eyebrow="LEARNING CONTENT" title="Module and resource management" note="Add learning modules to programmes and link approved learning materials."/>
        {!isAssessor&&<div className="admin-panel"><h3>Add learning module</h3><form className="admin-form-grid" onSubmit={submitModule}>
          <Field label="Programme *"><select required value={newModule.course_id} onChange={e=>setNewModule({...newModule,course_id:e.target.value})}><option value="">Select programme</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
          <Field label="Module title *"><input required minLength="3" value={newModule.title} onChange={e=>setNewModule({...newModule,title:e.target.value})}/></Field>
          <Field label="Sequence number"><input type="number" min="1" value={newModule.sequence_no} onChange={e=>setNewModule({...newModule,sequence_no:e.target.value})}/></Field>
          <Field label="Learning material URL"><input type="url" value={newModule.learning_material_url} onChange={e=>setNewModule({...newModule,learning_material_url:e.target.value})}/></Field>
          <Field label="Description" wide><textarea rows="3" value={newModule.description} onChange={e=>setNewModule({...newModule,description:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Add module <ArrowRight size={14}/></button></div>
        </form></div>}
        <Table headers={['Programme','Sequence','Module','Description','Resource']} empty={!modules.length?'No learning modules added yet.':null}>
          {modules.map(m=><tr key={m.id}><td>{m.course_title}</td><td>{m.sequence_no}</td><td><strong>{m.title}</strong></td><td>{m.description||'—'}</td><td>{m.learning_material_url?<a className="admin-link" href={m.learning_material_url} target="_blank" rel="noreferrer">Open resource <ArrowRight size={13}/></a>:'Not linked'}</td></tr>)}
        </Table>
      </section>}

      {tab==='progress'&&<section><SectionHeading eyebrow="LEARNING DELIVERY" title="Learner module progress" note="Track module completion against each learner and programme. Progress entries are created by the learner learning workflow."/>
        <Table headers={['Learner','Student number','Programme','Module','Status','Completed']} empty={!learningProgress.length?'No module progress has been recorded.':null}>
          {learningProgress.filter(p=>[p.student_name,p.student_number,p.course_title,p.module_title,p.status].some(v=>String(v||'').toLowerCase().includes(search.toLowerCase()))).map(p=><tr key={p.id}><td><strong>{p.student_name}</strong><small>{p.student_email}</small></td><td>{p.student_number||'—'}</td><td>{p.course_title}</td><td>{p.sequence_no}. {p.module_title}</td><td><Status value={p.status}/></td><td>{dateTime(p.completed_at)}</td></tr>)}
        </Table>
      </section>}

      {tab==='business-support'&&<section><SectionHeading eyebrow="RURAL ENTERPRISE DEVELOPMENT" title="Business-support CRM" note="Track the full intake, uploaded supporting documents, internal case notes and the current assistance stage."/>
        <Table headers={['Applicant / reference','Business profile','Support needs','Supporting files','Case status','Internal notes']} empty={!filteredBusiness.length?'No business-support applications received.':null}>
          {filteredBusiness.map(a=><tr key={a.id}><td><strong>{a.full_name}</strong><small>{a.email} · {a.phone}</small><small>{a.reference} · {dateTime(a.created_at)}</small></td><td>{a.business_name||'Name not supplied'}<small>{a.industry} · {String(a.business_stage||'').replaceAll('_',' ')}</small></td><td>{(a.support_needs||[]).join(' · ')||'—'}<details className="admin-record-details"><summary>View full intake</summary><div>{Object.entries(a.details||{}).filter(([k])=>!['support_needs','privacy_consent','approval_acknowledgement','website_url'].includes(k)).map(([k,v])=><p key={k}><strong>{k.replaceAll('_',' ')}:</strong> {Array.isArray(v)?v.join(' · '):String(v??'—')}</p>)}</div></details></td><td>{(a.documents||[]).length?(a.documents||[]).map(d=><button key={d.id} className="admin-link file-link" onClick={()=>downloadFile('/api/admin/business-support-applications/'+a.id+'/documents/'+d.id,d.original_filename)}><ArrowDownToLine size={13}/>{d.original_filename}</button>):<span className="muted">No files</span>}</td><td><select value={a.status} onChange={e=>changeBusiness(a,e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="consultation_booked">Consultation booked</option><option value="in_development">In development</option><option value="awaiting_external_decision">Awaiting decision</option><option value="approved">Approved</option><option value="established">Established</option><option value="closed">Closed</option></select></td><td><textarea rows="3" value={notes[a.id]??a.reviewer_notes??''} onChange={e=>setNotes(n=>({...n,[a.id]:e.target.value}))} placeholder="Internal case notes"/><button className="admin-btn secondary small" onClick={()=>saveBusinessNotes(a)}>Save notes</button></td></tr>)}
        </Table>
      </section>}

      {tab==='finance'&&<section><SectionHeading eyebrow="FINANCE & CONTROL" title="Invoices and payment allocation" note="Create charges, record cleared funds and keep invoice balances linked to the correct learner account."/>
        <div className="admin-panel"><h3>Issue a learner invoice</h3><form className="admin-form-grid" onSubmit={submitInvoice}>
          <Field label="Learner *"><select required value={newInvoice.student_id} onChange={e=>setNewInvoice({...newInvoice,student_id:e.target.value})}><option value="">Select learner</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} · {s.student_number||s.email}</option>)}</select></Field>
          <Field label="Amount (R) *"><input required type="number" min="0.01" step="0.01" value={newInvoice.amount} onChange={e=>setNewInvoice({...newInvoice,amount:e.target.value})}/></Field>
          <Field label="Description *" wide><input required minLength="3" value={newInvoice.description} onChange={e=>setNewInvoice({...newInvoice,description:e.target.value})} placeholder="Registration fee, tuition fee, materials…"/></Field>
          <Field label="Due date"><input type="date" value={newInvoice.due_date} onChange={e=>setNewInvoice({...newInvoice,due_date:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Issue invoice <ArrowRight size={14}/></button></div>
        </form></div>
        <Table headers={['Account','Invoice','Description','Total','Paid','Outstanding','Status','Action']} empty={!filteredInvoices.length?'No invoices exist.':null}>
          {filteredInvoices.map(i=>{const outstanding=Math.max(0,Number(i.amount)-Number(i.paid_amount||0));return <tr key={i.id}><td><strong>{i.applicant_name||i.student_name||'Unlinked applicant'}</strong><small>{i.email||''} · {i.application_reference||''}</small></td><td>{i.invoice_number}</td><td>{i.description}</td><td>{money(i.amount)}</td><td>{money(i.paid_amount)}</td><td>{money(outstanding)}</td><td><Status value={i.status}/></td><td>{outstanding>0&&i.status!=='cancelled'&&<button className="admin-btn secondary small" onClick={()=>setPayment({invoice_id:i.id,invoice_number:i.invoice_number,amount:outstanding.toFixed(2),method:'EFT',provider_reference:''})}>Record payment</button>}</td></tr>;})}
        </Table>
        {payment&&<div className="admin-panel admin-payment-panel"><button className="admin-close" onClick={()=>setPayment(null)}><X size={17}/></button><h3>Record payment · {payment.invoice_number}</h3><form className="admin-form-grid" onSubmit={recordPayment}><Field label="Amount received (R) *"><input required type="number" min="0.01" step="0.01" value={payment.amount} onChange={e=>setPayment({...payment,amount:e.target.value})}/></Field><Field label="Method"><select value={payment.method} onChange={e=>setPayment({...payment,method:e.target.value})}><option>EFT</option><option>Cash</option><option>Card</option><option>Other</option></select></Field><Field label="Bank / receipt reference" wide><input value={payment.provider_reference} onChange={e=>setPayment({...payment,provider_reference:e.target.value})}/></Field><div className="wide"><button className="admin-btn primary">Confirm payment received</button></div></form><p className="admin-note">Verify cleared funds or the official receipt before recording a payment.</p></div>}
      </section>}

      {tab==='bursaries'&&<section><SectionHeading eyebrow="FUNDING DIRECTORY" title="Bursaries and scholarships" note="Create funding opportunities as drafts, verify the official funder and application route, then publish."/>
        {isAdmin&&<div className="admin-panel"><h3>Add funding opportunity</h3><form className="admin-form-grid" onSubmit={submitBursary}>
          <Field label="Opportunity title *"><input required value={bursaryForm.title} onChange={e=>setBursaryForm({...bursaryForm,title:e.target.value})}/></Field>
          <Field label="Funding provider *"><input required value={bursaryForm.provider_name} onChange={e=>setBursaryForm({...bursaryForm,provider_name:e.target.value})}/></Field>
          <Field label="Official application URL *"><input required type="url" value={bursaryForm.external_url} onChange={e=>setBursaryForm({...bursaryForm,external_url:e.target.value})}/></Field>
          <Field label="Closing date *"><input required type="date" value={bursaryForm.closes_at} onChange={e=>setBursaryForm({...bursaryForm,closes_at:e.target.value})}/></Field>
          <Field label="Funding value / coverage"><input value={bursaryForm.funding_value} onChange={e=>setBursaryForm({...bursaryForm,funding_value:e.target.value})}/></Field>
          <Field label="Description *" wide><textarea required minLength="20" rows="3" value={bursaryForm.description} onChange={e=>setBursaryForm({...bursaryForm,description:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Save funding draft</button></div>
        </form></div>}
        <Table headers={['Opportunity','Provider','Closing date','Status','Action']} empty={!bursaries.length?'No funding opportunities recorded.':null}>{bursaries.map(b=><tr key={b.id}><td><strong>{b.title}</strong><small>{b.funding_value||''}</small></td><td>{b.provider_name||'—'}</td><td>{dateLabel(b.closes_at)}</td><td><Status value={b.status}/></td><td>{isAdmin&&b.status==='draft'?<button className="admin-btn secondary small" onClick={()=>action(()=>adminApi('/api/admin/bursaries/'+b.id,{method:'PATCH',body:JSON.stringify({status:'open'})},token),'Funding opportunity published.')}>Publish</button>:isAdmin&&b.status==='open'?<button className="admin-btn danger small" onClick={()=>action(()=>adminApi('/api/admin/bursaries/'+b.id,{method:'PATCH',body:JSON.stringify({status:'closed'})},token),'Funding opportunity closed.')}>Close</button>:'—'}</td></tr>)}</Table>
        <div className="admin-panel"><h3>Learner funding applications</h3><Table headers={['Applicant','Opportunity','Reference','Status','Review']} empty={!bursaryApps.length?'No learner bursary applications received.':null}>
          {bursaryApps.map(a=><tr key={a.id}><td>{a.student_name}<small>{a.email}</small></td><td>{a.bursary_title}</td><td>{a.reference}</td><td><Status value={a.status}/></td><td>{isAdmin?<select value={a.status} onChange={e=>action(()=>adminApi('/api/admin/bursary-applications/'+a.id,{method:'PATCH',body:JSON.stringify({status:e.target.value,reviewer_notes:a.reviewer_notes||''})},token),'Funding application status updated.')}><option value="submitted">Submitted</option><option value="screening">Screening</option><option value="shortlisted">Shortlisted</option><option value="approved">Approved</option><option value="waitlisted">Waitlisted</option><option value="declined">Declined</option></select>:'—'}</td></tr>)}
        </Table></div>
      </section>}

      {tab==='career-support'&&<section>
        <SectionHeading eyebrow="MAKWANDE CAREERS · TEMPORARY SERVICE DESK" title="Job application assistance" note="Manage client enquiries received through the Litholi website while the standalone Makwande Careers website is being restored." actions={<button className="admin-btn secondary" onClick={load}><RefreshCw size={14}/> Refresh cases</button>}/>
        <div className="admin-grid four">
          <Metric label="Total enquiries" value={careerRequests.length} caption="All submitted requests"/>
          <Metric label="New enquiries" value={careerRequests.filter(x=>x.status==='new').length} caption="Awaiting first contact"/>
          <Metric label="Active support" value={careerRequests.filter(x=>['cv_review','active_support','awaiting_documents'].includes(x.status)).length} caption="In progress"/>
          <Metric label="Placed / completed" value={careerRequests.filter(x=>x.status==='placed').length} caption="Recorded outcomes"/>
        </div>
        <div className="admin-panel">
          <div className="admin-report-head"><div><h3>Client support pipeline</h3><p>Review the client's goals and requested services, download an optional CV, then update the case status and internal notes.</p></div><span>{filteredCareer.length} requests</span></div>
          <Table headers={['Request / received','Client contact','Background','Career goals','Services requested','CV','Status / case notes']} empty={!filteredCareer.length?'No Makwande Careers requests have been submitted yet.' : null}>
            {filteredCareer.map(a=><tr key={a.id}>
              <td><strong>{a.reference}</strong><small>{dateTime(a.created_at)}</small><small>{a.location}</small></td>
              <td><strong>{a.full_name}</strong><small>{a.email}</small><small>{a.phone}</small></td>
              <td>{a.qualification||'Not supplied'}<small>{a.field_of_study||''}</small><small>{a.experience_level}</small></td>
              <td><strong>{a.target_roles}</strong><small>Sector: {a.preferred_sectors||'Any / not specified'}</small><small>Location: {a.preferred_locations||'Not specified'}</small></td>
              <td>{(Array.isArray(a.services)?a.services:[]).map((service,index)=><span className="admin-status" key={index}>{service}</span>)}{a.additional_notes&&<details className="admin-record-details"><summary>Client notes</summary><div><p>{a.additional_notes}</p></div></details>}</td>
              <td>{a.cv_document_id?<button className="admin-link" onClick={()=>downloadFile('/api/admin/career-support/'+a.id+'/cv',a.cv_filename||'CV')}>Download CV <ArrowDownToLine size={13}/></button>:'Not attached'}</td>
              <td>
                <select value={a.status} onChange={e=>updateCareerRequest(a,e.target.value)}>
                  <option value="new">New</option><option value="contacted">Contacted</option><option value="consultation_scheduled">Consultation scheduled</option><option value="awaiting_documents">Awaiting documents</option><option value="cv_review">CV review</option><option value="active_support">Active support</option><option value="paused">Paused</option><option value="placed">Placed</option><option value="closed">Closed</option>
                </select>
                <details className="admin-record-details"><summary>Internal case notes</summary><div><textarea value={notes[a.id]??a.reviewer_notes??''} rows="4" onChange={e=>setNotes({...notes,[a.id]:e.target.value})} placeholder="Record follow-up, application progress or next action."/><button className="admin-btn secondary small" onClick={()=>saveCareerNotes(a)}>Save notes</button></div></details>
              </td>
            </tr>)}
          </Table>
        </div>
        <p className="admin-report-note">Client CVs contain personal information. Download only when needed for authorised career-support work and follow Makwande Careers' retention and access procedures. No employment outcome is guaranteed.</p>
      </section>}

      {tab==='careers'&&<section><SectionHeading eyebrow="CAREER SERVICES" title="Vacancies and applications" note="Review employer-submitted and centre-managed vacancies, then track candidates through the recruitment pipeline."/>
        <Table headers={['Vacancy','Employer','Location','Closing date','Status','Publication']} empty={!filteredJobs.length?'No job opportunities recorded.':null}>{filteredJobs.map(j=><tr key={j.id}><td><strong>{j.title}</strong><small>{j.organisation}</small></td><td>{j.employer_email||'Centre-managed'}</td><td>{j.location||'—'}</td><td>{dateLabel(j.closing_date)}</td><td><Status value={j.status}/></td><td><select value={j.status} onChange={e=>updateJob(j,e.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="closed">Closed</option></select></td></tr>)}</Table>
        <div className="admin-panel"><h3>Candidate pipeline</h3><Table headers={['Candidate','Vacancy','Organisation','Date','Status']} empty={!jobApps.length?'No candidate applications received.':null}>{jobApps.map(a=><tr key={a.id}><td><strong>{a.student_name}</strong><small>{a.student_email}</small></td><td>{a.job_title}</td><td>{a.organisation}</td><td>{dateLabel(a.created_at)}</td><td><select value={a.status} onChange={e=>updateJobApp(a,e.target.value)}><option value="submitted">Submitted</option><option value="reviewing">Reviewing</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="offered">Offered</option><option value="declined">Declined</option></select></td></tr>)}</Table></div>
      </section>}

      {tab==='employers'&&<section><SectionHeading eyebrow="PARTNER & EMPLOYER RECORDS" title="Employer directory" note="Review registered employer accounts and their associated vacancies."/>
        <Table headers={['Organisation','Contact person','Account holder','Industry','Vacancies','Access']} empty={!employers.length?'No employer accounts are registered.':null}>{employers.map(e=><tr key={e.id}><td><strong>{e.organisation||'Organisation not supplied'}</strong><small>{e.website||''}</small></td><td>{e.contact_person||'—'}</td><td>{e.full_name}<small>{e.email} · {e.phone||''}</small></td><td>{e.industry||'—'}</td><td>{e.job_count||0}</td><td><Status value={e.is_active?'active':'inactive'}/></td></tr>)}</Table>
      </section>}

      {tab==='communications'&&<section><SectionHeading eyebrow="INSTITUTIONAL COMMUNICATIONS" title="Announcements" note="Prepare an announcement for a defined audience. New announcements remain unpublished until authorised."/>
        {isAdmin&&<div className="admin-panel"><h3>Compose announcement</h3><form className="admin-form-grid" onSubmit={submitAnnouncement}>
          <Field label="Announcement title *"><input required minLength="3" value={announcement.title} onChange={e=>setAnnouncement({...announcement,title:e.target.value})}/></Field>
          <Field label="Audience"><select value={announcement.audience} onChange={e=>setAnnouncement({...announcement,audience:e.target.value})}><option value="all">All portal users</option><option value="student">Students</option><option value="facilitator">Facilitators</option><option value="assessor">Assessors</option><option value="employer">Employers</option><option value="finance">Finance team</option></select></Field>
          <Field label="Message *" wide><textarea required minLength="5" rows="4" value={announcement.body} onChange={e=>setAnnouncement({...announcement,body:e.target.value})}/></Field>
          <div className="wide"><button className="admin-btn primary">Save as draft</button></div>
        </form></div>}
        <Table headers={['Announcement','Audience','Created by','Date','Publication']} empty={!announcements.length?'No announcements created.':null}>{announcements.map(a=><tr key={a.id}><td><strong>{a.title}</strong><small>{a.body}</small></td><td>{a.audience}</td><td>{a.created_by_name||'—'}</td><td>{dateTime(a.created_at)}</td><td>{isAdmin?<button className="admin-btn secondary small" onClick={()=>publishAnnouncement(a)}>{a.published?'Unpublish':'Publish'}</button>:<Status value={a.published?'published':'draft'}/>}</td></tr>)}</Table>
      </section>}

      {tab==='people'&&<section><SectionHeading eyebrow="PEOPLE & ACCESS CONTROL" title="Staff and account administration" note="Assign roles only after confirming the person's identity and responsibilities. Deactivate access when staff leave."/>
        <div className="admin-panel"><h3>Add an administrator</h3><p>Create a separate administrator login. The new administrator will use the email and password entered below to sign in.</p>
          <form className="admin-form-grid" onSubmit={e=>{e.preventDefault();action(async()=>{await adminApi('/api/admin/users',{method:'POST',body:JSON.stringify({...newAdmin,role:'administrator'})},token);setNewAdmin({full_name:'',email:'',phone:'',password:''});},'Administrator account created.');}}>
            <Field label="Full name *"><input required minLength="2" maxLength="120" value={newAdmin.full_name} onChange={e=>setNewAdmin({...newAdmin,full_name:e.target.value})}/></Field>
            <Field label="Email address *"><input required type="email" value={newAdmin.email} onChange={e=>setNewAdmin({...newAdmin,email:e.target.value})}/></Field>
            <Field label="Phone"><input value={newAdmin.phone} onChange={e=>setNewAdmin({...newAdmin,phone:e.target.value})}/></Field>
            <Field label="Temporary / initial password *"><input required type="password" minLength="12" maxLength="128" autoComplete="new-password" value={newAdmin.password} onChange={e=>setNewAdmin({...newAdmin,password:e.target.value})}/></Field>
            <div className="wide"><button className="admin-btn primary" disabled={busy}>Create administrator account</button></div>
          </form>
        </div>
        <Table headers={['Name','Email','Phone','Current role','Role assignment','Account status','Action']} empty={!users.length?'No accounts have been created.':null}>
          {users.map(u=><tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td>{u.phone||'—'}</td><td><Status value={u.role}/></td><td><select value={u.role} onChange={e=>updateUser(u,{role:e.target.value})}><option value="student">Student</option><option value="facilitator">Facilitator</option><option value="assessor">Assessor</option><option value="finance">Finance</option><option value="employer">Employer</option><option value="administrator">Administrator</option></select></td><td><Status value={u.is_active?'active':'inactive'}/></td><td><button className="admin-btn secondary small" onClick={()=>updateUser(u,{is_active:!u.is_active})}>{u.is_active?'Deactivate':'Reactivate'}</button></td></tr>)}
        </Table>
      </section>}

      {tab==='audit'&&<section><SectionHeading eyebrow="SECURITY & ACCOUNTABILITY" title="Audit trail" note="A chronological record of sensitive staff actions, downloads, status changes and administrative events."/>
        <Table headers={['Date / time','Actor','Action','Entity','Record','Metadata']} empty={!auditLogs.length?'No audit events recorded yet.':null}>{auditLogs.map(l=><tr key={l.id}><td>{dateTime(l.created_at)}</td><td>{l.actor_name||'System'}<small>{l.actor_email||''}</small></td><td>{l.action}</td><td>{l.entity_type||'—'}</td><td>{l.entity_id||'—'}</td><td><code>{JSON.stringify(l.metadata||{})}</code></td></tr>)}</Table>
      </section>}

      {tab==='reports'&&<section>
        <SectionHeading eyebrow="INSTITUTIONAL REPORTING" title="Reports and data exports" note="Export current records from the central system. Exports follow the permissions of your signed-in account." actions={<button className="admin-btn primary" onClick={()=>downloadCsv('litholi-all-records.csv',reportItems.flatMap(report=>report.rows.map(row=>({record_type:report.title,...row}))))}><ArrowDownToLine size={15}/> Export all available records</button>}/>
        <div className="admin-grid four">
          <Metric label="Available datasets" value={reportItems.length} caption="Role-authorised report groups"/>
          <Metric label="Total records" value={reportItems.reduce((total,report)=>total+report.rows.length,0)} caption="Records currently loaded"/>
          <Metric label="Learner accounts" value={students.length} caption="Learner registry records"/>
          <Metric label="Finance records" value={invoices.length} caption="Invoice records available"/>
        </div>
        <div className="admin-grid two">
          {reportItems.map((report,index)=><article className="admin-panel" key={report.title}>
            <div className="admin-report-head"><div><h3>{report.title}</h3><p>{report.description}</p></div><span>{report.rows.length.toLocaleString('en-ZA')} records</span></div>
            <button className="admin-btn secondary small" onClick={()=>downloadCsv('litholi-'+report.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.csv',report.rows)}><ArrowDownToLine size={14}/> Export CSV</button>
          </article>)}
        </div>
        <p className="admin-report-note">Exports are generated from records returned to this authorised session. Supporting document binaries are not included in CSV files; use the relevant learner or case record to access a permitted document.</p>
      </section>}

      {busy&&<div className="admin-saving"><span/> Saving changes…</div>}
    </main>
  </div>;
}
