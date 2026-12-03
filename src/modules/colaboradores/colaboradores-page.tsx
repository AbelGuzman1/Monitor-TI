import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Menu, X, UserRound } from 'lucide-react'
import { motion } from 'framer-motion'
import { RequestCard, toneFor } from '@/components/shared/norte'
import { supportHubService } from '@/services/support-hub.service'
import { ErrorState } from '@/components/ui/states'
import { Skeleton } from '@/components/ui/skeleton'
import { Sheet } from '@/components/ui/sheet'
import { RequestDetailsPage } from '@/pages/requests/RequestDetailsPage'

const categories=[{label:'Completadas',tone:'green'},{label:'En proceso',tone:'blue'},{label:'Pendientes',tone:'amber'},{label:'Retrasadas',tone:'red'}] as const
export function ColaboradoresPage({globalSearch}:{globalSearch:string}){
 const team=useQuery({queryKey:['collaborators'],queryFn:supportHubService.getCollaborators})
 const requests=useQuery({queryKey:['requests'],queryFn:supportHubService.getRequests})
 const [active,setActive]=useState<{name:string,category:number}|null>(null)
 const [detail,setDetail]=useState<string|null>(null)
 const category=(r:NonNullable<typeof requests.data>[number])=>r.status==='completado'?0:r.status==='vencido'||(Number.isFinite(Date.parse(r.slaTargetAt))&&Date.parse(r.slaTargetAt)<Date.now())?3:toneFor(r.status)==='amber'?2:1
 if(team.isLoading||requests.isLoading)return <Skeleton className="h-96"/>
 if(team.isError||requests.isError)return <ErrorState onRetry={()=>{void team.refetch();void requests.refetch()}}/>
 if(detail)return <RequestDetailsPage requestId={detail} onBack={()=>setDetail(null)}/>
 const all=requests.data??[], people=(team.data??[]).filter(t=>(t.name+' '+t.role+' '+t.department).toLowerCase().includes(globalSearch.toLowerCase()))
 return <div className="space-y-5"><header><h1 className="text-2xl font-semibold">Equipo de soporte</h1><p className="text-sm text-[var(--text-secondary)]">Distribución de los registros disponibles por técnico.</p></header><div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{people.map(t=>{const own=all.filter(r=>r.assignee===t.name), counts=categories.map((_,i)=>own.filter(r=>category(r)===i).length);const total=own.length, circumference=2*Math.PI*51;return <section key={t.id} className="norte-panel p-5 space-y-4"><div className="flex items-center gap-3"><span className="tone-blue norte-icon w-10 h-10 !rounded-full"><UserRound size={19}/></span><div className="flex-1 min-w-0"><h2 className="font-semibold text-sm">{t.name}</h2><p className="text-xs text-[var(--text-secondary)]">{t.role}</p></div><button aria-label={'Ver solicitudes de '+t.name} className="tone-blue norte-icon w-9 h-9" onClick={()=>setActive({name:t.name,category:-1})}><Menu size={19}/></button></div><div className="flex items-center gap-3 flex-wrap"><svg viewBox="0 0 130 130" className="w-32 shrink-0" role="img" aria-label={total+' solicitudes'}><circle cx="65" cy="65" r="51" stroke="var(--tone-gray-mid)" strokeWidth="11" fill="none"/>{counts.map((n,i)=>n>0&&<motion.circle key={i} cx="65" cy="65" r="51" stroke={'var(--tone-'+categories[i].tone+'-accent)'} strokeWidth="11" fill="none" strokeDasharray={Math.max(0,n/(total||1)*circumference-3)+' '+circumference} strokeDashoffset={-counts.slice(0,i).reduce((a,b)=>a+b,0)/(total||1)*circumference} transform="rotate(-90 65 65)" strokeLinecap="butt" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.65}}/>)}<text x="65" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="25" fontWeight="600">{total}</text><text x="65" y="79" textAnchor="middle" fill="var(--text-secondary)" fontSize="9">Solicitudes</text></svg><div className="flex-1 min-w-[120px]">{categories.map((c,i)=><button key={c.label} onClick={()=>setActive({name:t.name,category:i})} className={'tone-'+c.tone+' flex items-center gap-2 w-full rounded-lg px-2 py-1.5 hover:bg-[var(--tone-bg)] text-xs'}><span className="h-2.5 w-2.5 rounded-full bg-[var(--tone-accent)]"/><span className="flex-1 text-left">{c.label}</span><strong className="text-[var(--tone-text)]">{counts[i]}</strong></button>)}</div></div></section>})}</div><Sheet open={!!active} onOpenChange={o=>{if(!o)setActive(null)}} title={active?.name??''} description={active&&active.category>=0?categories[active.category].label:'Todas las solicitudes'}><div className="space-y-3">{all.filter(r=>r.assignee===active?.name&&(active.category<0||category(r)===active.category)).map(r=><RequestCard request={r} key={r.id} onClick={()=>{setActive(null);setDetail(r.id)}}/>)}{!all.some(r=>r.assignee===active?.name&&(active.category<0||category(r)===active.category))&&<p className="text-sm">Sin registros en esta categoría.</p>}<button onClick={()=>setActive(null)} className="flex gap-2 text-xs"><X size={14}/>Cerrar</button></div></Sheet></div>
}
