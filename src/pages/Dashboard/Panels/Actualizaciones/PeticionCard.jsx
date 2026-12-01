// src/pages/Dashboard/Panels/Actualizaciones/PeticionCard.jsx
import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import EstadoBadge from '../../../../components/ui/EstadoBadge';
import { ESTADO_LABELS, PRIORIDAD_LABELS } from './useFeatureRequests';

const formatearFecha = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const PeticionCard = ({ peticion, children, editorPrioridad }) => {
    const [ampliada, setAmpliada] = useState(false);

    useEffect(() => {
        if (!ampliada) return;
        const cerrar = (e) => { if (e.key === 'Escape') setAmpliada(false); };
        window.addEventListener('keydown', cerrar);
        return () => window.removeEventListener('keydown', cerrar);
    }, [ampliada]);

    return (
    <div className="bg-scout-bg-card rounded-2xl border border-scout-border p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-1.5 flex-wrap">
                <EstadoBadge estado={ESTADO_LABELS[peticion.estado] ?? peticion.estado} />
                {peticion.prioridad && <EstadoBadge estado={PRIORIDAD_LABELS[peticion.prioridad] ?? peticion.prioridad} />}
            </div>
            <span className="text-[10px] font-bold text-scout-muted uppercase tracking-wide shrink-0">
                {formatearFecha(peticion.created_at)}
            </span>
        </div>
        <p className="text-sm text-scout-ink font-medium leading-relaxed whitespace-pre-wrap">{peticion.contenido}</p>
        {peticion.imagen_url && (
            <button
                type="button"
                onClick={() => setAmpliada(true)}
                className="mt-3 block w-full rounded-xl overflow-hidden border border-scout-border cursor-zoom-in"
                aria-label="Ampliar la captura"
            >
                <img src={peticion.imagen_url} alt="Captura adjunta a la petición" loading="lazy" className="w-full max-h-48 object-cover object-top" />
            </button>
        )}
        <p className="text-[10px] font-bold text-scout-muted uppercase tracking-widest mt-3">
            {peticion.autor?.nombre_visible ?? peticion.autor?.name ?? 'Usuario eliminado'}
        </p>
        {editorPrioridad && <div className="mt-3">{editorPrioridad}</div>}
        {children && <div className="flex items-center gap-2 mt-4 flex-wrap">{children}</div>}

        {ampliada && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10">
                <div className="absolute inset-0 bg-scout-scrim/80 backdrop-blur-sm" onClick={() => setAmpliada(false)} />
                <img src={peticion.imagen_url} alt="Captura adjunta a la petición" className="relative max-w-full max-h-full rounded-2xl shadow-2xl" />
                <button
                    type="button"
                    onClick={() => setAmpliada(false)}
                    aria-label="Cerrar"
                    className="absolute top-4 right-4 z-10 p-2 bg-scout-primary text-white rounded-full hover:scale-110 transition-transform cursor-pointer"
                >
                    <X size={20} />
                </button>
            </div>
        )}
    </div>
    );
};

export default PeticionCard;
