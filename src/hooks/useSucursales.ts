import { useEffect, useState } from "react";
import { obtenerSucursales } from "../data/sucursales";
import type { Sucursal } from "../types";

export function useSucursales(): Sucursal[] {
    const [sucursales, setSucursales] = useState<Sucursal[]>([])

    useEffect(() =>{
        obtenerSucursales()
            .then(setSucursales)
            .catch((e) => {
                console.error('No se pudieron cargar las sucursales', e)
                setSucursales([])
            })
    }, [])

    return sucursales
}