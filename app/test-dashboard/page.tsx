import { HRDashboard } from '@/components'

export default function TestDashboardPage() {
  console.log('TestDashboardPage rendering')
  return (
    <div style={{ padding: '20px' }}>
      <h1>Test HR Dashboard</h1>
      <p>Esta es una página de prueba para verificar que el HRDashboard funciona correctamente.</p>
      <HRDashboard />
    </div>
  )
}

export const metadata = {
  title: 'Test Dashboard'
}
