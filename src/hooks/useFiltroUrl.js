// src/hooks/useFiltroUrl.js
//
// Un filtro de lista que vive en la dirección (?estado=enviado) en vez de en el estado
// del componente. Así lo puede cambiar tanto el desplegable de la tabla como una tarjeta
// de métricas (que es un enlace), el botón "atrás" funciona y el enlace se puede compartir.
//
//   const [estado, setEstado] = useFiltroUrl('estado', 'Todos', ['Todos', 'borrador', 'enviado']);
//
// Un valor que no está en `validos` (por ejemplo un enlace viejo o escrito a mano) se
// ignora y se usa `porDefecto`. Cuando el valor vuelve al de por defecto, el parámetro se
// borra de la dirección para que no quede ensuciada.
import { useSearchParams } from 'react-router-dom';

export const useFiltroUrl = (clave, porDefecto, validos) => {
    const [params, setParams] = useSearchParams();

    const crudo = params.get(clave);
    const valor = crudo !== null && validos.includes(crudo) ? crudo : porDefecto;

    const setValor = (nuevo) => {
        setParams((prev) => {
            const siguiente = new URLSearchParams(prev);
            if (nuevo === porDefecto) siguiente.delete(clave);
            else siguiente.set(clave, nuevo);
            return siguiente;
        }, { replace: true });
    };

    return [valor, setValor];
};
