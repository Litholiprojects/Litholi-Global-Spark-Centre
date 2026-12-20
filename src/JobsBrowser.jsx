import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, MapPin, RefreshCw, Search } from 'lucide-react';
import './jobs-browser.css';

const SECTORS = ['All sectors','Engineering and Manufacturing','Construction and Trades','Mining','Chemical and Process','Agriculture','Healthcare','Information Technology','Finance and Administration','Education and Training','Logistics and Transport','Hospitality and Tourism','Security and Safety','General'];

const JOBS_API_RAW = import.meta.env.VITE_API_URL || 'https://litholi-platform-api-o8br.onrender.com';
const JOBS_API = JOBS_API_RAW.endsWith('/') ? JOBS_API_RAW.slice(0, -1) : JOBS_API_RAW;

const money = value => value == null ? '' : new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:0}).format(Number(value));

export default function JobsBrowser() {
  const [query,setQuery] = useState('');
  const [country,setCountry] = useState('za');
  const [countries,setCountries] = useState([]);
  const [sector,setSector] = useState('All sectors');
  const [workplace,setWorkplace] = useState('all');
  const [jobs,setJobs] = useState([]);
  const [sources,setSources] = useState([]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [searched,setSearched] = useState(false);
  const [total,setTotal] = useState(0);

  const searchJobs = async (event) => {
    event?.preventDefault();
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({country,page:'1',limit:'500',fast:'true'});
      if(query.trim()) params.set('search',query.trim());
      // Keep the upstream Makwande feed intact; industry labels here are display filters only.
      if(workplace!=='all') params.set('workplace',workplace);
      const controller = new AbortController();
      const timeout = setTimeout(()=>controller.abort(),30000);
      let response;
      try { response = await fetch(JOBS_API+'/api/careers/jobs?'+params.toString(),{headers:{Accept:'application/json'},signal:controller.signal}); }
      finally { clearTimeout(timeout); }
      const data = await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.error || 'Jobs are temporarily unavailable.');
      setJobs(Array.isArray(data.jobs)?data.jobs:[]);
      setTotal(Number(data.count ?? (Array.isArray(data.jobs)?data.jobs.length:0)));
      setSources(Array.isArray(data.configured_sources)?data.configured_sources:[]);
      setSearched(true);
    } catch (e) {
      setError(e.message || 'Unable to load vacancies right now.');
      setJobs([]); setTotal(0);
      if (e.name === 'AbortError') setError('The live Makwande Careers feed took too long to respond. Please refresh and try again.');
    } finally { setLoading(false); }
  };

  useEffect(()=>{
    let active=true;
    fetch(JOBS_API+'/api/careers/markets',{headers:{Accept:'application/json'}})
      .then(response=>{if(!response.ok) throw new Error('Country directory unavailable'); return response.json();})
      .then(data=>{if(active) setCountries(Array.isArray(data.countries)?data.countries:[]);})
      .catch(()=>{if(active) setError('Unable to load the supported country directory from Makwande Careers.');})
      .finally(()=>{if(active) searchJobs();});
    return ()=>{active=false;};
  },[]);

  return <section className="jobs-browser-section" id="careers-jobs">
    <div className="container">
      <div className="jobs-browser-heading">
        <div><span className="eyebrow dark">LITHOLI × MAKWANDE CAREERS</span><h2>Find your next <em>opportunity.</em></h2>
        <p>Search Live vacancies supplied by Makwande Careers. Listings retain their original employer details and application destinations.</p></div>
        <div className="jobs-browser-mark"><BriefcaseBusiness size={28}/><span>LIVE JOBS<br/>MAKWANDE CAREERS</span></div>
      </div>
      <form className="jobs-search-panel" onSubmit={searchJobs}>
        <label className="jobs-keyword"><span>Job title or keyword</span><div><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Chemical technician, learnership, graduate"/></div></label>
        <label><span>Country / market</span><select value={country} onChange={e=>setCountry(e.target.value)}>{countries.map(item=><option key={item.code} value={item.code}>{item.name}</option>)}</select></label>
        <label><span>Industry</span><select value={sector} onChange={e=>setSector(e.target.value)}>{SECTORS.map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span>Work arrangement</span><select value={workplace} onChange={e=>setWorkplace(e.target.value)}><option value="all">All arrangements</option><option value="onsite">On-site</option><option value="hybrid">Hybrid</option><option value="remote">Remote</option></select></label>
        <button className="jobs-search-button" type="submit" disabled={loading}>{loading?<RefreshCw size={17} className="jobs-spin"/>:<Search size={17}/>} {loading?'Searching…':'Search jobs'}</button>
      </form>
      <div className="jobs-results-head"><div><strong>{searched?total:'—'} opportunities</strong><span>Live Makwande Careers feed · Original vacancy links</span></div><button type="button" onClick={()=>searchJobs()} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
      {error&&<div className="jobs-error" role="status">{error}{error.toLowerCase().includes('not configured')&&<span> The Makwande API address still needs to be configured on the Litholi API service.</span>}</div>}
      {!error&&searched&&jobs.length===0&&<div className="jobs-empty">No matching vacancies were returned for this country or market. Try another keyword or market.</div>}
      <div className="jobs-results-grid">{jobs.map((job,index)=>{
        const link=job.external_url||job.url||job.source_url||job.application_url;
        return <article className="jobs-result-card" key={job.id||job.job_id||link||index}>
          <div className="jobs-card-top"><span>{job.source||job.source_name||'Makwande Careers feed'}</span><span>{job.workplace_type||job.employment_type||'Opportunity'}</span></div>
          <h3>{job.title||'Vacancy'}</h3><strong className="jobs-company">{job.company_name||job.company||job.employer_name||'Employer not specified'}</strong>
          <div className="jobs-location"><MapPin size={14}/>{job.location||'South Africa'}</div>
          {job.salary_display?<div className="jobs-salary">{job.salary_display}</div>:job.salary_min!=null||job.salary_max!=null?<div className="jobs-salary">{money(job.salary_min)}{job.salary_min!=null&&job.salary_max!=null?' – ':''}{money(job.salary_max)} {job.salary_currency||''} {job.salary_period||''}</div>:null}
          <p>{String(job.description||job.summary||'View the employer listing for the full vacancy description.').replace(/<[^>]*>/g,' ').slice(0,260)}</p>
          <div className="jobs-card-bottom"><small>{(job.published_at||job.created_at)?new Date(job.published_at||job.created_at).toLocaleDateString('en-ZA'):'Check employer listing for dates'}</small>{link?<a href={link} target="_blank" rel="noopener noreferrer">View vacancy <ArrowUpRight size={15}/></a>:<span>Application link unavailable</span>}</div>
        </article>;
      })}</div>
      {sources.length>0&&<p className="jobs-source-note">Connected sources: {sources.join(' · ')}. Vacancies remain subject to the original employer's availability and closing date.</p>}
      <div className="jobs-browser-footer"><span>Powered by Makwande Careers job discovery</span><a href="https://www.makwandecareer.co.za" target="_blank" rel="noopener noreferrer">Visit Makwande Careers <ArrowUpRight size={14}/></a></div>
    </div>
  </section>;
}
