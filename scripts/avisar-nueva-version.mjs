// scripts/avisar-nueva-version.mjs
//
// Corre al final de `npm run build` (ver "build" en package.json). Le avisa al
// backend la versión que se acaba de construir, y el backend manda un mail al
// Director y a los Developer si esa versión es nueva (ver AvisoNuevaVersion en el
// backend). Si la versión no cambió desde el último deploy, no pasa nada.
//
// Solo actúa en el build de producción de Vercel: en local y en los previews se
// salta. Y nunca rompe el build: si algo falla, lo cuenta en el log y termina bien,
// porque un mail que no salió no justifica un sitio sin desplegar.
//
// Variables de entorno (en Vercel, entorno Production):
//   AVISO_VERSION_SECRET  el mismo secreto que tiene el backend. Sin prefijo VITE_,
//                         para que Vite no lo meta en el bundle que ve el público.
//   VITE_API_URL          URL del backend, con /api (ya existe: la usa el sitio).
import { APP_VERSION } from '../src/version.js';
import { CHANGELOG } from '../src/changelog.js';

const INTENTOS = 3;
const ESPERA_ENTRE_INTENTOS_MS = 5_000;
// El backend es una función serverless: el primer pedido tras un rato sin uso es más lento.
const TIMEOUT_POR_INTENTO_MS = 60_000;

const log = (mensaje) => console.log(`[aviso de versión] ${mensaje}`);
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
    if (process.env.VERCEL_ENV !== 'production') {
        log('No es un build de producción de Vercel: se omite.');
        return;
    }

    const secreto = process.env.AVISO_VERSION_SECRET;
    const apiUrl = process.env.VITE_API_URL;
    if (!secreto || !apiUrl) {
        log('Falta AVISO_VERSION_SECRET o VITE_API_URL en el entorno: no se avisa la versión.');
        return;
    }

    const titulo = CHANGELOG.find((entrada) => entrada.version === APP_VERSION)?.titulo ?? null;
    const url = `${apiUrl.replace(/\/+$/, '')}/sistema/nueva-version`;

    for (let intento = 1; intento <= INTENTOS; intento += 1) {
        try {
            const respuesta = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Aviso-Secret': secreto,
                },
                body: JSON.stringify({ version: APP_VERSION, titulo }),
                signal: AbortSignal.timeout(TIMEOUT_POR_INTENTO_MS),
            });

            if (respuesta.ok) {
                const { avisado } = await respuesta.json();
                log(avisado
                    ? `Se avisó por mail la versión v${APP_VERSION}.`
                    : `La versión v${APP_VERSION} no se avisó: ya estaba avisada o no es más nueva que la última.`);
                return;
            }

            // Un 4xx (secreto mal cargado, versión inválida) no mejora reintentando.
            if (respuesta.status >= 400 && respuesta.status < 500) {
                log(`El backend rechazó el aviso (HTTP ${respuesta.status}). Revisá que AVISO_VERSION_SECRET sea igual en los dos proyectos de Vercel (frontend y backend) y que el backend se haya redesplegado después de cargarla.`);
                return;
            }

            log(`Intento ${intento}/${INTENTOS}: el backend respondió HTTP ${respuesta.status}.`);
        } catch (error) {
            log(`Intento ${intento}/${INTENTOS} fallido: ${error.message}`);
        }

        if (intento < INTENTOS) await esperar(ESPERA_ENTRE_INTENTOS_MS);
    }

    log('No se pudo avisar la versión. El deploy sigue igual.');
}

main().catch((error) => log(`Error inesperado, el deploy sigue igual: ${error.message}`));
