// src/utils/capturas.js
//
// Reglas y ayudas para adjuntar una captura (imagen) a una petición de mejora.
// El componente que las usa está en pages/Dashboard/Panels/Actualizaciones/AdjuntarCaptura.jsx.

export const TIPOS_CAPTURA = ['image/jpeg', 'image/png', 'image/webp'];

// Vercel corta los pedidos de más de ~4,5 MB: el tope es 4 MB, igual que en el servidor.
export const MAX_CAPTURA_MB = 4;

// Valida un archivo y devuelve { archivo } o { error } con un mensaje listo para mostrar.
export const validarCaptura = (archivo) => {
    if (!TIPOS_CAPTURA.includes(archivo.type)) {
        return { error: 'La captura tiene que ser una imagen JPG, PNG o WEBP.' };
    }
    if (archivo.size > MAX_CAPTURA_MB * 1024 * 1024) {
        return { error: `La captura es demasiado pesada (máximo ${MAX_CAPTURA_MB} MB). Probá con una más liviana.` };
    }
    return { archivo };
};

// Para usar en el onPaste de un campo de texto: devuelve la imagen pegada, o null si lo
// pegado era solo texto (en cuyo caso el navegador sigue pegando el texto como siempre).
export const imagenPegada = (evento) => {
    const item = [...(evento.clipboardData?.items ?? [])].find((i) => i.kind === 'file' && i.type.startsWith('image/'));
    return item?.getAsFile() ?? null;
};
