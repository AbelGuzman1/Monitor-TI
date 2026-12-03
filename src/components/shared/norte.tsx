import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Laptop, PcCase, Monitor, Printer, Keyboard, Mouse, Headset, Smartphone, Phone, BatteryCharging, ScanBarcode, Projector, Backpack, Package, ChevronRight, type LucideIcon } from 'lucide-react'
import type { SupportRequest, OperationalStatus } from '@/types/support-hub'

export type Tone = 'blue'|'green'|'amber'|'red'|'gray'
export function toneFor(s:OperationalStatus):Tone {return s==='completado'||s==='firmado'?'green':s==='vencido'?'red':s==='pendiente'||s==='observado'?'amber':'blue'}
export function isOverdue(r:SupportRequest){return r.status!=='completado'&&(r.status==='vencido'||Number.isFinite(Date.parse(r.slaTargetAt))&&Date.parse(r.slaTargetAt)<Date.now())}
// Only explicitly confirmed missing assignments are actionable; absent fields mean unknown.
export function isMissingApprover(r:SupportRequest){return r.status!=='completado'&&r.approvalRequired===true&&(r.approverName===null||typeof r.approverName==='string'&&!r.approverName.trim())}
export function requestTone(r:SupportRequest):Tone{return isOverdue(r)?'red':toneFor(r.status)}
export const statusLabel:Record<OperationalStatus,string>={completado:'Completada',firmado:'Firmada',vencido:'Fuera de plazo',pendiente:'Pendiente',observado:'Observada',en_proceso:'En proceso'}
export function articleIcon(title:string):LucideIcon {
 const t=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 if(/laptop|portatil|latitude|notebook/.test(t))return Laptop
 if(/\bpc\b|optiplex|computadora de escritorio/.test(t))return PcCase
 if(/monitor|pantalla/.test(t))return Monitor
 if(/impres|printer/.test(t))return Printer
 if(/teclado|keyboard/.test(t))return Keyboard
 if(/mouse|raton/.test(t))return Mouse
 if(/headset|audifono/.test(t))return Headset
 if(/movil|celular|smartphone/.test(t))return Smartphone
 if(/telefono/.test(t))return Phone
 if(/\bups\b/.test(t))return BatteryCharging
 if(/hand.?held|escaner|barcode/.test(t))return ScanBarcode
 if(/proyector/.test(t))return Projector
 if(/mochila/.test(t))return Backpack
 return Package
}
export function RequestCard({request:r,onClick}:{request:SupportRequest,onClick?:()=>void}){
 const Icon=articleIcon(r.title)
 const body=<><span className="norte-icon h-12 w-12"><Icon size={24}/></span><span className="min-w-0 flex-1"><span className="block text-xs opacity-80">{r.ticketNumber}</span><span className="block font-semibold text-sm break-words">{r.title}</span><span className="block text-xs mt-1">{isOverdue(r)?statusLabel.vencido:statusLabel[r.status]}{isMissingApprover(r)&&<span className="block font-medium text-[var(--tone-red-text)]">Sin aprobador</span>}</span></span><span className="max-w-[110px] shrink-0 text-center text-xs"><span className="norte-icon h-8 w-8 !rounded-full mx-auto mb-1">{r.assignee?.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('')||'—'}</span>{r.assignee||'Sin asignar'}</span>{onClick&&<ChevronRight size={15} className="shrink-0"/>}</>
 const cls='norte-card tone-'+requestTone(r)+' flex items-center gap-3 p-3 w-full text-left'
 return onClick?<button className={cls} onClick={onClick}>{body}</button>:<div className={cls}>{body}</div>
}
// A changed snapshot, not a timer or initial render, triggers activity.
export function ActivityIcon({icon:Icon,snapshot,kind}:{icon:LucideIcon,snapshot:string,kind:Tone}){
 const prev=useRef(snapshot);const [event,setEvent]=useState(0);const reduced=useReducedMotion()
 useEffect(()=>{if(prev.current!==snapshot){prev.current=snapshot;setEvent(v=>v+1)}},[snapshot])
 const frames=kind==='red'?{x:[0,-3,3,-2,0],scale:[1,1.12,1]}:kind==='amber'?{rotate:[0,-12,12,0],scale:[1,1.18,1]}:kind==='green'?{scale:[1,.8,1.23,1]}:{y:[0,-5,0],scale:[1,1.15,1]}
 return <motion.span key={event} data-activity-count={event} className="norte-icon w-12 h-12" initial={false} animate={event&&!reduced?frames:{scale:1}} transition={{duration:.65}}><Icon size={25}/></motion.span>
}
