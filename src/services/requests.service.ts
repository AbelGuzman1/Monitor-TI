import { apiFetch, IS_MOCK_MODE } from './api-client'
import { MOCK_REQUESTS, MOCK_SIGNATURES, MOCK_TRACEABILITY } from '@/mocks/support-hub.mock'
import type { RequestCaseInfo, RequestMetricsData, RequestProgress, RequestTimelineEvent, RequestStep } from '@/types/request-progress.types'
import { statusLabel } from '@/components/shared/norte'
const delay=(ms=200)=>new Promise(resolve=>setTimeout(resolve,ms))
function demoRequest(id:string){const r=MOCK_REQUESTS.find(r=>r.id===id);if(!r)throw new Error('Solicitud de demostración no encontrada');return r}
function demoProgress(id:string):RequestProgress{
 const r=demoRequest(id);const names=['Solicitud','Aprobación','Preparación','Entrega','Firma','Cierre'];const ids=['request','approval','preparation','delivery','signature','closure']
 // Explicit sample workflow, not a mapping of ServiceNow status to actual steps.
 const finished:Record<string,number>={'req-001':4,'req-002':2,'req-003':1,'req-004':6,'req-005':6,'req-006':2,'req-007':2,'req-008':6}
 const n=finished[id]??0;const steps:RequestStep[]=names.map((title,i)=>({id:ids[i],order:i+1,title,required:true,status:i<n?'completed':i===n?(r.status==='vencido'?'overdue':r.status==='pendiente'?'pending':'active'):'pending',startedAt:i===0?r.createdAt:null,completedAt:i===0&&n>0?r.createdAt:null,elapsedDays:null,source:null,responsibleName:r.assignee||null,description:'Etapa ilustrativa de demostración.',blockingReason:null,availableActions:[]}))
 return {requestId:id,requestNumber:r.ticketNumber,progressPercentage:n/6*100,completedSteps:n,requiredSteps:6,currentStageId:ids[n]??null,steps,lastSyncedAt:null,isStale:true}
}
export const requestsService={
 async getRequestDetails(id:string):Promise<RequestCaseInfo>{if(IS_MOCK_MODE){await delay();const r=demoRequest(id);const s=MOCK_SIGNATURES.find(s=>s.assignee===r.assignee&&s.signerName===r.requester&&((id==='req-001'&&s.id==='sig-001')||(id==='req-002'&&s.id==='sig-003')||(id==='req-004'&&s.id==='sig-002')||(id==='req-008'&&s.id==='sig-004')));return {requestId:id,requestNumber:r.ticketNumber,itemTitle:r.title,collaboratorName:r.requester,department:r.department,responsibleTechnician:r.assignee,assignmentGroup:'Soporte técnico (demo)',createdAt:r.createdAt,serviceNowStatus:statusLabel[r.status],documentStatus:s?statusLabel[s.status]:null,associatedDocument:s?.code??null,lastUpdatedAt:r.updatedAt,serviceNowUrl:null,zapSignUrl:null}}return apiFetch<RequestCaseInfo>('/requests/'+id)},
 async getRequestProgress(id:string):Promise<RequestProgress>{if(IS_MOCK_MODE){await delay();return demoProgress(id)}return apiFetch<RequestProgress>('/requests/'+id+'/progress')},
 async getRequestTimeline(id:string):Promise<RequestTimelineEvent[]>{if(IS_MOCK_MODE){await delay();const r=demoRequest(id);return MOCK_TRACEABILITY.filter(e=>e.entityCode===r.ticketNumber).map(e=>({id:e.id,type:'demo',title:e.action,description:e.details,source:'servicenow',occurredAt:e.timestamp,detectedAt:e.timestamp,responsibleName:e.actor,previousStatus:null,currentStatus:statusLabel[e.statusAfter],result:null}))}return apiFetch<RequestTimelineEvent[]>('/requests/'+id+'/timeline')},
 async getRequestMetrics(id:string):Promise<RequestMetricsData>{if(IS_MOCK_MODE){await delay();const r=demoRequest(id);return {totalDaysOpen:Math.max(0,Math.floor((Date.parse(r.status==='completado'?r.updatedAt:new Date().toISOString())-Date.parse(r.createdAt))/86400000)),pendingDaysInCurrentStage:null,followupsCount:null}}return apiFetch<RequestMetricsData>('/requests/'+id+'/metrics')},
 async registerFollowup(payload:{requestId:string;note:string}):Promise<{ok:boolean}>{if(IS_MOCK_MODE)throw new Error('Seguimiento no disponible en demostración');return apiFetch<{ok:boolean}>('/followups',{method:'POST',body:JSON.stringify(payload)})}
}
