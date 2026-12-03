import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Package, FileSignature, ClockAlert, CheckCircle2, ArrowUpRight, Search } from 'lucide-react'
import { RequestDetailsPage } from '@/pages/requests/RequestDetailsPage'
import { Sheet } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { ActivityIcon, RequestCard, isOverdue, type Tone } from '@/components/shared/norte'
import { supportHubService } from '@/services/support-hub.service'
import { IS_MOCK_MODE } from '@/services/api-client'
import type { ModuleId } from '@/components/layout/app-shell'

export function InicioPage({onNavigate}:{onNavigate?:(m:ModuleId)=>void}){
 const [view,setView]=useState<'rings'|'bars'>('rings')
 const [active,setActive]=useState(-1)
 const [detail,setDetail]=useState<string|null>(null)
 const [search,setSearch]=useState('')
 const reduced=useReducedMotion()
 const requests=useQuery({queryKey:['requests'],queryFn:supportHubService.getRequests,refetchInterval:30000})
 const signatures=useQuery({queryKey:['signatures'],queryFn:supportHubService.getSignatures,refetchInterval:30000})
 const overview=useQuery({queryKey:['dashboard-overview'],queryFn:supportHubService.getDashboardOverview,refetchInterval:30000})
 if(requests.isLoading||signatures.isLoading||overview.isLoading)return <Skeleton className="h-96 w-full rounded-2xl"/>
 if(requests.isError||signatures.isError||overview.isError)return <ErrorState onRetry={()=>{void requests.refetch();void signatures.refetch();void overview.refetch()}}/>
 if(detail)return <RequestDetailsPage requestId={detail} onBack={()=>setDetail(null)}/>
 const all=requests.data??[], sigs=signatures.data??[]
 const done=all.filter(x=>x.status==='completado'), opened=all.filter(x=>x.status!=='completado')
 const late=opened.filter(isOverdue)
 const pending=sigs.filter(x=>x.status!=='firmado'&&x.status!=='completado')
 const metrics=[
 {t:'Solicitudes abiertas',n:opened.length,icon:Package,tone:'blue' as Tone,rows:opened,signs:[] as typeof sigs},
 {t:'Por firmar',n:pending.length,icon:FileSignature,tone:'amber' as Tone,rows:[] as typeof all,signs:pending},
 {t:'Fuera de plazo',n:late.length,icon:ClockAlert,tone:'red' as Tone,rows:late,signs:[] as typeof sigs},
 {t:'Completadas',n:done.length,icon:CheckCircle2,tone:'green' as Tone,rows:done,signs:[] as typeof sigs}]
 const ringMetrics=[{m:metrics[3],r:89},{m:metrics[0],r:66},{m:metrics[2],r:43}]
 const current=metrics[active]
 const match=(s:string)=>s.toLowerCase().includes(search.toLowerCase())
 return <div className="mx-auto max-w-[1600px] space-y-5">
 <header className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight">Resumen general</h1><p className="text-sm text-[var(--text-secondary)]">Tu operación de soporte, de un vistazo.</p></div><span className="text-xs text-[var(--text-secondary)]">{IS_MOCK_MODE?'Datos de demostración · muestra de registros':'Registros disponibles'}</span></header>
 <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-5">{metrics.map((m,i)=><button key={m.t} type="button" className={'norte-card tone-'+m.tone+' p-4 lg:p-5 min-h-[145px] text-left flex flex-col gap-3'} onClick={()=>{setActive(i);setSearch('')}}><span className="flex items-center justify-between"><ActivityIcon icon={m.icon} kind={m.tone} snapshot={JSON.stringify([...m.rows,...m.signs].map(x=>[x.id,x.status,x.updatedAt]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))))}/><ArrowUpRight size={17}/></span><span className="text-4xl font-semibold tracking-tight tabular-nums">{m.n}</span><span className="text-sm font-medium">{m.t}</span></button>)}</div>
 <section className="norte-panel p-5 lg:p-7 space-y-5"><div className="flex flex-wrap justify-between gap-3 items-center"><div><h2 className="font-semibold text-lg">Balance de solicitudes</h2><p className="text-xs text-[var(--text-secondary)]">{view==='rings'?'Estado de los registros disponibles':'Recibidas y completadas por día'}</p></div><div className="flex rounded-xl p-1 bg-[var(--surface-secondary)]">{(['rings','bars'] as const).map(v=><button key={v} onClick={()=>setView(v)} aria-pressed={view===v} className={'px-4 py-2 rounded-lg text-xs font-medium '+(view===v?'bg-[var(--surface-primary)] shadow-sm':'')}>{v==='rings'?'Anillos':'Barras'}</button>)}</div></div>
 {view==='rings'?<div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16"><svg viewBox="0 0 220 220" className="w-[230px] max-w-full" role="img" aria-label={all.length+' solicitudes en total'}>{ringMetrics.map(({m,r})=><g key={m.t} className={'tone-'+m.tone}><circle cx="110" cy="110" r={r} fill="none" stroke="var(--tone-mid)" strokeWidth="14"/><motion.circle cx="110" cy="110" r={r} fill="none" stroke="var(--tone-accent)" strokeWidth="14" strokeLinecap="round" transform="rotate(-90 110 110)" initial={{pathLength:reduced?m.n/(all.length||1):0}} animate={{pathLength:m.n/(all.length||1)}} transition={{duration:reduced?0:.65}}/></g>)}<text x="110" y="110" textAnchor="middle" fontSize="27" fontWeight="600" fill="var(--text-primary)">{all.length}</text><text x="110" y="125" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">Solicitudes</text></svg><div className="w-full sm:w-64 space-y-3">{ringMetrics.map(({m})=><button key={m.t} className={'tone-'+m.tone+' flex w-full gap-3 items-center text-left p-2 rounded-xl hover:bg-[var(--tone-bg)]'} onClick={()=>{setActive(metrics.indexOf(m));setSearch('')}}><span className="w-3 h-3 rounded-full bg-[var(--tone-accent)]"/><span className="flex-1 text-sm">{m.t}</span><span className="text-2xl font-semibold text-[var(--tone-text)]">{m.n}</span><ArrowUpRight size={14}/></button>)}<p className="text-xs text-[var(--text-secondary)]">Los retrasos forman parte de las abiertas.</p></div></div>:<div><div className="flex justify-center gap-6 text-xs mb-3"><span className="text-[var(--tone-blue-text)]">● Recibidas</span><span className="text-[var(--tone-green-text)]">● Completadas</span></div><div className="h-60"><ResponsiveContainer width="100%" height="100%"><BarChart data={overview.data?.activitySeries??[]}><CartesianGrid vertical={false} stroke="var(--border-default)" strokeDasharray="3 4"/><XAxis dataKey="date" tick={{fontSize:11}} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{fontSize:11}}/><Tooltip/><Bar dataKey="solicitudes" name="Recibidas" fill="var(--tone-blue-accent)" radius={[5,5,0,0]} isAnimationActive={!reduced}/><Bar dataKey="completadas" name="Completadas" fill="var(--tone-green-accent)" radius={[5,5,0,0]} isAnimationActive={!reduced}/></BarChart></ResponsiveContainer></div></div>}</section>
 <Sheet open={active>=0} onOpenChange={o=>{if(!o)setActive(-1)}} title={current?.t??''} description={current?current.n+' registros disponibles':''}><div className="space-y-3"><label className="flex gap-2 items-center bg-[var(--surface-secondary)] rounded-xl px-3 py-2"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar registros" className="w-full bg-transparent outline-none text-sm"/></label>{current?.rows.filter(r=>match(r.title+' '+r.ticketNumber+' '+r.assignee)).map(r=><RequestCard key={r.id} request={r} onClick={()=>{setActive(-1);setDetail(r.id)}}/>)}{current?.signs.filter(s=>match(s.title+' '+s.signerName)).map(s=><div key={s.id} className={'norte-card p-4 tone-'+(s.status==='vencido'?'red':'amber')}><p className="font-semibold">{s.signerName}</p><p className="text-sm">{s.title}</p><p className="text-xs">{s.code}</p></div>)}{current?.n===0&&<p className="text-sm">No hay registros en esta categoría.</p>}<button onClick={()=>onNavigate?.(active===1?'firmas':'solicitudes')} className="rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 text-sm">Abrir módulo</button></div></Sheet>
 </div>
}
