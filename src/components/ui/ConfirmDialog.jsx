// src/components/ui/ConfirmDialog.jsx
// Modal de confirmación centrado en la pantalla. Reemplaza al window.confirm() del
// navegador y se maneja con confirmar() de store/useConfirmStore.js. Va montado una
// sola vez en App.jsx. Mismo estilo que RechazarProgramaModal.
import React, { useEffect, useRef } from 'react';
import { AlertTriangle, HelpCircle, X } from 'lucide-react';
import { useConfirmStore } from '../../store/useConfirmStore';

const ConfirmDialog = () => {
    const abierto = useConfirmStore((state) => state.abierto);
    const opciones = useConfirmStore((state) => state.opciones);
    const responder = useConfirmStore((state) => state.responder);

    const botonCancelarRef = useRef(null);
    const botonConfirmarRef = useRef(null);
    const peligro = Boolean(opciones?.peligro);

    useEffect(() => {
        if (!abierto) return undefined;

        // En una acción destructiva el foco arranca en "Cancelar": un Enter apurado no borra nada.
        (peligro ? botonCancelarRef : botonConfirmarRef).current?.focus();

        const alTocarTecla = (e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                responder(false);
            }
        };
        document.addEventListener('keydown', alTocarTecla, true);
        return () => document.removeEventListener('keydown', alTocarTecla, true);
    }, [abierto, peligro, responder]);

    if (!abierto || !opciones) return null;

    const {
        titulo = 'Confirmar',
        mensaje,
        confirmarTexto = 'Confirmar',
        cancelarTexto = 'Cancelar',
    } = opciones;

    const Icono = peligro ? AlertTriangle : HelpCircle;

    return (
        <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 animate-in fade-in duration-200"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-titulo"
            aria-describedby="confirm-dialog-mensaje"
        >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => responder(false)} />
            <div className="relative bg-scout-bg-card w-full max-w-md rounded-[2rem] p-5 sm:p-8 shadow-2xl border border-scout-border animate-in zoom-in-95 duration-200">
                <button
                    type="button"
                    onClick={() => responder(false)}
                    aria-label="Cerrar"
                    className="absolute top-5 right-5 p-1.5 rounded-full text-scout-muted hover:text-scout-primary hover:bg-scout-bg-panel transition-colors cursor-pointer"
                >
                    <X size={16} />
                </button>

                <div className="flex items-center gap-2 mb-2 pr-8">
                    <Icono size={16} className={peligro ? 'text-scout-accent' : 'text-scout-primary'} />
                    <h2 id="confirm-dialog-titulo" className="text-sm font-black uppercase tracking-widest text-scout-ink">
                        {titulo}
                    </h2>
                </div>
                {mensaje && (
                    <p id="confirm-dialog-mensaje" className="text-sm text-scout-muted font-medium leading-relaxed">
                        {mensaje}
                    </p>
                )}

                <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                        ref={botonCancelarRef}
                        type="button"
                        onClick={() => responder(false)}
                        className="px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-scout-muted hover:text-scout-primary transition-colors cursor-pointer"
                    >
                        {cancelarTexto}
                    </button>
                    <button
                        ref={botonConfirmarRef}
                        type="button"
                        onClick={() => responder(true)}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white transition-colors cursor-pointer ${
                            peligro
                                ? 'bg-scout-accent hover:bg-scout-accent/90'
                                : 'bg-scout-primary hover:bg-scout-primary-hover'
                        }`}
                    >
                        {confirmarTexto}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
