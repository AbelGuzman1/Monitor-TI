import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useTheme } from '@/components/shared/theme-provider'
import { Button } from '@/components/ui/button'
import { IS_MOCK_MODE } from '@/services/api-client'

export function ConfiguracionPage() {
  const { theme, toggleTheme } = useTheme()
  const apiUrl =
    import.meta.env.VITE_API_BASE_URL || 'https://localhost:7001/api/v1'

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Configuración</h1>
        <p className="text-xs text-[var(--muted-foreground)]">
          Preferencias de interfaz y parámetros de conexión con el backend
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Apariencia</CardTitle>
          <CardDescription>
            El modo claro es el predeterminado según la identidad visual de Rica.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <span className="text-sm font-medium">
            Tema actual: {theme === 'light' ? 'Claro' : 'Oscuro'}
          </span>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            Cambiar a modo {theme === 'light' ? 'oscuro' : 'claro'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conexión con Backend (ASP.NET Core)</CardTitle>
          <CardDescription>
            Las integraciones con ZapSign y ServiceNow se gestionan exclusivamente
            desde el servidor.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
            <span className="text-[var(--muted-foreground)]">URL de API</span>
            <code className="font-mono font-medium">{apiUrl}</code>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
            <span className="text-[var(--muted-foreground)]">
              Origen de datos
            </span>
            <Badge variant={IS_MOCK_MODE ? 'warning' : 'success'}>
              {IS_MOCK_MODE ? 'Datos de prueba (Mock)' : 'API REST Oficial'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
