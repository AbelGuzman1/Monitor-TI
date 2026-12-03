import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'framer-motion'
import { Package, FileSignature, ClockAlert, CheckCircle2, ArrowUpRight, ArrowRight, ChevronRight, Search, CalendarDays, AlertTriangle, UserRound, Clock, RefreshCw, type LucideIcon } from 'lucide-react'
import { RequestDetailsPage } from '@/pages/requests/RequestDetailsPage'
import { Sheet } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { ActivityIcon, RequestCard, articleIcon, isOverdue, isMissingApprover, toneFor, statusLabel, type Tone } from '@/components/shared/norte'
import { supportHubService } from '@/services/support-hub.service'
import { IS_MOCK_MODE } from '@/services/api-client'
import type { ModuleId } from '@/components/layout/app-shell'
import './inicio-norte.css'

const zone='America/Santo_Domingo'
const dayKey=(date:string|Date)=>{const d=new Date(date);if(!Number.isFinite(d.getTime()))return '';const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);return ['year','month','day'].map(t=>parts.find(p=>p.type===t)?.value).join('-')}
const dayLabel=(day:string,short:boolean)=>new Intl.DateTimeFormat('es-DO',{timeZone:'UTC',...(short?{weekday:'short'}:{day:'numeric',month:'short'})}).format(new Date(day+'T12:00:00Z')).replace('.','')
function Sparkline({values}:{values:number[]}){const max=Math.max(1,...values);const points=values.map((v,i)=>[3+i*94/Math.max(1,values.length-1),31-v/max*25]);const path=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');return <svg className="summary-spark" viewBox="0 0 100 38" aria-hidden="true"><path d={path+' L97 37 L3 37 Z'} fill="var(--tone-accent)" opacity=".08"/><path d={path} fill="none" stroke="var(--tone-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
function WorkBars({data,reduced}:{data:{day:string,date:string,solicitudes:number,completadas:number}[],reduced:boolean}){
 const left=27,right=590,top=12,bottom=136,w=right-left,h=bottom-top,maximum=Math.max(1,...data.flatMap(d=>[d.solicitudes,d.completadas])),step=Math.max(1,Math.ceil(maximum/4)),max=Math.ceil(maximum/step)*step,slot=w/Math.max(1,data.length),barWidth=Math.min(24,slot*.35),gap=Math.min(4,slot*.08),skip=Math.ceil(data.length/8)
 return <svg viewBox="0 0 600 163" className="summary-work-svg" role="img" aria-label="Comparación diaria de solicitudes recibidas y completadas">
 {Array.from({length:max/step+1},(_,i)=>{const v=i*step,y=bottom-v/max*h;return <g key={v}><line x1={left} x2={right} y1={y} y2={y} stroke="var(--border-default)" strokeDasharray={v?'4 4':undefined}/><text x={left-8} y={y+4} textAnchor="end" fill="var(--text-secondary)" fontSize="11">{v}</text></g>})}
 {data.map((d,i)=>{const x=left+(i+.5)*slot;return <g key={d.day}>{([{value:d.solicitudes,color:'var(--tone-blue-accent)',name:'Recibidas',x:x-barWidth-gap/2},{value:d.completadas,color:'var(--tone-green-accent)',name:'Completadas',x:x+gap/2}]).map(v=>v.value>0&&<motion.rect key={v.name} x={v.x} width={barWidth} rx="3" fill={v.color} initial={{y:reduced?bottom-v.value/max*h:bottom,height:reduced?v.value/max*h:0}} animate={{y:bottom-v.value/max*h,height:v.value/max*h}} transition={{duration:reduced?0:.55}}><title>{d.day+' · '+v.name+': '+v.value}</title></motion.rect>)}{(i%skip===0||i===data.length-1)&&<text x={x} y={154} fill="var(--text-secondary)" fontSize="10.5" textAnchor="middle">{d.date}</text>}</g>})}
 </svg>
}
function StatusChip({tone,label,icon:Icon}:{tone:Tone,label:string,icon:LucideIcon}){return <span className={'summary-chip tone-'+tone}><Icon size={14}/>{label}</span>}

export function InicioPage({onNavigate}:{onNavigate?:(m:ModuleId)=>void}){
 const [period,setPeriod]=useState(7)
 const [active,setActive]=useState(-1)
 const [detail,setDetail]=useState<string|null>(null)
 const [search,setSearch]=useState('')
 const reduced=useReducedMotion()
 const requests=useQuery({queryKey:['requests'],queryFn:supportHubService.getRequests,refetchInterval:30000})
 const signatures=useQuery({queryKey:['signatures'],queryFn:supportHubService.getSignatures,refetchInterval:30000})
 const events=useQuery({queryKey:['traceability'],queryFn:supportHubService.getTraceabilityEvents,refetchInterval:30000})
 if(requests.isLoading||signatures.isLoading||events.isLoading)return <Skeleton className="h-96 w-full rounded-2xl"/>
 if(requests.isError||signatures.isError||events.isError)return <ErrorState onRetry={()=>{void requests.refetch();void signatures.refetch();void events.refetch()}}/>
 if(detail)return <RequestDetailsPage requestId={detail} onBack={()=>setDetail(null)}/>
 const all=requests.data??[], sigs=signatures.data??[], history=events.data??[]
 const done=all.filter(x=>x.status==='completado'), opened=all.filter(x=>x.status!=='completado')
 const late=opened.filter(isOverdue), missing=opened.filter(isMissingApprover)
 const pending=sigs.filter(x=>x.status!=='firmado'&&x.status!=='completado')
 const days=Array.from({length:period},(_,i)=>dayKey(new Date(Date.now()-(period-1-i)*86400000)))
 const today=days[days.length-1]
 const completedDates=new Map<string,string>()
 for(const r of done){if(r.completedAt)completedDates.set(r.id,r.completedAt);else{const event=history.filter(e=>e.entityCode===r.ticketNumber&&e.source==='ServiceNow'&&e.statusAfter==='completado').sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))[0];if(event)completedDates.set(r.id,event.timestamp)}}
 const series=days.map(day=>({day,date:dayLabel(day,period===7),solicitudes:all.filter(r=>dayKey(r.createdAt)===day).length,completadas:done.filter(r=>dayKey(completedDates.get(r.id)??'')===day).length}))
 const received=series.reduce((sum,d)=>sum+d.solicitudes,0), closed=series.reduce((sum,d)=>sum+d.completadas,0)
 const metrics=[
 {t:'Solicitudes abiertas',n:opened.length,icon:Package,tone:'blue' as Tone,rows:opened,signs:[] as typeof sigs},
 {t:'Por firmar',n:pending.length,icon:FileSignature,tone:'amber' as Tone,rows:[] as typeof all,signs:pending},
 {t:'Fuera de plazo',n:late.length,icon:ClockAlert,tone:'red' as Tone,rows:late,signs:[] as typeof sigs},
 {t:'Completadas',n:done.length,icon:CheckCircle2,tone:'green' as Tone,rows:done,signs:[] as typeof sigs}]
 const ringMetrics=[{m:metrics[3],r:89,label:'Completadas'},{m:metrics[0],r:66,label:'Abiertas'},{m:metrics[2],r:43,label:'Fuera de plazo'}]
 const current=active===4?{t:'Solicitudes sin aprobador',n:missing.length,rows:missing,signs:[] as typeof sigs}:metrics[active]
 const match=(s:string)=>s.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es'))
 const openPanel=(i:number)=>{setActive(i);setSearch('')}
 const recent=[...history].filter(e=>days.includes(dayKey(e.timestamp))).sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp)).slice(0,3)
 return <div className="summary-norte">
 <header className="summary-heading"><div><h1>Resumen general</h1><p>Tu operación de soporte, de un vistazo.</p></div><label className="summary-period"><CalendarDays size={17}/><select aria-label="Período de actividad" value={period} onChange={e=>setPeriod(Number(e.target.value))}><option value={7}>Últimos 7 días</option><option value={14}>Últimos 14 días</option><option value={30}>Últimos 30 días</option></select></label></header>
 <div className="summary-metrics">{metrics.map((m,i)=>{const records=[...m.rows,...m.signs];const counts=days.map(d=>records.filter(x=>dayKey(x.updatedAt)===d).length);const updated=records.filter(x=>dayKey(x.updatedAt)===today).length;return <button key={m.t} type="button" className={'summary-metric norte-card tone-'+m.tone} onClick={()=>openPanel(i)} title="Estado actual. Mini gráfico: registros de esta categoría actualizados por día."><ActivityIcon icon={m.icon} kind={m.tone} snapshot={JSON.stringify(records.map(x=>[x.id,x.status,x.updatedAt]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))))}/><span className="summary-metric-text"><span className="summary-metric-label">{m.t}</span><span className="summary-metric-number"><strong>{m.n}</strong><span className="summary-change" aria-label={updated+' actualizados hoy'}>{updated?updated+' hoy':'Sin cambios hoy'}</span></span></span><Sparkline values={counts}/><ArrowUpRight className="summary-metric-arrow" size={13}/></button>})}</div>
 {missing.length>0&&<section className="summary-alert tone-red" role="status"><span className="summary-alert-icon"><AlertTriangle size={27}/></span><div className="summary-alert-text"><h2>{missing.length} {missing.length===1?'solicitud sin aprobador':'solicitudes sin aprobador'}</h2><p>{missing.length===1?'Requiere asignar un aprobador para continuar el flujo de atención.':'Requieren asignar un aprobador para continuar el flujo de atención.'}</p></div><button onClick={()=>openPanel(4)}>Ver solicitudes <ArrowRight size={16}/></button></section>}
 <div className="summary-charts">
 <section className="summary-panel summary-balance"><header><h2>Balance de solicitudes</h2><p>Estado de los registros disponibles.</p></header><div className="summary-ring-layout"><svg viewBox="0 0 220 220" className="summary-rings" role="img" aria-label={all.length+' solicitudes en total'}>{ringMetrics.map(({m,r})=><g key={m.t} className={'tone-'+m.tone}><circle cx="110" cy="110" r={r} fill="none" stroke="var(--tone-mid)" strokeWidth="15"/>{m.n>0&&<motion.circle cx="110" cy="110" r={r} fill="none" stroke="var(--tone-accent)" strokeWidth="15" strokeLinecap="round" transform="rotate(-90 110 110)" initial={{pathLength:reduced?m.n/(all.length||1):0}} animate={{pathLength:m.n/(all.length||1)}} transition={{duration:reduced?0:.65}}/>}</g>)}<text x="110" y="109" textAnchor="middle" fontSize="31" fontWeight="700" fill="var(--text-primary)">{all.length}</text><text x="110" y="126" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">Solicitudes</text></svg><div className="summary-ring-legend">{ringMetrics.map(({m,label})=><button key={m.t} className={'tone-'+m.tone} onClick={()=>openPanel(metrics.indexOf(m))}><span className="summary-dot"/><span className="summary-ring-label">{label}</span><strong>{m.n}</strong><span className="summary-percent">{all.length?(m.n/all.length*100).toFixed(1):'0.0'}%</span></button>)}<p>Los retrasos forman parte de las abiertas.</p></div></div></section>
 <section className="summary-panel summary-work"><header className="summary-work-header"><div><h2>Ritmo de trabajo</h2><p>Solicitudes recibidas vs. completadas.</p></div><div className="summary-work-stats"><span className="tone-blue"><Package size={21}/><span><strong>{received}</strong><small>Recibidas</small></span></span><span className="tone-green"><CheckCircle2 size={21}/><span><strong>{closed}</strong><small>Completadas</small></span></span></div></header><div className="summary-bars"><WorkBars data={series} reduced={!!reduced}/></div><div className="summary-chart-legend"><span className="tone-blue"><i/>Recibidas</span><span className="tone-green"><i/>Completadas</span></div>{done.length>completedDates.size&&<p className="summary-data-note">Hay cierres sin fecha confirmada; no se incluyen en las barras.</p>}</section>
 </div>
 <section className="summary-panel summary-recent"><header><h2>Últimos movimientos</h2><button onClick={()=>onNavigate?.('trazabilidad')}>Ver actividad <ArrowRight size={16}/></button></header><div className="summary-movement-list">{recent.map(e=>{const r=all.find(x=>x.ticketNumber===e.entityCode);const s=sigs.find(x=>x.code===e.entityCode);const tone=toneFor(e.statusAfter);const Icon=articleIcon(r?.title??e.entityTitle);const StateIcon=tone==='red'?ClockAlert:tone==='green'?CheckCircle2:tone==='amber'?Clock:RefreshCw;return <button key={e.id} className={'summary-movement tone-'+tone} onClick={()=>r?setDetail(r.id):onNavigate?.(s?'firmas':'trazabilidad')}><span className="summary-movement-title"><span className="norte-icon"><Icon size={23}/></span><span><strong>{r?.title??e.entityTitle}</strong><small>{e.entityCode} · {dayLabel(dayKey(e.timestamp),false)}</small></span></span><StatusChip tone={tone} label={e.action||statusLabel[e.statusAfter]} icon={StateIcon}/><span className="summary-owner"><UserRound size={17}/>{r?.assignee||s?.assignee||'Sin asignación informada'}</span><ChevronRight size={16}/></button>})}{!recent.length&&<p className="summary-empty">No hay movimientos registrados en este período.</p>}</div></section>
 <p className="summary-data-note">{IS_MOCK_MODE?'Datos de demostración. ':''}{opened.some(r=>r.approvalRequired===undefined||r.approvalRequired===true&&r.approverName===undefined)?'Hay registros con aprobación sin verificar. ':''}Indicadores y anillos: estado actual. Período: actividad y minigráficos.</p>
 <Sheet open={active>=0} onOpenChange={o=>{if(!o)setActive(-1)}} title={current?.t??''} description={current?current.n+' registros disponibles':''}><div className="space-y-3"><label className="flex gap-2 items-center bg-[var(--surface-secondary)] rounded-xl px-3 py-2"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar registros" className="w-full bg-transparent outline-none text-sm"/></label>{current?.rows.filter(r=>match(r.title+' '+r.ticketNumber+' '+r.assignee)).map(r=><div key={r.id}>{isMissingApprover(r)&&<p className="text-xs text-[var(--tone-red-text)] mb-1">Sin aprobador</p>}<RequestCard request={r} onClick={()=>{setActive(-1);setDetail(r.id)}}/></div>)}{current?.signs.filter(s=>match(s.title+' '+s.signerName)).map(s=><div key={s.id} className={'norte-card p-4 tone-'+(s.status==='vencido'?'red':'amber')}><p className="font-semibold">{s.signerName}</p><p className="text-sm">{s.title}</p><p className="text-xs">{s.code}</p></div>)}{current?.n===0&&<p className="text-sm">No hay registros en esta categoría.</p>}<button onClick={()=>onNavigate?.(active===1?'firmas':active===4?'atencion':'solicitudes')} className="rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 text-sm">Abrir módulo</button></div></Sheet>
 </div>
}
