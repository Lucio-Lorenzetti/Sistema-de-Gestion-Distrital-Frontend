// src/pages/Logueado/Programas/CrearProgramaCuatrimestre.jsx
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { confirmar } from '../../../store/useConfirmStore';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { CalendarDays, RefreshCw, Send, ArrowLeft } from 'lucide-react';
import api from '../../../api/axios';
import { mensajeDeError } from '../../../utils/mensajeDeError';
import AvisoAutoguardado from '../../../components/ui/AvisoAutoguardado';
import { leerBorrador, borrarBorrador, useAutoguardado } from '../../../hooks/useAutoguardado';
import RichTextToolbar from '../../../components/ui/RichTextToolbar';
import {
    parseFechaLocal,
    obtenerSabados,
    linea,
    agregarTextoMultilinea,
    lineasToHtml,
    sincronizarActividades,
    DISCLAIMER_PLANTILLA,
} from './plantillaPrograma';

const buildTemplateLineas = (datos, inicio, fin) => {
    const sabados = obtenerSabados(inicio, fin);
    const lineas = [];

    lineas.push(linea([{ text: DISCLAIMER_PLANTILLA.cuatrimestre, bold: false, color: '#9ca3af' }]));
    lineas.push(linea(''));

    lineas.push(linea([{ text: 'Título', bold: true }]));
    agregarTextoMultilinea(lineas, datos.titulo);
    lineas.push(linea(''));

    lineas.push(linea([{ text: 'Educadores a Cargo', bold: true }]));
    agregarTextoMultilinea(lineas, datos.educadoresACargo);
    lineas.push(linea(''));

    lineas.push(linea([{ text: 'Diagnóstico', bold: true }]));
    agregarTextoMultilinea(lineas, datos.diagnostico);
    lineas.push(linea(''));

    lineas.push(linea([{ text: 'Objetivo', bold: true }]));
    agregarTextoMultilinea(lineas, datos.objetivos);
    lineas.push(linea(''));

    lineas.push(linea([{ text: 'SÁBADOS/FECHAS', bold: true }]));
    if (sabados.length > 0) {
        sabados.forEach((f, i) => {
            lineas.push([
                { text: f, bold: true },
                { text: ` - Actividad ${i + 1}/`, bold: false },
                { text: 'Título X', bold: false, actividadRef: i + 1 },
            ]);
        });
    } else {
        lineas.push(linea('(Seleccioná fecha de inicio y fecha de fin para generar los sábados automáticamente)'));
    }
    lineas.push(linea(''));

    lineas.push(linea([{ text: 'ANEXOS', bold: true }]));
    if (sabados.length > 0) {
        sabados.forEach((f, i) => {
            lineas.push(linea([
                { text: `Anexo ${i + 1}/`, bold: true },
                { text: 'Título X', bold: true, actividadRef: i + 1 },
                { text: ':', bold: true },
            ]));
            lineas.push(linea('Objetivo de la Actividad: . . .'));
            lineas.push(linea('Desarrollo de la actividad: . . .'));
            lineas.push(linea('Responsables: . . .'));
            lineas.push(linea('Área de crecimiento: . . .'));
            lineas.push(linea(''));
        });
    } else {
        lineas.push(linea([
            { text: 'Anexo 1/', bold: true },
            { text: 'Título X', bold: true, actividadRef: 1 },
            { text: ':', bold: true },
        ]));
        lineas.push(linea('Objetivo de la Actividad: . . .'));
        lineas.push(linea('Desarrollo de la actividad: . . .'));
        lineas.push(linea('Responsables: . . .'));
        lineas.push(linea('Área de crecimiento: . . .'));
    }

    return lineas;
};

const CrearProgramaCuatrimestre = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const datosPasoUno = location.state;
    const contenidoRef = useRef(null);

    const [borrador] = useState(() => leerBorrador('programa-cuatrimestre'));
    const [fechaInicio, setFechaInicio] = useState(borrador?.datos.fechaInicio ?? '');
    const [fechaFin, setFechaFin] = useState(borrador?.datos.fechaFin ?? '');
    const [contenidoHtml, setContenidoHtml] = useState(borrador?.datos.contenidoHtml ?? '');
    const [contenidoVacio, setContenidoVacio] = useState(!borrador?.datos.contenidoHtml);
    const [error, setError] = useState(null);
    const aviso = useAutoguardado({
        clave: 'programa-cuatrimestre',
        datos: { fechaInicio, fechaFin, contenidoHtml },
        borrador,
        tieneContenido: (d) => Boolean(d.fechaInicio || d.fechaFin || d.contenidoHtml.replace(/<[^>]*>/g, '').trim()),
    });

    // El contenido es un editor (contentEditable) sin estado propio: se espeja en
    // `contenidoHtml` para poder autoguardarlo, y al abrir se vuelve a inyectar.
    useEffect(() => {
        if (contenidoRef.current && borrador?.datos.contenidoHtml) {
            contenidoRef.current.innerHTML = borrador.datos.contenidoHtml;
        }
    }, [borrador]);

    const sabadosCount = useMemo(() => {
        const inicio = parseFechaLocal(fechaInicio);
        const fin = parseFechaLocal(fechaFin);
        return obtenerSabados(inicio, fin).length;
    }, [fechaInicio, fechaFin]);

    if (!datosPasoUno?.titulo) {
        return (
            <div className="h-full w-full flex flex-col items-center justify-center gap-4 bg-scout-bg-panel p-10 text-center">
                <p className="text-sm font-bold text-scout-muted uppercase tracking-tight">
                    Te faltó completar el primer paso.
                </p>
                <Link
                    to="/gestion-programas/crear"
                    className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-scout-primary hover:text-scout-primary-hover transition-colors"
                >
                    <ArrowLeft size={14} /> Volver a Crear Programa
                </Link>
            </div>
        );
    }

    const handleGenerarPlantilla = async () => {
        const inicio = parseFechaLocal(fechaInicio);
        const fin = parseFechaLocal(fechaFin);

        if (!inicio || !fin) {
            setError('Elegí fecha de inicio y fecha de fin antes de generar la plantilla.');
            return;
        }
        if (inicio > fin) {
            setError('La fecha de inicio no puede ser posterior a la fecha de fin.');
            return;
        }

        const hayContenido = contenidoRef.current?.innerText?.trim();
        if (hayContenido && !(await confirmar({
            titulo: 'Reemplazar contenido',
            mensaje: 'Esto va a reemplazar el contenido que ya escribiste.',
            confirmarTexto: 'Reemplazar',
            peligro: true,
        }))) {
            return;
        }

        setError(null);
        const lineas = buildTemplateLineas(datosPasoUno, inicio, fin);
        if (contenidoRef.current) {
            contenidoRef.current.innerHTML = lineasToHtml(lineas);
            setContenidoHtml(contenidoRef.current.innerHTML);
        }
        setContenidoVacio(false);
    };

    const handleContenidoInput = () => {
        const texto = contenidoRef.current?.innerText ?? '';
        setContenidoVacio(texto.trim().length === 0);
        sincronizarActividades(contenidoRef.current);
        setContenidoHtml(contenidoRef.current?.innerHTML ?? '');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!fechaInicio || !fechaFin) {
            setError('Completá fecha de inicio y fecha de fin.');
            return;
        }

        const contenidoTexto = contenidoRef.current?.innerText?.trim() ?? '';
        if (!contenidoTexto) {
            setError('Generá o escribí el contenido del programa antes de crear.');
            return;
        }

        setError(null);

        const contenidoHtmlActual = contenidoRef.current.innerHTML;
        const payload = {
            ...datosPasoUno,
            tipo: 'cuatrimestre',
            fechaInicio,
            fecha_inicio: fechaInicio,
            fechaFin,
            fecha_fin: fechaFin,
            educadores_a_cargo: datosPasoUno.educadoresACargo,
            contenidoHtml: contenidoHtmlActual,
            contenido_html: contenidoHtmlActual,
        };

        try {
            const response = await api.post('/programas', payload);

            if (response.status === 201 || response.status === 200) {
                aviso.limpiar();
                borrarBorrador('programa-paso1');
                navigate('/gestion-programas');
            }
        } catch (err) {
            console.error('Error al guardar el programa:', err);
            const errorMsg = mensajeDeError(err, 'Ocurrió un error al guardar el programa.');
            setError(errorMsg);
        }
    };

    return (
        <div className="min-h-full lg:h-full w-full flex flex-col bg-scout-bg-panel font-sans selection:bg-scout-primary selection:text-white p-4 sm:p-6 md:p-10 lg:overflow-hidden text-left">
            <div
                className="bg-scout-bg-panel text-left relative flex flex-col lg:h-full lg:overflow-hidden p-0 sm:p-4"
            >
                <div className="border-b border-scout-border pb-4 shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-scout-muted block mb-0.5">
                        Panel de Control Privado • Gestión de Programas
                    </span>
                    <h1 className="text-xl md:text-2xl font-black text-scout-primary tracking-tight uppercase">
                        Programa de Cuatrimestre
                    </h1>
                    <p className="text-[10px] font-bold text-scout-muted uppercase tracking-widest mt-1">
                        {datosPasoUno.titulo}
                    </p>
                </div>

                <AvisoAutoguardado {...aviso} />

                {error && (
                    <div className="mb-4 mt-4 px-5 py-4 bg-scout-accent-light border border-scout-accent/20 rounded-2xl text-xs font-bold text-scout-accent uppercase tracking-wide shrink-0">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="flex-1 bg-scout-bg-card rounded-[2rem] border border-scout-border p-5 sm:p-8 shadow-sm flex flex-col min-h-0 overflow-y-auto mt-6"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 shrink-0">
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-scout-muted mb-2 block">
                                Fecha de Inicio
                            </label>
                            <div className="relative">
                                <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-scout-muted pointer-events-none" />
                                <input
                                    type="date"
                                    value={fechaInicio}
                                    onChange={(e) => setFechaInicio(e.target.value)}
                                    required
                                    className="w-full border border-scout-border rounded-xl p-3 pl-10 text-sm bg-scout-bg-panel/50 text-scout-ink font-medium focus:outline-none focus:border-scout-primary transition-colors"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-scout-muted mb-2 block">
                                Fecha de Fin
                            </label>
                            <div className="relative">
                                <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-scout-muted pointer-events-none" />
                                <input
                                    type="date"
                                    value={fechaFin}
                                    onChange={(e) => setFechaFin(e.target.value)}
                                    required
                                    className="w-full border border-scout-border rounded-xl p-3 pl-10 text-sm bg-scout-bg-panel/50 text-scout-ink font-medium focus:outline-none focus:border-scout-primary transition-colors"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-6 mb-2 shrink-0 flex-wrap gap-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-scout-muted block">
                            Contenido del Programa {sabadosCount > 0 && `— ${sabadosCount} sábado${sabadosCount > 1 ? 's' : ''} en el rango`}
                        </label>
                        <button
                            type="button"
                            onClick={handleGenerarPlantilla}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-scout-primary text-scout-primary hover:bg-scout-primary hover:text-white transition-colors cursor-pointer"
                        >
                            <RefreshCw size={12} /> Generar plantilla con estas fechas
                        </button>
                    </div>

                    {contenidoVacio && (
                        <p className="text-xs text-scout-muted italic mb-2">
                            Vacío — tocá "Generar plantilla" o escribí libremente acá abajo.
                        </p>
                    )}

                    <RichTextToolbar />

                    <div
                        ref={contenidoRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={handleContenidoInput}
                        className="w-full border border-scout-border rounded-xl p-4 text-sm bg-scout-bg-panel/50 text-scout-ink font-normal focus:outline-none focus:border-scout-primary transition-colors mb-4 shrink-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                        style={{ minHeight: 280 }}
                    />

                    <div className="mt-8 pt-6 border-t border-scout-border flex flex-wrap items-center justify-end gap-4 shrink-0">
                        <Link
                            to="/gestion-programas/crear"
                            className="px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-scout-muted hover:text-scout-primary transition-colors"
                        >
                            Volver
                        </Link>

                        <button
                            type="submit"
                            className="px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-md hover:shadow-lg cursor-pointer bg-scout-primary hover:bg-scout-primary-hover text-white"
                        >
                            Crear Programa <Send size={14} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrearProgramaCuatrimestre;
