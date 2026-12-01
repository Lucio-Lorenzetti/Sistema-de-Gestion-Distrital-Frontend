import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const BASE = 'rounded-[2rem] border-l-4 border border-scout-border shadow-sm flex flex-col justify-between h-30 bg-scout-bg-card p-6';

// Tarjeta de métrica. Con `to` es un enlace a la lista que cuenta (ya filtrada, por ejemplo
// "/gestion-programas?estado=enviado"): todas las métricas del sistema funcionan igual.
//  - Si la tarjeta está en la misma pantalla que su lista, solo cambia el filtro (y baja a
//    la tabla en el celular); si no, navega a esa pantalla.
//  - Se resalta cuando su filtro está aplicado, y tocarla de nuevo lo quita.
const MetricCard = ({ icon, title, value, sub, color, to }) => {
  const location = useLocation();

  const cuerpo = (
    <>
      <div className="flex justify-between items-start">
        <span className="text-[9px] font-black uppercase tracking-widest text-scout-muted max-w-[80%] text-left">{title}</span>
        <div className="text-scout-primary opacity-20">{icon}</div>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="text-left min-w-0">
          <p className="text-2xl font-black tracking-tight uppercase leading-none mb-1 text-scout-ink">{value}</p>
          <p className="text-[10px] text-scout-muted font-medium">{sub}</p>
        </div>
        {to && (
          <ChevronRight
            size={18}
            aria-hidden="true"
            className="shrink-0 text-scout-muted/60 group-hover:text-scout-primary group-hover:translate-x-0.5 transition"
          />
        )}
      </div>
    </>
  );

  if (!to) {
    return <div className={`${BASE} ${color}`}>{cuerpo}</div>;
  }

  const destino = new URL(to, 'http://sistema.local');
  const filtros = [...destino.searchParams];
  const mismaPantalla = destino.pathname === location.pathname;
  const actuales = new URLSearchParams(location.search);
  const activa = mismaPantalla && filtros.length > 0 && filtros.every(([clave, valor]) => actuales.get(clave) === valor);

  // Tocar de nuevo una tarjeta activa quita su filtro y deja los demás.
  let hacia = destino.pathname + destino.search;
  if (activa) {
    const restantes = new URLSearchParams(location.search);
    filtros.forEach(([clave]) => restantes.delete(clave));
    const texto = restantes.toString();
    hacia = destino.pathname + (texto ? `?${texto}` : '');
  }

  const alTocar = () => {
    if (mismaPantalla) {
      document.getElementById('listado')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Link
      to={hacia}
      onClick={alTocar}
      aria-current={activa ? 'true' : undefined}
      className={`${BASE} ${color} group cursor-pointer transition duration-200 hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-scout-primary ${
        activa ? 'ring-2 ring-scout-primary bg-scout-primary/5' : ''
      }`}
    >
      {cuerpo}
    </Link>
  );
};

export default MetricCard;
