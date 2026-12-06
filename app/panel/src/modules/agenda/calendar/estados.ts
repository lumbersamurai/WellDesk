export const ESTADOS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendiente', color: '#d97706' },
  confirmed: { label: 'Confirmada', color: '#2563eb' },
  completed: { label: 'Completada', color: '#166534' },
  cancelled: { label: 'Cancelada', color: '#9ca3af' },
  no_show: { label: 'No asistió', color: '#7c3aed' },
}

export const COLOR_DESCONOCIDO = '#6b7280'