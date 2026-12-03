import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, FileSignature } from 'lucide-react'
import { articleIcon, toneFor, statusLabel } from '@/components/shared/norte'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { Sheet } from '@/components/ui/sheet'
import { RequestDetailsPage } from '@/pages/requests/RequestDetailsPage'
import { supportHubService } from '@/services/support-hub.service'
import type { TraceabilityEvent } from '@/types/support-hub'
export function TrazabilidadPage({globalSearch}:{globalSearch:string}){
 const events=useQuery({queryKey:['traceability'],queryFn:supportHubService.getTraceabilityEvents})
 const requests=useQuery({queryKey:['requests'],queryFn:supportHubService.getRequests})
 const [source,setSource]=useState('all'),[selected,setSelected]=useState<TraceabilityEvent|null>(null),[detail,setDetail]=useState<string|null>(null)
 if(events.isLoading||requests.isLoading)return <Skeleton className="h-96"/>
 if(events.isError||requests.isError)return <ErrorState onRetry={()=>{void events.refetch();void requests.refetch()}}/>
 if(detail)return <RequestDetailsPage requestId={detail} onBack={()=>setDetail(null)}/>
 const rows=(events.data??[]).filter(e=>(source==='all'||e.source===source)&&[e.entityCode,e.entityTitle,e.action,e.actor].join(' ').toLowerCase().includes(globalSearch.toLowerCase())).sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))
 const grouped=new Map<string,TraceabilityEvent[]>();for(const e of rows){const key=new Date(e.timestamp).toLocaleDateString('es-DO',{day:'numeric',month:'long',year:'numeric'});grouped.set(key,[...(grouped.get(key)??[]),e])}
 const find=(e:TraceabilityEvent)=>requests.data?.find(r=>r.ticketNumber===e.entityCode)
 return <div className="space-y-5"><header className="flex justify-between flex-wrap gap-3"><div><h1 className="text-2xl font-semibold">Actividad</h1><p className="text-sm text-[var(--text-secondary)]">Historial de solicitudes, entregas y firmas.</p></div><select aria-label="Filtrar por origen" value={source} onChange={e=>setSource(e.target.value)} className="rounded-xl border bg-[var(--surface)] px-3 py-2 text-xs">{['all','ServiceNow','ZapSign','SupportHub'].map(s=><option key={s} value={s}>{s==='all'?'Todos los orígenes':s}</option>)}</select></header>{[...grouped].map(([date,items])=><section key={date} className="space-y-2"><h2 className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">{date}</h2>{items.map(e=>{const Icon=e.source==='ZapSign'?FileSignature:articleIcon(e.entityTitle);return <button key={e.id} className={'norte-card tone-'+toneFor(e.statusAfter)+' p-3 w-full text-left flex items-center gap-3'} onClick={()=>setSelected(e)}><span className="norte-icon h-12 w-12"><Icon size={24}/></span><span className="flex-1 min-w-0"><strong className="block text-sm">{e.action}</strong><span className="block text-xs">{e.entityTitle} · {e.entityCode}</span><span className="block text-xs mt-1">{statusLabel[e.statusAfter]} · {new Date(e.timestamp).toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'})}</span></span><span className="w-28 text-right text-xs">{find(e)?.assignee||'Sin asignación informada'}</span><ChevronRight size={16}/></button>})}</section>)}{!rows.length&&<p className="text-sm">Sin eventos.</p>}<Sheet open={!!selected} onOpenChange={o=>{if(!o)setSelected(null)}} title={selected?.action??''} description={selected?.entityCode}><div className="space-y-3 text-sm"><p>{selected?.entityTitle}</p><p>{selected?.details}</p><p>Actor del evento: {selected?.actor}</p><p>Origen: {selected?.source}</p>{selected&&find(selected)&&<button className="bg-[var(--primary)] text-[var(--primary-foreground)] rounded-xl px-4 py-2" onClick={()=>{setDetail(find(selected)!.id);setSelected(null)}}>Consultar solicitud</button>}</div></Sheet></div>
}
