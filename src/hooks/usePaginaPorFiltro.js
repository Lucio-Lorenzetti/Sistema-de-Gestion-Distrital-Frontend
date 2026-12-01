// src/hooks/usePaginaPorFiltro.js
//
// Página actual de una tabla paginada que vuelve sola a la 1 cuando cambia el filtro,
// venga el cambio del desplegable o de afuera (una tarjeta de métricas que modifica la
// dirección). Se usa igual que useState(1): [pagina, setPagina], con setPagina(3) o
// setPagina((p) => p + 1).
//
// `filtro` es cualquier valor que identifique la combinación de filtros activa; en cuanto
// cambia, la página guardada deja de valer y se muestra la 1. Se resuelve al calcular el
// valor, sin efectos que re-rendericen.
import { useCallback, useState } from 'react';

export const usePaginaPorFiltro = (filtro) => {
    const [guardada, setGuardada] = useState({ filtro, n: 1 });
    const pagina = guardada.filtro === filtro ? guardada.n : 1;

    const setPagina = useCallback((nueva) => {
        setGuardada((prev) => {
            const base = prev.filtro === filtro ? prev.n : 1;
            return { filtro, n: typeof nueva === 'function' ? nueva(base) : nueva };
        });
    }, [filtro]);

    return [pagina, setPagina];
};
