import type {
  Collaborator,
  DashboardOverview,
  NotificationItem,
  SignatureDocument,
  SupportRequest,
  TraceabilityEvent,
} from '@/types/support-hub'

/**
 * DATOS DE PRUEBA (MOCK DATA)
 * Uso exclusivo para validación visual en desarrollo cuando el backend ASP.NET Core
 * no está disponible. No sustituye información real en producción.
 */

const demoDate=(offset:number)=>new Date(Date.now()+offset*86400000).toISOString()
export const MOCK_REQUESTS: SupportRequest[] = [
 {id:'req-001',approvalRequired:true,approverName:'Aprobador de demostración',ticketNumber:'RITM0010245',parentRequestNumber:'REQ0010240',title:'Laptop Dell Latitude',requester:'Carlos Méndez',department:'Operaciones',assignee:'Sofía Martínez',priority:'alta',status:'vencido',source:'ServiceNow',createdAt:demoDate(-6),updatedAt:demoDate(-1),slaTargetAt:demoDate(-2),tasks:[{number:'SCTASK0010241',title:'Preparar equipo',assignee:'Sofía Martínez'},{number:'SCTASK0010242',title:'Validar entrega',assignee:'Sofía Martínez'}]},
 {id:'req-002',approvalRequired:true,approverName:'Aprobador de demostración',ticketNumber:'RITM0010246',parentRequestNumber:'REQ0010240',title:'Monitor Dell P24',requester:'Carlos Méndez',department:'Operaciones',assignee:'Diego Ramírez',priority:'media',status:'en_proceso',source:'ServiceNow',createdAt:demoDate(-6),updatedAt:demoDate(0),slaTargetAt:demoDate(2),tasks:[{number:'SCTASK0010243',title:'Preparar monitor',assignee:'Diego Ramírez'}]},
 {id:'req-003',approvalRequired:true,approverName:null,ticketNumber:'RITM0010250',parentRequestNumber:'REQ0010249',title:'Impresora de escritorio',requester:'Roberto Díaz',department:'Logística',assignee:'Sofía Martínez',priority:'alta',status:'pendiente',source:'ServiceNow',createdAt:demoDate(-2),updatedAt:demoDate(-1),slaTargetAt:demoDate(4)},
 {id:'req-004',completedAt:demoDate(-2),ticketNumber:'RITM0010253',parentRequestNumber:'REQ0010252',title:'PC Dell Optiplex',requester:'Pedro Castillo',department:'TI',assignee:'Andrés Morales',priority:'media',status:'completado',source:'ServiceNow',createdAt:demoDate(-5),updatedAt:demoDate(-2),slaTargetAt:demoDate(-1)},
 {id:'req-005',completedAt:demoDate(-3),ticketNumber:'RITM0010255',parentRequestNumber:'REQ0010252',title:'Teclado inalámbrico',requester:'Pedro Castillo',department:'TI',assignee:'Diego Ramírez',priority:'baja',status:'completado',source:'ServiceNow',createdAt:demoDate(-5),updatedAt:demoDate(-3),slaTargetAt:demoDate(-1)},
 {id:'req-006',approvalRequired:false,approverName:null,ticketNumber:'RITM0010257',parentRequestNumber:'REQ0010256',title:'Headset inalámbrico',requester:'Ana Rodríguez',department:'Recursos Humanos',assignee:'Valeria Núñez',priority:'media',status:'en_proceso',source:'ServiceNow',createdAt:demoDate(-1),updatedAt:demoDate(0),slaTargetAt:demoDate(3)},
 {id:'req-007',approvalRequired:true,approverName:'Aprobador de demostración',ticketNumber:'RITM0010259',parentRequestNumber:'REQ0010258',title:'UPS APC',requester:'Elena Vargas',department:'Almacén',assignee:'Diego Ramírez',priority:'media',status:'vencido',source:'ServiceNow',createdAt:demoDate(-5),updatedAt:demoDate(-2),slaTargetAt:demoDate(-1)},
 {id:'req-008',completedAt:demoDate(-1),ticketNumber:'RITM0010261',parentRequestNumber:'REQ0010260',title:'Teléfono móvil',requester:'Juan Pérez',department:'Operaciones',assignee:'Sofía Martínez',priority:'media',status:'completado',source:'ServiceNow',createdAt:demoDate(-3),updatedAt:demoDate(-1),slaTargetAt:demoDate(1)}
]

export const MOCK_SIGNATURES: SignatureDocument[] = [
 {id:'sig-001',code:'ZS-DEMO-001',title:'Acta de entrega de laptop',signerName:'Carlos Méndez',signerEmail:'carlos@example.invalid',department:'Operaciones',assignee:'Sofía Martínez',status:'vencido',source:'ZapSign',sentAt:demoDate(-5),updatedAt:demoDate(-1),dueAt:demoDate(-2)},
 {id:'sig-002',code:'ZS-DEMO-002',title:'Acta de entrega de PC',signerName:'Pedro Castillo',signerEmail:'pedro@example.invalid',department:'TI',assignee:'Andrés Morales',status:'firmado',source:'ZapSign',sentAt:demoDate(-4),updatedAt:demoDate(-2),dueAt:demoDate(-1)},
 {id:'sig-003',code:'ZS-DEMO-003',title:'Acta de entrega de monitor',signerName:'Carlos Méndez',signerEmail:'carlos@example.invalid',department:'Operaciones',assignee:'Diego Ramírez',status:'pendiente',source:'ZapSign',sentAt:demoDate(-1),updatedAt:demoDate(-1),dueAt:demoDate(3)},
 {id:'sig-004',code:'ZS-DEMO-004',title:'Acta de entrega de teléfono móvil',signerName:'Juan Pérez',signerEmail:'juan@example.invalid',department:'Operaciones',assignee:'Sofía Martínez',status:'firmado',source:'ZapSign',sentAt:demoDate(-2),updatedAt:demoDate(-1),dueAt:demoDate(1)}
]

export const MOCK_TRACEABILITY: TraceabilityEvent[] = MOCK_REQUESTS.map(r=>({id:'evt-'+r.id,entityCode:r.ticketNumber,entityTitle:r.title,action:r.status==='completado'?'Entrega completada':r.status==='vencido'?'Solicitud fuera de plazo':r.id==='req-003'?'Sin aprobador':r.status==='en_proceso'?'En preparación':'Solicitud actualizada',actor:r.assignee,source:'ServiceNow',timestamp:r.updatedAt,details:'Registro ilustrativo de demostración.',statusAfter:r.status}));

export const MOCK_COLLABORATORS: Collaborator[] = [
  {
    id: 'col-001',
    name: 'Sofía Martínez',
    email: 'smartinez@rica.com.do',
    role: 'Especialista Soporte N2',
    department: 'Soporte Técnico',
    activeRequests: 8,
    pendingSignatures: 2,
    slaCompliance: 96,
    status: 'activo',
  },
  {
    id: 'col-002',
    name: 'Diego Ramírez',
    email: 'dramirez@rica.com.do',
    role: 'Analista de Operaciones',
    department: 'Soporte Técnico',
    activeRequests: 6,
    pendingSignatures: 1,
    slaCompliance: 94,
    status: 'activo',
  },
  {
    id: 'col-003',
    name: 'Andrés Morales',
    email: 'amorales@rica.com.do',
    role: 'Ingeniero de Infraestructura',
    department: 'TI',
    activeRequests: 4,
    pendingSignatures: 0,
    slaCompliance: 99,
    status: 'activo',
  },
  {
    id: 'col-004',
    name: 'Valeria Núñez',
    email: 'vnunez@rica.com.do',
    role: 'Coordinadora de Mesa de Ayuda',
    department: 'Soporte Técnico',
    activeRequests: 5,
    pendingSignatures: 3,
    slaCompliance: 92,
    status: 'ausente',
  },
]

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-001',
    title: 'Ticket crítico asignado',
    message: 'INC-48291 requiere atención prioritaria en terminal de despacho.',
    type: 'error',
    timestamp: 'Hace 12 min',
    read: false,
  },
  {
    id: 'not-002',
    title: 'Firma completada en ZapSign',
    message: 'ZS-2026-1041 fue firmado por Laura Gómez.',
    type: 'success',
    timestamp: 'Hace 45 min',
    read: false,
  },
  {
    id: 'not-003',
    title: 'Documento próximo a vencer',
    message: 'ZS-2026-1039 superó la fecha límite de firma.',
    type: 'warning',
    timestamp: 'Hace 2 horas',
    read: true,
  },
]

export const MOCK_DASHBOARD_OVERVIEW: DashboardOverview = {
  kpis: [
    {
      id: 'kpi-requests',
      label: 'Solicitudes activas',
      value: 42,
      delta: '+8% vs. semana anterior',
      trend: 'up',
      description: 'Tickets abiertos y en proceso en ServiceNow',
    },
    {
      id: 'kpi-signatures',
      label: 'Firmas pendientes',
      value: 14,
      delta: '-12% vs. semana anterior',
      trend: 'down',
      description: 'Documentos en espera de firma en ZapSign',
    },
    {
      id: 'kpi-sla',
      label: 'Atendidos a tiempo',
      value: '95.4%',
      delta: '+1.8% este mes',
      trend: 'up',
      description: 'Atención dentro del tiempo objetivo',
    },
    {
      id: 'kpi-alerts',
      label: 'Urgentes y atrasados',
      value: 3,
      delta: 'Requieren seguimiento',
      trend: 'neutral',
      description: 'Incidentes críticos o firmas vencidas',
    },
  ],
  activitySeries: Array.from({length:7},(_,i)=>{const d=demoDate(i-6).slice(0,10);return {date:new Date(d+'T12:00:00').toLocaleDateString('es-DO',{day:'numeric',month:'short'}),solicitudes:MOCK_REQUESTS.filter(r=>r.createdAt.slice(0,10)===d).length,firmas:MOCK_SIGNATURES.filter(r=>r.sentAt.slice(0,10)===d).length,completadas:MOCK_REQUESTS.filter(r=>r.status==='completado'&&r.updatedAt.slice(0,10)===d).length}}),
  statusDistribution: [
    { status: 'En proceso', count: 19 },
    { status: 'Pendiente', count: 14 },
    { status: 'Completado', count: 31 },
    { status: 'Observado', count: 6 },
    { status: 'Vencido', count: 3 },
  ],
  syncStatuses: [
    {
      system: 'ServiceNow',
      status: 'sincronizado',
      lastSyncAt: 'Hace 2 min',
      pendingItems: 0,
    },
    {
      system: 'ZapSign',
      status: 'sincronizado',
      lastSyncAt: 'Hace 4 min',
      pendingItems: 1,
    },
  ],
  recentRequests: MOCK_REQUESTS.slice(0, 4),
  recentEvents: MOCK_TRACEABILITY.slice(0, 4),
}
