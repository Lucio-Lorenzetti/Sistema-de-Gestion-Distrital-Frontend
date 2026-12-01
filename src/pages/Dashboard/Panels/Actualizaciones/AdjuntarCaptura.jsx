// src/pages/Dashboard/Panels/Actualizaciones/AdjuntarCaptura.jsx
//
// Adjuntar una captura (opcional) a una petición de mejora: se elige un archivo o se
// pega con Ctrl+V desde el portapapeles (útil para capturas de pantalla).
import React, { useEffect, useMemo, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { MAX_CAPTURA_MB, TIPOS_CAPTURA, validarCaptura } from '../../../../utils/capturas';

const AdjuntarCaptura = ({ archivo, onChange, error, onError, disabled = false }) => {
    const inputRef = useRef(null);

    // La vista previa es un objeto del navegador que hay que liberar al cambiar o desmontar.
    const vistaPrevia = useMemo(() => (archivo ? URL.createObjectURL(archivo) : null), [archivo]);
    useEffect(() => () => { if (vistaPrevia) URL.revokeObjectURL(vistaPrevia); }, [vistaPrevia]);

    const elegir = (nuevo) => {
        if (!nuevo) return;
        const resultado = validarCaptura(nuevo);
        if (resultado.error) {
            onError(resultado.error);
            return;
        }
        onError(null);
        onChange(resultado.archivo);
    };

    const quitar = () => {
        onChange(null);
        onError(null);
        if (inputRef.current) inputRef.current.value = '';
    };

    return (
        <div>
            <input
                ref={inputRef}
                type="file"
                accept={TIPOS_CAPTURA.join(',')}
                className="hidden"
                onChange={(e) => elegir(e.target.files?.[0])}
            />

            {!archivo ? (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-dashed border-scout-border text-scout-muted hover:text-scout-primary hover:border-scout-primary transition-colors cursor-pointer disabled:opacity-40"
                >
                    <ImagePlus size={13} /> Adjuntar una captura <span className="normal-case font-medium tracking-normal">(opcional)</span>
                </button>
            ) : (
                <div className="flex items-start gap-3 p-2 rounded-xl border border-scout-border bg-scout-bg-panel/50">
                    <img src={vistaPrevia} alt="Vista previa de la captura" className="h-16 w-24 object-cover rounded-lg border border-scout-border shrink-0" />
                    <div className="min-w-0 flex-1 py-1">
                        <p className="text-xs font-bold text-scout-ink truncate">{archivo.name || 'Captura pegada'}</p>
                        <p className="text-[11px] text-scout-muted font-medium">{Math.max(1, Math.round(archivo.size / 1024))} KB</p>
                    </div>
                    <button
                        type="button"
                        onClick={quitar}
                        disabled={disabled}
                        aria-label="Quitar la captura"
                        className="p-1.5 rounded-lg text-scout-muted hover:text-scout-accent hover:bg-scout-accent-light transition-colors cursor-pointer shrink-0"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            <p className="text-[11px] text-scout-muted font-medium mt-1.5">
                También podés pegarla con Ctrl+V dentro del cuadro de texto. JPG, PNG o WEBP, hasta {MAX_CAPTURA_MB} MB.
            </p>
            {error && <p className="text-xs font-bold text-scout-accent mt-1.5">{error}</p>}
        </div>
    );
};

export default AdjuntarCaptura;
