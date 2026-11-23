// src/store/useConfirmStore.js
//
// Confirmaciones propias del sitio, en lugar del window.confirm() del navegador.
// Se usan igual que aquél, pero con await:
//
//   if (!(await confirmar({ titulo: 'Eliminar curso', mensaje: '¿Eliminar este curso?', peligro: true }))) return;
//
// confirmar() devuelve una promesa que resuelve true (aceptó) o false (canceló,
// cerró con la X, tocó afuera o apretó Esc). El diálogo se dibuja una sola vez,
// con <ConfirmDialog /> en App.jsx.
import { create } from 'zustand';

export const useConfirmStore = create((set, get) => ({
    abierto: false,
    opciones: null,
    resolver: null,

    // Cierra el diálogo y le entrega el resultado a quien lo pidió.
    responder: (resultado) => {
        const { resolver } = get();
        set({ abierto: false, opciones: null, resolver: null });
        resolver?.(resultado);
    },
}));

/**
 * @param {object} opciones
 * @param {string} opciones.titulo           Encabezado corto (ej. "Eliminar curso").
 * @param {string} opciones.mensaje          Qué va a pasar, en una o dos frases.
 * @param {string} [opciones.confirmarTexto] Texto del botón de aceptar ("Confirmar" por defecto).
 * @param {string} [opciones.cancelarTexto]  Texto del botón de cancelar ("Cancelar" por defecto).
 * @param {boolean} [opciones.peligro]       Acción destructiva: botón rojo y foco en "Cancelar".
 * @returns {Promise<boolean>}
 */
export const confirmar = (opciones) => new Promise((resolve) => {
    // Si ya había una confirmación abierta, se da por cancelada.
    useConfirmStore.getState().resolver?.(false);
    useConfirmStore.setState({ abierto: true, opciones, resolver: resolve });
});
