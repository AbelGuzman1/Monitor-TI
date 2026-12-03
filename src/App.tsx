import * as React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Toaster } from 'sonner'
import { ThemeProvider } from '@/components/shared/theme-provider'
import { AppShell, type ModuleId } from '@/components/layout/app-shell'
import { InicioPage } from '@/modules/inicio/inicio-page'
import { FirmasPage } from '@/modules/firmas/firmas-page'
import { SolicitudesPage } from '@/modules/solicitudes/solicitudes-page'
import { TrazabilidadPage } from '@/modules/trazabilidad/trazabilidad-page'
import { ColaboradoresPage } from '@/modules/colaboradores/colaboradores-page'
import { InformesPage } from '@/modules/informes/informes-page'
import { ConfiguracionPage } from '@/modules/configuracion/configuracion-page'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export function App() {
  const [activeModule, setActiveModule] = React.useState<ModuleId>('inicio')
  const [globalSearch, setGlobalSearch] = React.useState('')

  const renderModule = () => {
    switch (activeModule) {
      case 'inicio':
        return <InicioPage onNavigate={setActiveModule} />
      case 'atencion':
        return <SolicitudesPage globalSearch={globalSearch} initialFilter="attention" />
      case 'firmas':
        return <FirmasPage globalSearch={globalSearch} />
      case 'solicitudes':
        return <SolicitudesPage globalSearch={globalSearch} />
      case 'trazabilidad':
        return <TrazabilidadPage globalSearch={globalSearch} />
      case 'colaboradores':
        return <ColaboradoresPage globalSearch={globalSearch} />
      case 'informes':
        return <InformesPage />
      case 'configuracion':
        return <ConfiguracionPage />
    }
  }

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AppShell
            activeModule={activeModule}
            onSelectModule={setActiveModule}
            globalSearch={globalSearch}
            onGlobalSearchChange={setGlobalSearch}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                {renderModule()}
              </motion.div>
            </AnimatePresence>
          </AppShell>
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  )
}

export default App
