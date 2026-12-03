import * as React from 'react'
import {
  BarChart3,
  Bell,
  ClockAlert,
  ChevronLeft,
  ChevronRight,
  FileSignature,
  GitBranch,
  Home,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Ticket,
  Users,
} from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Spotlight } from '@/components/shared/spotlight'
import { articleIcon, isMissingApprover, isOverdue } from '@/components/shared/norte'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { RicaLogo } from '@/components/ui/rica-logo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTheme } from '@/components/shared/theme-provider'
import { IS_MOCK_MODE } from '@/services/api-client'
import { supportHubService } from '@/services/support-hub.service'

export type ModuleId =
  | 'inicio'
  | 'atencion'
  | 'firmas'
  | 'solicitudes'
  | 'trazabilidad'
  | 'colaboradores'
  | 'informes'
  | 'configuracion'

export const NAV_ITEMS: { id: ModuleId; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Resumen general', icon: Home },
  { id: 'atencion', label: 'Requiere atención', icon: ClockAlert },
  { id: 'solicitudes', label: 'Solicitudes', icon: Ticket },
  { id: 'firmas', label: 'Firmas', icon: FileSignature },
  { id: 'trazabilidad', label: 'Actividad', icon: GitBranch },
  { id: 'colaboradores', label: 'Equipo de soporte', icon: Users },
  { id: 'informes', label: 'Informes', icon: BarChart3 },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
]

interface AppShellProps {
  activeModule: ModuleId
  onSelectModule: (id: ModuleId) => void
  globalSearch: string
  onGlobalSearchChange: (value: string) => void
  children: React.ReactNode
}

export function AppShell({
  activeModule,
  onSelectModule,
  onGlobalSearchChange,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [notifOpen, setNotifOpen] = React.useState(false)
  const { theme, toggleTheme } = useTheme()
  const [spotlightOpen,setSpotlightOpen] = React.useState(false)
  const [syncing,setSyncing] = React.useState(false)
  const queryClient = useQueryClient()

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => supportHubService.getNotifications(),
  })

  const attentionQuery=useQuery({queryKey:['requests'],queryFn:supportHubService.getRequests,refetchInterval:30000})
  const attentionCount=(attentionQuery.data??[]).filter(r=>isOverdue(r)||isMissingApprover(r)).length
  const unreadCount = notifications.filter((n) => !n.read).length

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSpotlightOpen(o=>!o)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleManualSync = async () => {
    setSyncing(true)
    try {
      await Promise.all([['requests'],['signatures'],['dashboard-overview'],['notifications'],['traceability'],['collaborators']].map(queryKey=>queryClient.refetchQueries({queryKey,type:'active'},{throwOnError:true})))
      toast.info(IS_MOCK_MODE?'Vista de demostración actualizada':'Datos del backend actualizados',{description:IS_MOCK_MODE?'No se consultaron sistemas externos.':'No confirma una sincronización con los sistemas de origen.'})
    } catch {toast.error('No se pudo actualizar la vista')} finally {setSyncing(false)}
  }

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar (#0033A0 corporativo) */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/15 bg-[var(--sidebar-bg)] text-[var(--sidebar-foreground)] transition-all duration-200 lg:static',
          collapsed ? 'w-[72px]' : 'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/15 px-4">
          <RicaLogo collapsed={collapsed} onDark />
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex h-7 w-7 text-white/80 hover:bg-white/15 hover:text-white"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navegación principal">
          {NAV_ITEMS.map((item,index) => {
            const Icon = item.icon
            const isActive = activeModule === item.id
            return (
              <React.Fragment key={item.id}>
              {!collapsed && (index===0||index===4||index===7) && <p className="text-[10px] tracking-widest text-white/65 px-3 pt-4 pb-1">{index===0?"ÁREA DE TRABAJO":index===4?"GESTIÓN":"PREFERENCIAS"}</p>}
              <button
                type="button"
                onClick={() => {
                  onGlobalSearchChange('')
                  onSelectModule(item.id)
                  setMobileOpen(false)
                }}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white',
                  collapsed && 'justify-center px-2'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[var(--brand-blue-secondary)] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                {!collapsed && (
                  <span className="relative z-10 truncate">{item.label}</span>
                )}
                {item.id==='atencion'&&attentionCount>0&&<span aria-label={attentionCount+' registros requieren atención'} className="relative z-10 ml-auto rounded-full bg-[#C43850] px-1.5 min-w-5 h-5 text-center leading-5 text-[11px] font-semibold text-[#FCE3E7]">{attentionCount}</span>}
              </button>
              </React.Fragment>
            )
          })}
        </nav>

        <div className="border-t border-white/15 p-3">
          {!collapsed ? (
            <div className="rounded-lg bg-white/10 p-2.5 text-xs text-white">
              <div className="flex items-center justify-between font-medium">
                <span>Soporte Técnico</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <p className="mt-0.5 text-[11px] text-white/75">
                Operaciones Rica
              </p>
            </div>
          ) : (
            <div className="flex justify-center">
              <span
                className="h-2.5 w-2.5 rounded-full bg-emerald-400"
                title="Operaciones Rica — En línea"
              />
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="liquid-glass sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-x-0 border-t-0 px-4 lg:px-6">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <button type="button" onClick={()=>setSpotlightOpen(true)} className="flex items-center gap-2 bg-[var(--background)] rounded-xl border border-[var(--border)] px-3 py-2 text-xs w-full text-left" aria-label="Buscador global"><Search size={17}/><span className="flex-1 text-[var(--text-secondary)]">Buscar en Support Hub...</span><kbd className="hidden sm:inline text-[var(--text-secondary)]">Ctrl + K</kbd></button>
          </div>

          <div className="flex items-center gap-2">
            {IS_MOCK_MODE && (
              <Badge variant="warning" className="hidden sm:inline-flex">
                Modo demostración
              </Badge>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleManualSync}
              disabled={syncing}
              className="hidden md:inline-flex"
            >
              <RefreshCw className={cn("h-3.5 w-3.5",syncing&&"motion-safe:animate-spin")} />
              <span>Sincronizar</span>
            </Button>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Centro de notificaciones"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--brand-secondary)]" />
                )}
              </Button>

              {notifOpen && (
                <div className="liquid-glass absolute right-0 mt-2 w-[min(340px,85vw)] rounded-2xl p-3 shadow-xl z-50">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      Notificaciones ({unreadCount} nuevas)
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[var(--primary)] hover:underline cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((n) => {const Icon=articleIcon(n.title+' '+n.message);return (
                      <div
                        key={n.id}
                        className={cn(
                          'norte-card p-3 text-xs',
                          'tone-'+(n.type==='error'?'red':n.type==='warning'?'amber':n.type==='success'?'green':'blue')
                        )}
                      >
                        <div className="flex items-center justify-between font-medium">
                          <span className="flex gap-2 items-center"><Icon size={17}/>{n.title}</span>
                          <span className="text-[10px] text-[var(--muted-foreground)]">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                          {n.message}
                        </p>
                      </div>
                    )})}
                  </div>
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Cambiar a modo oscuro'
                  : 'Cambiar a modo claro'
              }
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
        {spotlightOpen&&<Spotlight onClose={()=>setSpotlightOpen(false)} onSelect={(module,q)=>{onGlobalSearchChange(q);onSelectModule(module)}}/>}
      </div>
    </div>
  )
}
