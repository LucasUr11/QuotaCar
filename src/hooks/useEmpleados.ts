import { useEffect, useState } from 'react'
import { obtenerEmpleados } from '../data/empleados'
import type { Empleado } from '../types'

export function useEmpleados(): Empleado[] {
  const [empleados, setEmpleados] = useState<Empleado[]>([])

  useEffect(() => {
    void obtenerEmpleados().then(setEmpleados).catch((e) => {
      console.error('No se pudieron cargar los empleados', e)
      setEmpleados([])
    })
  }, [])

  return empleados
}