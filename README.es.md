# Cuaderno de errores de cuatro materias

<!-- locale-links:start -->
[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md)
<!-- locale-links:end -->

> **Guía del sitio actual** — Herramienta de estudio de cuatro materias. El registro, el inicio de sesión y la sincronización en la nube de cuentas aún no están abiertos. Puede estudiar sin cuenta. El banco contiene 15 010 ejercicios y 118 plantillas; la cobertura completa en diez idiomas sigue en desarrollo.

## Inicio rápido

1. **[https://lanzaihua.github.io](https://lanzaihua.github.io)** — Abra el sitio en línea. GitHub Pages se publica desde la rama principal mediante Actions. Para ejecutarlo localmente, use `npm run build` y abra `dist/index.html`.
2. Elija una materia y añada un error manualmente o utilice la introducción asistida por IA.
3. Resuelva el ejercicio primero y compare la solución estándar, la explicación detallada y la plantilla. Practique ejercicios análogos del banco.

Historial de versiones: [Release](https://github.com/lanzaihua/lanzaihua.github.io/releases/tag/v2027.01.02) · [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip).

Esta edición conserva la única versión diaria v2027.01.02 e incluye los cambios siguientes del 2027-01-02. La hora de publicación, las descargas y las sumas de comprobación constan en el registro real de GitHub Release. La compilación del sitio figura en la insignia anterior. La guía detallada se genera a partir de este README y se abre dentro del sitio.

| Para | Contenido | Almacenamiento |
|---|---|---|
| Álgebra, análisis, geometría analítica y economía universitarios: revisión de errores y preparación de exámenes | **118** plantillas de solución · **8350** ejercicios de tipo examen (100 complementarios de economía) + **1876** ejercicios de manual + **4784** ejercicios de recopilaciones · cuaderno unificado | IndexedDB por defecto; exportación/importación de copias JSON |

## Cuatro materias

| Materia | Temas principales | Plantillas | Banco de ejercicios |
|---|---|---:|---:|
| Álgebra superior | Determinantes, matrices, sistemas lineales, espacios vectoriales, transformaciones lineales, valores propios, formas cuadráticas, espacios euclídeos | 52 | 2429 |
| Análisis matemático | Límites, continuidad, derivadas, integrales, series, cálculo multivariable, integrales de línea y superficie | 29 | 8352 |
| Geometría analítica | Vectores y coordenadas, planos y rectas espaciales, superficies cilíndricas, cónicas y de revolución, cónicas y cuádricas | 13 | 1241 |
| Economía occidental | Oferta y demanda, elasticidad, consumidores, productores, costes, estructura de mercado, fallos de mercado, PIB, IS–LM, AD–AS, desempleo, inflación, crecimiento | 24 | 2988 |
| **Total** | | **118** | **15010** |

Cada materia tiene su propio cuaderno, numeración, capítulos, plantillas y banco de ejercicios.

## Funciones

### Registro de errores

- Cada cuaderno tiene identificadores únicos, por ejemplo <code>A-001</code> en álgebra, <code>M-001</code> en análisis, <code>G-001</code> en geometría y <code>E-001</code> en economía.
- Registre el enunciado original, la solución para examen, el análisis detallado, la respuesta, la plantilla, el capítulo, los conceptos clave, la dificultad y la causa del error.
- El estado de dominio actualiza las estadísticas de inicio y de la materia.
- Filtre por palabra clave, capítulo, causa, plantilla, dificultad o estado. Edite, elimine o despliegue las fichas para leerlas.

### Plantillas y banco de ejercicios

- Explore 118 plantillas por materia y capítulo. Acceda directamente desde el índice de capítulos.
- Cada plantilla ofrece pistas para reconocer el problema, el método preferente, un esquema de pasos y fallos habituales.
- Consulte 8350 ejercicios de tipo prueba de acceso (incluidos 100 complementarios de economía), 1876 ejercicios de manuales y 4784 de colecciones. Despliegue cada uno para ver solución modelo, análisis, respuesta, pasos clave y errores frecuentes.
- Copie el código Markdown o cree enlaces de solo lectura para plantillas, ejercicios y errores.
- El lienzo común admite puntos, segmentos, rectas, círculos, polígonos, vectores, funciones, curvas paramétricas, cónicas, regiones y texto. Añada figuras a enunciados, soluciones, análisis, errores, pruebas, exámenes y enlaces compartidos. DOCX incorpora archivos PNG. Las 8350 preguntas básicas siguen una cuota por capítulo y nivel de 1 a 5★ de 10 objetivas, 10 para completar y 10 de desarrollo. La base incluye 100 complementarias de economía. Los 1876 ejercicios de manual y los 4784 de colecciones quedan fuera de la cuota.
- Los ejercicios de análisis de los capítulos 1 a 23 proceden de imágenes de páginas. La colección de Demidóvich contiene 3861 problemas con numeración original, 273/820 del tomo 1 y todos los recuperables de los tomos 2 a 6. Los del manual de álgebra se vinculan a su número. Las guías de estudio y selecciones incluyen los ejercicios recuperables. Consulte la [matriz de cobertura](docs/audit/BANK-INGEST-COVERAGE.md) por fuente.

### Cuaderno unificado

- **Cuadernos manuscritos** con lápices, resaltadores, gomas, rectas, lazo, 10 tipos de papel, varias páginas, texto e imágenes.
- **Notas de conocimientos** con Markdown, <code>[[enlaces]]</code>, enlaces inversos, etiquetas, búsqueda de texto completo y grafo de relaciones.
- **Búsqueda común** en Todo, Cuadernos y Notas de conocimientos.
- **Escaneo inteligente** con recorte automático, filtros, giro, escaneo continuo multipágina, OCR y exportación PDF tras guardar.
- **Transferencias** para convertir imágenes y PDF en páginas, exportar PNG/PDF e incluir los datos en copias JSON.

### Entrada asistida por IA

Configure un modelo e introduzca el enunciado o suba su imagen para obtener juntos una solución de examen, una explicación detallada, la respuesta, cuatro apartados de plantilla y de 1 a 2 variantes.

- Los ajustes ofrecen interfaces compatibles con OpenAI, DeepSeek (incluida la configuración antigua de Harness), Claude, Gemini, Grok, Qwen y Moonshot Kimi. La disponibilidad depende de los permisos, la región y la conexión.
- Con el diagnóstico opcional, el modelo identifica primero el paso incorrecto, la dificultad de fondo, la corrección y la prevención y después presenta la solución modelo.
- DeepSeek indica los horarios punta oficiales de días laborables de 09:00 a 12:00 y de 14:00 a 18:00. Fines de semana y festivos oficiales son íntegramente horas valle.
- En horas punta, deje preguntas e imágenes en espera local para enviarlas en horas valle.
- Los nuevos errores pueden entrar en la cola de completado local; la cola se conserva al cerrar la página y continúa al abrirla de nuevo.



### Repaso final

- En Estadísticas de estudio, abra una materia por causa de error o capítulo y elija «Volver a practicar» para trabajar los resultados filtrados. El progreso se limita a la ronda actual. Las validaciones diarias pertenecen al plan de repaso.
- El repaso pregunta a pregunta muestra el enunciado y las figuras originales. Escriba la respuesta o el razonamiento antes de desplegar la explicación. Compare este intento, el error original y la solución modelo. Evalúese según la próxima fecha de repaso de cada nivel. Los borradores se mantienen durante la ronda.
- El plan, la creación de pruebas y los simulacros tienen accesos distintos. Los capítulos y fechas de examen determinan conceptos diarios, apartados del manual, todas las plantillas de respuesta, ejemplos con soluciones modelo, plantillas, análisis y fallos habituales, además de ayudas de memoria y consejos de examen.
- Con la IA configurada, Personalizar con IA reorganiza las unidades según capítulos, fecha y duración. El banco local valida capítulos, plantillas e identificadores. Si falla o vence el plazo, se mantiene el plan local. Puede recuperarlo con un clic.
- Añada errores y preguntas del banco a los materiales. Elija pruebas por duración y capítulos. El reparto inteligente limita las preguntas objetivas a 7 puntos, pondera el desarrollo por dificultad y suma 100. Puede ajustar los puntos a mano.
- Edite preguntas, respuestas y puntos en línea. Reordene, añada o retire preguntas.
- Markdown + LaTeX muestra los errores detectados en la corrección por IA, pasos clave, fallos frecuentes y respuestas propias. Al guardar errores se conservan opciones, selecciones incorrectas, respuestas y dificultades sin exponer $$...$$ sin interpretar. La escritura a mano acompaña a la pregunta como PNG con fondo blanco para transcribir antes de corregir. Los pasajes no reconocidos se evalúan con prudencia.
- Exporte DOCX o abra Imprimir para guardar un PDF.

### Normas de redacción

- **Contenido académico** — Enunciados, demostraciones, soluciones, análisis, plantillas y conceptos usan prosa formal, precisa y sobria. Siga manuales y revistas de la lengua de destino. Evite jerga coloquial, expresiones jocosas, exclamaciones y emojis.
- **Bienvenida, recordatorios y preguntas** — Diríjase al lector de manera cercana y concreta en instrucciones, confirmaciones y estados vacíos. Evite órdenes, reproches y promesas exageradas.
- La traducción de la interfaz y la generación de IA siguen las mismas pautas de tono; la caché de traducción es v11.

### Datos, copias e idiomas

- Sin sincronización autoalojada, los datos permanecen en este navegador; exporte una copia antes de cambiar de dispositivo o borrar datos del sitio. Los enlaces largos y cortos son independientes de las cuentas; quien tenga un enlace público puede leer lo compartido. Configure su proveedor y claves de IA, que pueden generar cargos; compruebe las respuestas. Las claves en la nube, papelera de cuentas y textos jurídicos relacionados no están abiertos.
- Las copias JSON incluyen por defecto errores del usuario, plantillas y preguntas personalizadas, notas y ajustes. La página proporciona 15010 preguntas y 118 plantillas integradas. Se excluyen de las copias y la importación no puede revertirlas. Fusione o sustituya los datos personales.
- Las copias en el idioma actual pretraducen el contenido según la configuración existente y exportan archivos .json.gz comprimidos.
- El chino simplificado está integrado y el tradicional parcialmente. Los otros ocho idiomas requieren configurar IA para generar y almacenar traducciones en caché; sin IA el chino simplificado sigue disponible. La selección de idioma se conserva; interfaz, banco, guía, notas y diálogos comparten la caché v11.
- La guía detallada integrada, el README y las notas de versión incorporan diez idiomas seleccionables de forma independiente sin IA. Los elementos de notificación que coinciden exactamente con las notas utilizan las mismas traducciones. La cobertura de diez idiomas de otras pantallas, preguntas, conceptos y contenidos del usuario aún no está completa.

- GitHub Pages requiere conexión en la primera visita. IndexedDB guarda en caché los ejercicios por materia, los actualiza al cambiar de compilación y puede reutilizar la caché anterior sin conexión. Los skills de manuales se descargan cuando la búsqueda de conceptos o la IA necesitan por primera vez su contenido. La edición de archivo único los incluye.

## Interfaz

<p align="center"><sub>Resumen · Cuaderno · Plantillas · Normas</sub></p>

<table>
<tr>
<td width="50%"><img src="assets/v2/20261127-overview.png" alt="Resumen" width="100%"><br><sub><b>Resumen</b> · Capítulos, dominio y causas de error</sub></td>
<td width="50%"><img src="assets/v2/20261127-notes.png" alt="Cuaderno" width="100%"><br><sub><b>Cuaderno</b> · Escritura a mano y notas de conocimientos en Markdown</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/v2/20261127-templates.png" alt="Plantillas" width="100%"><br><sub><b>Plantillas</b> · Índice de capítulos y tarjetas en dos columnas</sub></td>
<td width="50%"><img src="assets/v2/20261127-guide.png" alt="Normas" width="100%"><br><sub><b>Normas</b> · Cinco puntos esenciales, numeración e intervalos de repaso</sub></td>
</tr>
</table>

<p align="center"><img src="assets/v2/20261127-final.png" alt="Repaso final" width="860"><br><sub><b>Repaso final</b> · Planes, pruebas y exámenes cronometrados</sub></p>

<p align="center"><img src="assets/v2/20261127-welcome.png" alt="Aviso inicial" width="820"><br><sub><b>Primera visita</b> · Recordatorio único si falta configurar la IA</sub></p>

## Pantallas

| Dispositivo | Área visible | Diseño |
|---|---|---|
| Teléfono | 390 × 844 | Una columna, barra compacta, acciones ajustables, filtros de banco plegados y desplazamiento interno de diálogos |
| Tableta vertical | 834 × 1112 | Barra lateral oculta, ajustes de ancho 780 e historial en dos columnas |
| Tableta horizontal | 1112 × 834 | Ajustes de ancho 860 e historial en dos columnas |
| Ordenador | 1440 × 1000 | Ancho del cuerpo limitado, ajustes de ancho 860 e historial en dos columnas a un ancho de 860 |

Las fórmulas largas se desplazan dentro de su contenedor sin ensanchar la página. En teléfonos, normas y estadísticas convierten las filas en tarjetas que no requieren arrastre lateral.

<details>
<summary><b>Comandos para comprobar el diseño adaptable</b></summary>

    npm ci
    npx playwright-core install --with-deps chromium
    npm run qa:responsive

Compruebe en ocho tamaños inicio, resúmenes, errores, plantillas, banco, normas, notas, repaso final, ajustes e historial. Pruebe enlaces de materias, fuentes, capítulos y apartados, diálogo de capítulos del examen, creación de notas y exportación e importación de copias.

</details>

## Datos y privacidad

Sin sincronización autoalojada, los datos permanecen en este navegador; exporte una copia antes de cambiar de dispositivo o borrar datos del sitio. Los enlaces largos y cortos son independientes de las cuentas; quien tenga un enlace público puede leer lo compartido. Configure su proveedor y claves de IA, que pueden generar cargos; compruebe las respuestas. Las claves en la nube, papelera de cuentas y textos jurídicos relacionados no están abiertos.

## Administración y tiempo

Los avisos y la gestión están separados de los datos privados de estudio; solo administradores autorizados pueden operar. La traducción de avisos admite diez idiomas dentro de un límite diario del servidor; el administrador revisa y publica. El sitio usa la zona horaria del dispositivo, la seguridad y caducidad el reloj del servidor y el repositorio la hora de Pekín.

## Historial de versiones

### 2027-01-02 · Guardado de notas y guía

**11 elementos · 11 grupos**

Mejora la confirmación de guardado de las notas, la guía detallada y la traducción de avisos. La sincronización formal de cuentas sigue cerrada.

| Grupo | Cambios |
|---|---|
| **Apariencia** | El centro de gestión y la entrada original de avisos admiten los temas del sistema, claro y oscuro. El cambio conserva la sesión del administrador y los borradores de traducción; las preferencias de apariencia se guardan localmente. |
| **Cuota de traducción** | Muestra los intentos restantes y el siguiente reinicio confirmados por el servidor, en la zona horaria del dispositivo. Al agotarse la cuota se desactiva la traducción automática, pero se permite la entrada manual. Actualizar la cuota conserva los borradores. No cambian el límite diario ni los servicios públicos de cuenta. |
| **Centro de gestión** | Tras verificar la firma del administrador, se ofrecen ocho módulos: gestión de avisos, estado del servicio de avisos, registro de operaciones, versiones y banco, comprobación de servicios públicos, control de mantenimiento, auditoría del mantenimiento y comprobación de estructura del banco. El mantenimiento solo pausa nuevas publicaciones y traducción automática; mantiene la lectura de avisos publicados y la retirada urgente. No accede a cuentas, errores ni claves API privadas. |
| **Traducción de avisos** | El servidor de avisos usa un nuevo modelo de traducción y comprueba estrictamente los resultados en diez idiomas. Se mantiene el límite diario del servidor; el administrador revisa y publica personalmente. |
| **Guardado de notas** | Las notas de conocimiento distinguen guardando, guardado y aún sin guardar. Intenta guardar de inmediato al cambiar de nota, volver a la biblioteca u ocultar la página. Si la escritura no está confirmada, mantenga la página abierta. Confirma almacenamiento local, no sincronización en la nube. |
| **Guía interna** | La introducción detallada de Convenciones usa una página interna generada a partir del mismo README del repositorio. Solo esa página enlaza al original de GitHub, no directamente desde inicio. |
| **Corrección del acceso a la guía** | La introducción detallada en su posición y estilo originales de la página de inicio, y el acceso en Convenciones, abren un diálogo dentro del sitio sin navegar a otra página. La guía procede directamente del README del repositorio; su único enlace al README de GitHub está dentro de la guía. |
| **Documentación en diez idiomas** | El README y las notas de versión incluyen chino simplificado y tradicional, inglés, alemán, francés, japonés, coreano, español, portugués y ruso, con selección de idioma independiente dentro del sitio. Se cotejaron todos los grupos históricos de cambios con el original. La sincronización de cuentas sigue cerrada. |
| **Correcciones de navegación** | Corrige las discrepancias entre la URL y la página mostrada durante la carga lenta del banco de preguntas o la actualización de datos locales desde otra pestaña. La guía interna ya no cambia la URL; la gestión de enlaces compartidos, la navegación por asignaturas, atrás/adelante y la recarga conservan la página correspondiente. |
| **Banco de preguntas y figuras** | Corrige las derivaciones y la convergencia en los extremos de nueve ejercicios de series de potencias MA-6582–MA-6590 y añade curvas exactas de las funciones y sumas parciales. Conserva los enunciados y respuestas originales; solo mejora las explicaciones y figuras. |
| **Traducciones integradas del banco** | Añade contenido verificado en diez idiomas para 843 preguntas cuyos hashes de origen coinciden exactamente con los originales. Permite consultar, buscar, ver soluciones, copiar Markdown, compartir enlaces largos y leer sin conexión. Sin traducción verificada, conserva y señala el texto original. Los enunciados, respuestas, cuentas de producción y servidor de sincronización no cambian. |

<details>
<summary>Versiones anteriores · 37</summary>

### 2027-01-01 · Fechas y estado de sincronización

**3 elementos · 3 grupos**

Corrige fechas y avisos de sincronización y añade una entrada independiente de gestión de avisos solo para administradores autorizados.

| Grupo | Cambios |
|---|---|
| **Fechas** | No se inventa una hora para fechas sin hora. Las nuevas horas explícitas se convierten de la zona del dispositivo a marcas ISO que representan el mismo instante en distintos dispositivos. Las fechas históricas conocidas no cambian. |
| **Sincronización** | El sitio principal indica expresamente que la sincronización de cuentas en la nube aún no está abierta. El pie de página ya no muestra permanentemente guardado local; la sincronización autoalojada sigue mostrando su estado real. Esta versión no abre registro ni sincronización de cuentas ni cambia el servidor. |
| **Avisos** | La entrada independiente /admin se limita a administradores autorizados, usa el diseño del sitio principal y separa gestión de avisos, estado del servicio y registros. Admite entrada manual en diez idiomas, revisión, publicación y retirada sin acceder a datos privados de usuarios. La entrada anterior sigue siendo compatible; solo administradores registrados previamente poseen credenciales y las páginas públicas ya no las generan. Los avisos pueden entrar en vigor inmediatamente o programarse; tras rechazo explícito, se pueden corregir y reintentar. Un modelo gratuito traduce a diez idiomas, conserva el original, divide textos largos, explica fallos y protege borradores. El administrador revisa cada traducción antes de publicar. El centro de notificaciones incluye una categoría específica de avisos. |

### 2026-12-09 · Práctica por causa del error y autoevaluación del mismo concepto

**5 cambios · 5 grupos**

Las estadísticas permiten practicar pregunta por pregunta según la causa o el capítulo, priorizar 3 ejercicios y comprobar el mismo concepto en análisis matemático.

| Grupo | Cambios |
|---|---|
| **Etiquetas** | Despliega una ficha para marcar la causa del error. Cada materia ofrece etiquetas frecuentes. Las estadísticas y los filtros incluyen las etiquetas propias de la materia, las importadas y las preguntas sin etiquetar. |
| **Práctica desde las estadísticas** | Abre los errores de la materia desde la distribución por causa o capítulo y resuelve los resultados filtrados uno a uno. Los capítulos homónimos se cuentan por separado en cada materia. Al terminar la ronda se recupera el filtro inicial. |
| **Comparar soluciones** | Escribe tu respuesta o derivación antes de mostrar el error original, la figura y la solución modelo. Los cuatro niveles de autoevaluación diaria muestran las fechas previstas del próximo repaso. |
| **Las 3 prioridades** | El plan diario da prioridad a un máximo de 3 errores con la fecha de repaso más antigua. Los ejercicios omitidos y los ajenos a la ronda siguen en la cola. |
| **Autoevaluación del mismo concepto** | Debajo de una explicación de análisis matemático, elige otro problema del mismo concepto. Si no hay coincidencias, se excluyen los demás conceptos del capítulo. Las respuestas aparecen plegadas. La autoevaluación no modifica el dominio ni el calendario originales. |

<img src="assets/v2/20261209-changelog.png" alt="Novedades e historial contraído" width="820">

### 2026-12-07 · Inicio más ligero y correcciones de ejercicios

**3 cambios · 3 grupos**

La edición en línea carga los paquetes de los manuales bajo demanda, corrige 6 problemas de álgebra superior y actualiza las notas de cobertura.

| Grupo | Cambios |
|---|---|
| **Carga inicial** | GitHub Pages carga los paquetes de los manuales al usar por primera vez la búsqueda de conceptos o las funciones de IA que requieren esos contenidos. La edición de archivo único sigue incorporándolos. |
| **Correcciones** | Se completaron las hipótesis, se resolvieron ambigüedades en preguntas de respuesta única y se actualizaron soluciones y explicaciones de 6 problemas de álgebra superior. |
| **Cobertura** | El tomo 1 de Demidóvich incluye 273 ejercicios con la numeración original. Se incorporaron los recuperables de los tomos 2 a 6. |

### 2026-11-30 · Repaso por fecha y correcciones al compartir

**7 cambios · 7 grupos**

Consulta los planes y errores pendientes por fecha. Se eliminaron avisos de actualización duplicados y se mejoraron los enlaces, los mensajes al compartir y la navegación por errores.

| Grupo | Cambios |
|---|---|
| **Repaso conjunto** | El plan de hoy y los errores pendientes se rigen por la fecha del dispositivo. Al principio solo se despliega el día actual. Cambia de fecha para ver otros planes y tareas próximas. Cada página muestra hasta 8 errores con referencias a capítulos y ajustes del plan plegados. |
| **Notificaciones** | Las novedades del mismo día actualizan el aviso existente. Los cuatro filtros de categoría admiten navegación por teclado. Los avisos eliminados no reaparecen al actualizar hasta que haya cambios reales. |
| **Contenido compartido** | La lectura de enlaces cortos evita cachés obsoletas del navegador. Al cambiar de enlace rápidamente, las respuestas tardías no sobrescriben el contenido activo ni la verificación. Se distingue la vista de solo lectura de la importación. Si falla la copia, se ofrece copiar a mano. El mensaje de éxito refleja el guardado real. Se reintenta leer el cuerpo de la respuesta del enlace corto si expira el plazo. |
| **Inicio** | Primero aparecen la portada y las cuatro materias. Las cifras reales llegan al cargar el banco. |
| **Duplicados en exámenes** | Los simulacros estándar comparan enunciados entre formatos para evitar repeticiones entre preguntas objetivas y de desarrollo. |
| **Servicio local** | El acceso local sigue disponible aunque no se puedan enumerar las interfaces de red. Se siguen rechazando nombres de host de procedencia desconocida. |
| **Navegación** | Un identificador de error mal formado en un enlace no impide abrir y recorrer la lista. |

### 2026-11-29 · Recuperación de enlaces cortos y cola de repaso

**8 cambios · 8 grupos**

Se restablecieron GitHub Pages y los enlaces cortos. Mejoras en la gestión de enlaces largos y cortos, colas de repaso, navegación de simulacros y grafos de notas de conocimientos.

| Grupo | Cambios |
|---|---|
| **Enlaces cortos** | GitHub Pages pasó a publicar mediante Actions y se reabrió el acceso principal. Los enlaces cortos usan una API HTTPS. La creación admite una prueba de trabajo de duración limitada con validación de firma y origen en el servidor y límites de frecuencia. |
| **Vigencia** | Elige un plazo predefinido o personalizado de 10 segundos a 3 años o un enlace permanente. Al crearlo se muestra la caducidad. Revoca enlaces en Mis contenidos compartidos. |
| **Verificación** | Antes del envío, consulta el estado del desafío, el identificador de compilación y las instrucciones de revocación. Las marcas de tiempo antiguas en milisegundos se normalizan antes de comprobar el estado. Los fallos de red permiten reintentar. Los enlaces caducados o revocados ocultan Importar. |
| **Mis contenidos compartidos** | Filtra por longitud del enlace y vuelve a la lista original tras la consulta. Los enlaces largos no requieren subir datos. Abre la URL completa en otro dispositivo. |
| **Grafo de relaciones** | Las explicaciones largas se ajustan a varias líneas y la leyenda distingue las materias por color. Los grafos densos muestran menos relaciones inferidas y conservan los enlaces wiki explícitos. |
| **Navegación del examen** | Los saltos tienen en cuenta la altura real de la cabecera fija para mantener visible el enunciado de destino. |
| **Repaso** | La cola enumera errores pendientes de hoy y atrasados con autoevaluación individual y metas diarias. Cuatro calificaciones ajustan el intervalo siguiente. |
| **Seguridad** | Se validaron los colores de grafos y cuadernos y las direcciones de imágenes de los documentos. Se reforzaron el escape durante la compilación, las escrituras en caché y las dependencias de integración continua. |

### 2026-11-28 · Enlaces cortos e ilustraciones

**5 cambios · 5 grupos**

Siete tipos de contenido admiten enlaces opcionales de 9 caracteres. Se añadieron dibujos y grafos de relaciones. Mejoras en la detección de duplicados en la entrada por IA y los exámenes, los controles inferiores del examen y los filtros de notificaciones. Se superaron 262 pruebas. La publicación de este sitio en Pages quedaba pendiente.

| Grupo | Cambios |
|---|---|
| **Compartir** | Copia el enlace a un ejercicio del banco, un error, una plantilla, una prueba de práctica, un registro de examen, un cuaderno manuscrito o una nota de conocimientos. El contenido comprimido en la URL abre la pregunta, solución, prueba o cuaderno en modo de solo lectura, sin depender de la IndexedDB del remitente, escribir datos del lector ni incluir claves de IA. |
| **Enlaces cortos** | Los siete tipos admiten enlaces de 9 caracteres. Con permiso expreso, se envía el contenido comprimido a Cloudflare Worker y D1 para consultarlo en cualquier dispositivo. El token de revocación se queda en el dispositivo. Revocar elimina inmediatamente el contenido de la nube. Sin configuración se desactivan los enlaces cortos y se conservan los largos. |
| **Dibujo** | Las cuatro materias admiten puntos, segmentos, rectas, círculos, polígonos, vectores, funciones, curvas paramétricas, cónicas, regiones y texto. Admiten figuras los enunciados, soluciones modelo, explicaciones, errores, pruebas, exámenes y contenidos compartidos. DOCX incorpora imágenes PNG. Recupera la introducción de tres pasos en Ajustes. Los primeros 11 ejercicios representativos sobre cónicas, funciones de análisis e IS–LM recibieron gráficos validados con los residuos de las ecuaciones. Se añadieron 6 mallas de cuádricas en 3D, entre ellas un paraboloide de revolución, un cono, un hiperboloide de dos hojas y paraboloides elípticos e hiperbólicos, elevando a 8 los problemas de superficies en 3D. |
| **Grafo de relaciones** | Las notas infieren enlaces por materias, capítulos, 574 conceptos y etiquetas textuales. Los [[enlaces wiki]] explícitos conservan su dirección. Inferir una relación exige un concepto, capítulo o etiqueta común o una gran similitud textual. No basta una etiqueta general de materia. Los nodos se distribuyen alrededor de los rótulos. Arrastra o amplía con la rueda, pulsa para ver la justificación y haz doble clic para abrir. En teléfonos se abre directamente el lienzo con una sola vía de regreso a la edición. |
| **Interacción** | Los siete tipos de contenido compartido de solo lectura se importan a la colección correspondiente con un clic. Se rechazan duplicados de elementos integrados. Transfiere preguntas entre errores y banco. La entrada por IA y la creación de pruebas descartan primero los enunciados con más del 50 % de similitud. Márgenes en los botones inferiores del examen. A 360px los cuatro filtros forman una cuadrícula de 2×2. Los cambios del día actualizan grupos de un único aviso sin reenviarlo. Ajustes incorpora Dibujo y Notas. Las indicaciones vuelven a su sitio. Ambos tipos de notas permiten insertar figuras directamente. El banco 3D incluye 8 ejercicios de superficies (GE-TX201/GE-TX188 y 6 cuádricas). |

<img src="assets/v2/20261128-changelog.png" alt="Compartir, dibujar y representar gráficas" width="820">

### 2026-11-27 · Ampliación del primer tomo y cierre del banco

**1 cambios · 1 grupos**

El banco alcanzó 15010 ejercicios. La incorporación de 102 del tomo 1 de Demidóvich elevó el tomo 1 a 273/820. La revisión individual y de dificultad detectó 0 incidencias. Se superaron 232 pruebas.

| Grupo | Cambios |
|---|---|
| **Tomo 1** | Demidóvich pasó de 171 a 273 ejercicios de 820. Los 273 incluyen 102 incorporaciones. Solo se omitieron duplicados exactos y pasajes irrecuperables por OCR. Las explicaciones señalan las erratas originales. |

<img src="assets/v2/20261127-changelog.png" alt="Ampliación del primer tomo y del banco" width="820">

### 2026-11-22 · Notificaciones, dificultad y ampliación del banco

**9 cambios · 9 grupos**

El banco alcanzó 14908 ejercicios con 168 seleccionados de álgebra, 3 suplementos de la guía y 1314 de los tomos 5 y 6 de Demidóvich (3759 en seis tomos). Correcciones de filtros, estrellas, protocolos de IA y DOCX. Terminó la revisión individual y se superaron 231 pruebas.

| Grupo | Cambios |
|---|---|
| **Seis tomos** | Se cotejaron los tomos 5 y 6 con las imágenes de las páginas. Se añadieron 1314 ejercicios (753 del tomo 5 y 561 del tomo 6), hasta 3759. Se omitieron duplicados y se señalaron las erratas en las explicaciones. |
| **Ejercicios seleccionados** | La tercera selección de álgebra superior incorporó 168 ejemplos tras revisar los diez capítulos y descartar duplicados y textos incompletos por OCR sin conjeturas. Álgebra pasó de 2258 a 2429 y el banco a 14908. |
| **Guía de estudio** | Suplementos de la cuarta edición cotejados por número. El ejercicio 5 del capítulo 2 y los ejercicios 3 y 8 del capítulo 4 aportaron 3 problemas sobre diferencias finitas de un determinante binomial, una identidad de rango para $A^2=E$ y descomposición en cizallamientos de una matriz unimodular de orden dos. El circuito del capítulo 2, ejercicio 6, era ilegible y se registró la omisión. |
| **Notificaciones** | Las cuatro categorías ocupan una fila fija que las listas largas no comprimen ni recortan. Filtrar, desplegar o eliminar mantiene los controles en su sitio. Los avisos antiguos eliminados o ausentes reaparecen en la siguiente visita. |
| **Dificultad** | Recalibración de los 14908 ejercicios de 1 a 5 estrellas según enunciado, apartados, términos clave y longitud de la solución en cada capítulo y tipo, con al menos 10 por nivel. Tarjetas, filtros y generador de pruebas usan la misma valoración. |
| **Revisión integral** | Una revisión independiente por segmentos de los 14908 problemas corrigió respuestas, opciones y explicaciones poco claras. Se registraron aparte 148 enunciados u opciones ambiguos. No se garantizó la ausencia de errores. |
| **Protocolos personalizados** | Las configuraciones compatibles con OpenAI y Anthropic permiten introducir URL base y nombre del modelo. Las listas vacías evitan asignar modelos de otro proveedor. Las nuevas API compatibles no exigen cambios de código. |
| **Exportación** | DOCX admite letras caligráficas, flechas bidireccionales, coeficientes binomiales, acentos y operadores grandes. No recorta exponentes de varios caracteres. Una muestra estratificada de 71 problemas produjo 68 páginas en Word y otras tantas en WPS con 0 comandos LaTeX residuales y 0 desbordamientos al revisar cada página. |
| **Regresión** | Las comprobaciones en navegador real exigen que los cuatro filtros se vean completos en el panel de notificaciones y en los recordatorios de actualización. Se añadieron una auditoría de dificultad y 231 pruebas. El renderizado, el control estricto, LaTeX y la terminología de 14908 ejercicios dieron 0 incidencias. |

<img src="assets/v2/20261122-changelog.png" alt="Notificaciones, dificultad y banco" width="820">

### 2026-11-21 · Ampliación del banco y correcciones de exportación

**14 cambios · 14 grupos**

El banco llegó a 11921 ejercicios con 943 de los tomos 1 y 2 de Demidóvich, 239 de los capítulos 18 a 23 de análisis, 157 seleccionados y 26 del manual de álgebra. Corrección de ξ y ≥ en DOCX. Se superaron 154 pruebas.

| Grupo | Cambios |
|---|---|
| **Geometría analítica** | Selección de 26 problemas ausentes entre los 325 de fin de capítulo del skill de geometría, además de 8 de elección y 8 para completar del repaso y examen del primer capítulo. Geometría pasó de 1199 a 1241. Opciones normalizadas y enunciados y soluciones cotejados con los apartados del manual. |
| **Originales de economía** | Se sustituyeron 160 fichas provisionales por enunciados, soluciones modelo, explicaciones detalladas, puntos clave y errores frecuentes de la segunda edición de Economía occidental. Se añadieron 105 problemas de acceso a posgrado del banco complementario, pasando de 2883 a 2988. |
| **Concursos** | Procesamiento de 8 documentos a 200 dpi de las ediciones 1 a 12 del Concurso Nacional Universitario de Matemáticas, las rondas preliminar y complementaria de la 13.ª edición y las categorías A/B de las ediciones 15 a 17. Tras eliminar duplicados, 77 preguntas (29 de álgebra y 48 de análisis) conservaron las etiquetas de convocatoria y prueba A/B. |
| **Manuales** | Los capítulos 1 a 23 de análisis alcanzaron 920 ejercicios, incluidos 239 de los capítulos 18 a 23 en esta ronda. Los tomos 1 y 2 de Demidóvich llegaron a 943, con 772 del tomo 2 en esta ronda. Se añadieron 26 ejercicios del manual de álgebra. Se anotaron las omisiones de duplicados, ilustraciones ausentes y fórmulas irrecuperables sin hacer conjeturas. |
| **Cola de inicio** | Pendientes de hoy, completados, atrasados y porcentaje de cumplimiento usan el siguiente hito sin validar de cada error. El foco salta al vencimiento más antiguo. En teléfonos el espacio de trabajo precede a las materias. El total de errores ya no sustituye a la carga del día. |
| **Inventario** | El inventario común incluye 11921 ejercicios integrados y 118 plantillas. Se cuentan recursos personalizados e importados por identificador único. Inicio, Estadísticas y Ajustes señalan duplicados sin borrarlos. Las tarjetas estadísticas muestran preguntas y plantillas disponibles, repasos pendientes y simulacros entregados. |
| **Integridad** | La exportación registra la hora de la última copia. Ajustes muestra estado de copia, tamaño e integridad estructural. Controles de identificadores, campos obligatorios, tiempos de repaso y duplicados de preguntas o plantillas. Las claves API permanecen cifradas con AES-GCM en IndexedDB. Ni copias ni avisos contienen claves en claro. |
| **Categorías** | Todo, Recordatorios de estudio, Registro de operaciones y Notificaciones del sistema tienen contadores individuales. Listas, insignias de no leídos y Seleccionar todo usan registros reales. El filtro solo cambia la vista sin fusionar ni borrar operaciones importantes. |
| **Estado de IA** | La etiqueta de IA en línea en Ajustes muestra solicitudes activas, último éxito, espera agotada o último fallo. Solo falla la solicitud actual. Errores, planes locales y edición manual siguen disponibles. Los mensajes excluyen claves y cuerpos de respuestas del proveedor. |
| **Presentación** | Las tarjetas de inicio distinguen recursos integrados de personalizados e importados. Los cuatro enlaces de materias muestran plantillas y ejercicios disponibles. Cuatro tarjetas móviles en dos columnas sin que los rótulos compriman los totales. Filtros de 360 a 1440 sin desbordamiento horizontal. |
| **Tamaño de fórmulas** | Las fracciones en línea pasan de 0,7× por defecto en MathML a 0,92× y se conserva dfrac sin reducirlo a frac. Matrices altas, funciones a trozos y puntuación adyacente se centran verticalmente para alinear el texto. qa:formulas verifica tamaño de fracciones y puntuación tras fórmulas altas. |
| **Regresión** | qa:polish comprueba métricas de la cola inicial, orden móvil del espacio de trabajo, recursos en Estadísticas y cuatro categorías de notificaciones. Pruebas unitarias de reviewQueueStats, libraryInventory, categorías de notificaciones y estado de IA. Se superaron las 154 pruebas. |
| **Ejercicios seleccionados** | Se añadieron 157 problemas nuevos recuperables de los capítulos 1 a 10 de Ejercicios seleccionados de álgebra superior con soluciones detalladas, desde básicos hasta problemas integradores avanzados. Cuatro opciones y respuestas conservadas en los de elección. Soluciones modelo y explicaciones detalladas en los de desarrollo. Se registraron duplicados y omisiones por OCR incompleto. |
| **Exportación** | Corrección de letras griegas y desigualdades en DOCX. xi, zeta, eta, kappa y chi ya no aparecen como nombres ingleses. Los comandos cortos no truncan geqslant/leqslant a qslant. Se volvieron a exportar 7 páginas en Word y WPS y se verificó cada una en busca de comandos residuales. |

<img src="assets/v2/20261121-changelog.png" alt="Ampliaciones y correcciones de las exportaciones" width="820">

### 2026-11-19 · Estado de la planificación

**2 cambios · 2 grupos**

Al terminar correctamente, el botón muestra «Planificado por IA». La restauración deja de aparecer mientras se calcula el plan. Tanto al finalizar como al fallar, el estado ocupado se desactiva antes de actualizar. Se superaron 148 pruebas.

| Grupo | Cambios |
|---|---|
| **Cambios de estado** | Desactivar el estado ocupado antes de volver a dibujar el plan con «Planificado por IA». En caso de fallo, cerrar «La IA está planificando…» antes de mostrar el error. Ocultar la restauración del plan local durante el proceso para evitar estados contradictorios. |
| **Regresión** | Las pruebas representan ambos estados. Al terminar aparecen «Planificado por IA» y Restaurar sin indicador de cálculo. Durante el proceso solo aparece el indicador y se oculta Restaurar. Se exige desactivar el estado ocupado antes de mostrar ambos resultados. Se ejecutan las 148 pruebas y los controles existentes. |

<img src="assets/v2/20261119-changelog.png" alt="Estado de la planificación" width="820">

### 2026-11-18 · Ayudas de memoria y recuperación de la página anterior

**11 cambios · 11 grupos**

Planifica el repaso por capítulo y apartado. La IA puede leer errores locales, pruebas de práctica y exámenes terminados. Los 574 conceptos reciben ayudas de memoria y consejos de examen propios. La búsqueda normaliza el LaTeX informal de la IA y los manuales y vuelve al contenido local ante HTML o fórmulas sin cerrar. Recargar recupera la página anterior. Se superaron 147 pruebas.

| Grupo | Cambios |
|---|---|
| **Diseño** | En ordenador, la descripción del espacio de trabajo cabe en una línea sin dividir la frase final. Menos separadores y distancia entre barra de funciones y pie reducida de 62px a 36px. Las normas muestran en orden 01 escritura, 02 numeración, 05 campos obligatorios y 20–32 hitos. Las descripciones del cuaderno mantienen juntas las expresiones de notas de conocimientos, escaneo y unidades de recuento. Banco, plantillas, errores y resumen no parten las expresiones solución modelo, errores frecuentes, escribe primero por tu cuenta y registros de errores. En ordenador, filtros de plantillas en una fila de 560px. En móvil, contador a la izquierda y Limpiar a la derecha. Totales de cuadernos, páginas y notas en una línea en ordenador o dos en teléfono. Estadísticas y tarjeta de repaso usan los últimos 30 días para el indicador de 30 días. La ayuda del plan remite a capítulos y conceptos de la materia actual en vez de a la generación de pruebas. |
| **Orden** | Los grupos de apartados siguen el orden del manual del capítulo uno al seis aunque se elija el cuatro antes del uno. Igual para los títulos de simulacros. A ≤560px, etiqueta y total de capítulos elegidos en una fila y debajo Todos y los botones de capítulos. |
| **Planificación personal** | La IA lee errores locales, banco, plantillas, pruebas y exámenes entregados. Filtra errores reales, causas, identificadores de preguntas y respuestas incorrectas según capítulos y apartados seleccionados y prioriza los capítulos débiles. Los ejemplos propios indican «De tu cuaderno de errores». Cada día justifica la distribución. Capítulos, plantillas e identificadores se validan localmente. Los huecos se cubren con ejemplos locales o capítulos enteros. Se excluyen HTML, fórmulas incompletas y respuestas ilegibles. Las 147 pruebas incluyen lectura de registros, ejemplos personales y alternativa ante identificadores inválidos. |
| **Fórmulas** | En la variante de autoevaluación de las normas, los espacios tras separadores de filas matriciales ya no se convierten en espacios finos con punto y coma inicial. Las filas de las matrices quedan intactas. sum, det y dim dentro de details/summary quedan como texto. Los cierres `</summary>` y `</details>` vuelven a funcionar. qa:formulas rechaza fórmulas o texto entre ángulos en summary y punto y coma inicial en el primer mtd de un mtr. Pasaron las 14 áreas. |
| **Márgenes** | Título del plan, materia, capítulos, planificación inteligente, fases y calendario diario comparten margen izquierdo. Las tarjetas con borde se separan de los bordes. En teléfono las materias forman una cuadrícula de 2×2 con botones de igual ancho y 42px de alto. Los capítulos usan 2 columnas iguales con botones de 44px que crecen si el título ocupa varias líneas. Los filtros de capítulos de pruebas recuperan unos 20px de margen horizontal interno. A 360px, la búsqueda del cuaderno tiene fila propia sobre los contadores. qa:polish añade controles a 360px de margen del plan, anchos iguales, alineación de contadores y margen de pruebas. A 360px el ajuste equilibrado evita líneas finales de dos o tres caracteres. |
| **Tipografía** | La frase final del espacio de trabajo deja de heredar la fuente monoespaciada naranja de 10px. La oración usa texto gris de 12,5px. Los signos de apartado (§) de las fuentes son gris neutro. Peso del saludo de 600 a 700. qa:polish comprueba colores, tamaño, peso y colores de conceptos. |
| **Tiempo** | Un día de 60 minutos suma expresamente 10 de recuerdo, 40 de ejemplos y 10 de comparación. Los anteriores 10 + 60 excedían el plan. El encabezado indica el total. |
| **Memoria y examen** | Los 574 conceptos tienen ayudas individuales que resumen definiciones, criterios o fórmulas y consejos sobre primer paso y comprobación final. Una discontinuidad evitable requiere completar o modificar el valor de la función antes de clasificarla, a diferencia de los saltos o las de segunda especie. Tarjetas en dos filas. qa:memory revisa las 574 entradas para comprobar cobertura, consejos propios, parejas de delimitadores, HTML y caracteres de sustitución. |
| **Recuperar páginas** | Recargar restaura página principal y subpágina de repaso final (plan, creación de simulacro o realización del examen). Novedades en un párrafo. README solo abre el último bloque y CHANGELOG y Releases mantienen una entrada por fecha. qa:resume verifica los dos niveles en navegador real. |
| **Fórmulas de búsqueda** | La búsqueda de conocimientos normaliza notación de IA y manuales. f(^{n}) pasa a f^{(n)}, C(n,k) a \binom{n}{k}, sinx a \sin x, y 1/[x(1-x)] y n!/[...] a fracciones. Se quitan span/br literales y atributos class sueltos. Los complementos de IA se normalizan y pasan por knowledgeContentIssues. HTML, $ sin pareja, LaTeX fuera de $ y caracteres de sustitución activan una explicación local del manual con el motivo en el panel en vez de una alerta de fallo. Análisis incluye discontinuidades, continuidad uniforme y derivadas superiores para que buscar discontinuidad no lleve al álgebra. Los extractos contienen la coincidencia y dos entradas del mismo apartado. qa:search verifica resultados locales, de IA válidos e inválidos a 390/768/1440. La CI ejecuta estos controles. |
| **Regresión** | qa:final elige el capítulo dos antes del uno y comprueba orden y filas separadas para etiquetas y botones a 390px. A 360/390/768/1440 qa:polish comprueba líneas del escritorio, márgenes del plan, anchos de capítulos y materias, espaciado de barra, orden de normas, definiciones estadísticas, ajuste del cuaderno, totales de plantillas y anchos de filtro. qa:formulas comprueba primeras celdas matriciales y etiquetas summary. qa:memory verifica 574 conceptos con ayudas de memoria y consejos de examen. Se superaron las 147 regresiones y los controles CI. |

<img src="assets/v2/20261118-changelog.png" alt="Recordatorios y recarga" width="820">

### 2026-11-17 · Planes de repaso e historial de versiones

**6 cambios · 6 grupos**

Personalizar con IA conecta el repaso final con el modelo elegido. Capítulos, fecha de examen y duración determinan unidades diarias con conceptos locales (574 en total), apartados del manual, todas las plantillas de respuesta, ejemplos con soluciones de examen, esquemas de respuesta, explicaciones y fallos habituales, ayudas de memoria y consejos. Los controles locales sustituyen referencias inventadas a capítulos, conceptos, plantillas y preguntas. Tiempo agotado, falta de ajustes, JSON inválido y fórmulas incompletas conservan el plan local. Planificar, crear pruebas y examinarse siguen separados. Un clic restaura el plan local. Los filtros móviles del banco no dejan tarjetas vacías. Los totales de plantillas caben en la barra y Limpiar tiene margen interno. La búsqueda del cuaderno se alinea con las pestañas, los resúmenes móviles usan 2×2 y los nombres de usuario ocupan su fila. Las indicaciones usan cifras reales de capítulos (10 / 23 / 6 / 16). La bienvenida presenta la planificación por IA. Cada capítulo permite elegir apartados propios que restringen módulos, tareas diarias y planificación por IA. Los 574 conceptos tienen orientación individual. Se superaron las 143 pruebas y los controles qa:final de cuatro materias y tres anchos, fórmulas, terminología, banco y publicación. Restituida la entrada íntegra del 2026-11-15. Los duplicados de edición de pruebas, márgenes de filtros, almacenamiento y división del banco volvieron del 11-16 al 11-15. README solo abre el 11-17 y pliega 25 versiones anteriores. Una publicación por fecha. Publicada como v2026.11.17.

| Grupo | Cambios |
|---|---|
| **Plan con IA** | Personalizar con IA queda desactivado con indicación de Ajustes hasta configurarlo. El modelo elegido recibe capítulos, fecha, duración y resúmenes de 574 conceptos, plantillas y ejemplos. Cada unidad diaria muestra conceptos locales, capítulos y apartados del manual, plantillas, ejemplos completos con soluciones de examen, modelos de respuesta, explicaciones detalladas y errores frecuentes, tareas, ayudas de memoria y consejos. |
| **Validación local** | Comprobar capítulos seleccionados, nombres de conceptos locales e identificadores existentes de plantillas y problemas. Usar ejemplos locales si faltan identificadores y módulos locales para capítulos omitidos. Limpiar o rechazar HTML, $ sin cerrar y JSON inválido. Si falta el modelo, vence el plazo o no se puede leer la respuesta, conservar el plan local y explicar por qué. Guardar planes de IA en finalExam.aiPlan. Recuperar la planificación local los deshace. |
| **Publicación** | Plan, Crear prueba y Hacer examen siguen separados. tools/qa-final-review.js verifica visibilidad de controles de IA, etiquetas sin cortes, altura suficiente, desbordamiento de tarjetas y conceptos diarios en cuatro materias a 390/768/1440, además de fórmulas y terminología. El renderizado bajo demanda de módulos y detalles reduce el cambio entre 23 capítulos de análisis de unos 12 segundos a menos de 1 segundo. Detalles móviles con minmax(0,1fr) y desplazamiento interno de fórmulas largas. La CI incluye 143 regresiones, validación de IA, tres anchos, banco, fórmulas y publicación. |
| **Diseño** | Los filtros móviles plegados no dejan una tarjeta vacía de 344×62. Campos abiertos y preguntas usan todo el ancho. Totales de plantillas dentro de la barra, margen interno en Limpiar y selectores de capítulo de 340px en ordenador. Búsqueda del cuaderno alineada con pestañas sin sangría de 60px. Cuatro acciones móviles en 2×2. Los metadatos pierden separadores que quedaban al inicio de línea. Los nombres de usuario ocupan la fila y Guardar queda dentro. Cantidades reales de capítulos 10/23/6/16. Plan con IA en bienvenida. qa:polish comprueba etiquetas, márgenes, filtros plegados, búsqueda y desbordamiento de diálogos a 390/768/1440. Total de 143 pruebas. |
| **Historial** | Recuperado el bloque completo del 2026-11-15 (32 entradas / 32 grupos). Duplicados de edición de pruebas, espaciado de filtros, almacenamiento y división del banco trasladados del 11-16 al 11-15. README pliega 25 versiones del 2026-11-16 y anteriores. Releases mantiene una entrada diaria. Los avisos del día añaden solo novedades. |
| **Apartados** | Elige apartados por separado en varios capítulos. Cada uno despliega botones propios como §1.1 o §2.1. Cambiar de capítulo mantiene las selecciones. Retirarlo borra solo sus apartados. Todos los apartados elimina la restricción de ese capítulo. Módulos, conceptos diarios, firmas e instrucciones de IA excluyen apartados no elegidos. Los conceptos devueltos deben coincidir con los apartados elegidos. qa:final comprueba dos grupos a 390/768/1440 con solo §1.1 en el primer capítulo y todo el segundo. Los 574 conceptos tienen ayudas de memoria y consejos de examen propios. |

<img src="assets/v2/20261117-changelog.png" alt="Plan de repaso e historial" width="820">

### 2026-11-16 · Coherencia entre pantallas y controles de publicación

**14 cambios · 14 grupos**

Se armonizan hitos de repaso, almacenamiento e instrucciones sobre claves API. Revisados los 9651 problemas. El repaso final separa planificación, creación de pruebas y exámenes con capítulos y ejemplos para 574 conceptos. README pliega entradas antiguas y se consolidan las publicaciones diarias. Se superaron 138 pruebas y ocho tamaños.

| Grupo | Cambios |
|---|---|
| **Coherencia** | Las normas usan de 20 a 32 hitos entre D1 y D1800 para resolver el conflicto entre D1–D365 y D1800. Normas y Estadísticas especifican IndexedDB. Ajustes explica el cifrado AES-GCM antes de guardar claves. Las notas del banco coinciden con 9651 problemas. |
| **Totales de notas** | Cabecera, pestañas y secciones cuentan igual cuadernos, páginas manuscritas y notas de conocimientos. Las pestañas indican las unidades con «Todo el contenido 3 elementos / 0 cuadernos / 3 notas de conocimientos». |
| **Resumen vacío** | Si no hay errores se sustituye la tarjeta grande de 0 % por «Todavía no hay errores» y un botón para elegir una pregunta del banco. Al haber registros se muestra el dominio real. |
| **Cabeceras y teléfonos** | Títulos, descripciones, acciones y tarjetas alineados con espacios y alturas de control uniformes. Por debajo de 430px se acercan saludo, título y cuatro materias. Las descripciones largas se ajustan sin reducir la letra. |
| **Fuentes** | Banco y resumen solo incluyen las fuentes reales de cada materia y omiten colecciones ausentes. Los 9651 problemas se distribuyen en 2046 / 3523 / 1199 / 2883, según fuentes y filtros. |
| **Fórmulas** | Se conserva el tratamiento de filas de matrices, $$ multilínea, signos menor que, barras verticales y llaves de conjuntos. Fracciones, radicales y matrices reciben has-tall. Los extractos conservan las fórmulas. Renderizado de 9651 preguntas, terminología de 104223 campos y 14 áreas de fórmulas con 0 incidencias. |
| **Títulos largos** | Los títulos de errores pueden partirse en cualquier punto, incluso en cadenas inglesas largas. En móvil y tableta .main ocupa el 100 % para mantener visibles controles, lienzo y paginación. |
| **Repaso final** | Separación de Plan de repaso, Crear simulacro y Hacer simulacro. Actividades diarias según capítulos y hora de examen. Los cuatro skills ofrecen 574 conceptos con referencias al manual, todas las plantillas del capítulo, ayudas de memoria, consejos y ejemplos completos con soluciones, plantillas, explicaciones y fallos habituales. Muestreo por capítulos al crear pruebas. |
| **Seguridad de IA** | Resolver una vez la dirección del proveedor y fijarla, bloquear redirecciones y limitar las respuestas. AES-GCM protege las claves en IndexedDB sin texto en claro en localStorage. Pruebas de JSON delimitado, validación de Host, Content-Type JSON y errores sin datos sensibles. |
| **Revisión de datos** | Se encontraron 0 duplicados, identificadores únicos y respuestas coherentes en preguntas de cuatro opciones. Sustitución de 21 marcadores de geometría por conclusiones, diferenciación de 22 enunciados repetidos entre tipos y ajuste de 525 notas finales a las respuestas de referencia. Nuevos qa:latex, qa:bank-consistency y controles de referencia. |
| **Exportación** | Conversión local de una prueba DOCX a PDF en Word y WPS y verificación individual de 5 páginas. Word contó 2691 palabras y WPS 2484. Soluciones modelo, explicaciones, puntos y errores frecuentes presentes sin \frac, $$, U+FFFD, mid aislado ni etiquetas B duplicadas. |
| **Publicación** | source.zip usa git archive HEAD para fuentes bajo control de versiones. El paquete estático contiene skills.js, _headers y segmentos. release-check valida SHA256SUMS de cada recurso y falla si no se localiza Pages. La CI elimina la recuperación desde una Release antigua y añade git diff de artefactos y qa:pages. |
| **Historial** | README solo abre el último bloque. Las entradas del 2026-11-15 y anteriores usan details. GitHub Releases mantiene una entrada por fecha sin sufijos. Web, CHANGELOG y README coinciden en fechas, títulos, cantidades y grupos. |
| **Regresión** | Ampliación a 138 pruebas de conceptos completos del plan, accesos distintos y ejemplos diarios. La CI verifica calidad estricta, referencia del banco, fórmulas, terminología, paquetes divididos, 8 tamaños, tarjetas de edición, barras de filtro y repaso final. Los fallos críticos impiden publicar. |

### 2026-11-15 · Ampliación del banco y fiabilidad

**32 cambios · 32 grupos**

Verificación de escrituras locales con alternativa al agotarse la cuota. Pages separa interfaz y banco y versiona la caché por compilación. Mejoras de enlaces directos mediante 404, alternativa a la IA, foco y controles de publicación, seguidas de edición de pruebas, filtros y claves de copias. Se superaron 112 pruebas y ocho tamaños.

| Grupo | Cambios |
|---|---|
| **Capacidad local** | Errores y notas pasan a IndexedDB (sanke-cuotiben-store). localStorage mantiene un espejo de 3MB y metadatos de versión. La cuota del navegador menos el 20 % sustituye al límite de caracteres de 4MB, conservando avisos y exportación. Chromium indicó 10,77GB de cuota y 8,6GB utilizables. Ajustes muestra capacidad real y solicita persistencia. Un estado de 6MB sobrevivió a la recarga. |
| **Segmentos** | Pages usa bank-index.json y cuatro segmentos por materia. El cargador lee el índice, obtiene en paralelo las materias que faltan y guarda cada una en IndexedDB, con bank.json como alternativa. La primera visita cargó 2046/3523/1199/2883, la segunda no pidió datos del banco y el fallo de un segmento tampoco impidió completarlo. |
| **Ejercicios** | Los skills añadieron 192 ejercicios seleccionados de álgebra superior con soluciones detalladas (ch01–ch10, sin duplicados ni OCR dañado), 69 tareas de Análisis matemático I y 1 problema matemático de ChatGPT. Los identificadores GA-B/MA-TX incluyen soluciones modelo, errores frecuentes y registros de verificación con SymPy. |
| **Revisión completa** | Los 9651 superaron el control estricto con 0 duplicados normalizados, identificadores únicos, categorías y tipos coherentes y exactamente cuatro opciones con letras de respuesta correctas en las objetivas. Se corrigieron 9 campos correct ausentes, 3 escapes dañados y delimitadores de fórmulas partidos. |
| **Exportación** | Conversión local del DOCX de práctica final a PDF en Word y WPS y revisión de 5 páginas (Word 2691 caracteres, WPS 2484). Pruebas de \mid mostrado como mid, letras B duplicadas y líneas vacías tras el encabezado de solución. |
| **Publicación** | verify:release y release-check diario comparan árbol limpio, HEAD, origin/main, etiqueta diaria, archivos de Release, commit de Pages y BUILD_ID en línea. Los diez pasos de docs/RELEASE.md evitan dejar cambios o etiquetas sin enviar. |
| **Editor** | Mis pruebas usa CSS Grid para título, duración, cantidad y acciones. En teléfonos, título en una fila, duración y total en otra y seis botones auto-fit que crecen con el texto. La CI qa:paper comprueba en navegador cortes de títulos y botones, separaciones de etiquetas de hasta 40px y altura de cabecera en 18 anchos (320–1440). Se retiran implementaciones duplicadas en 58/60. |
| **Espacios de filtros** | Los filtros de escritorio separados solo por espacios se amontonaban en un portátil de 1097px. Cuadrícula de cuatro columnas desde 1301px y de 2 a 3 por debajo. En móvil, dos columnas plegables con Limpiar y contador dentro. La CI ejecuta qa:filters y qa:paper a 22 anchos (320–1920) comprobando separaciones ≥8px, solapamiento, desbordamiento y cortes. |
| **Tarjetas** | En Ajustes, margen interior izquierdo de 1px ampliado a 18px (16/14px en móvil), con 10px entre secciones y alineación de títulos y filas. |
| **Repaso final** | Filas de plan y materiales, instrucciones de Mis pruebas, acceso al examen y tarjetas del último examen con margen horizontal interno de 20px para proteger títulos largos y botones. |
| **Nombres de repaso** | Los planes diarios sustituyen identificadores como FX-AI-mvz8... y GA-B0001 por títulos recortados a 14 caracteres. Si faltan, usar Pregunta del banco o Error. Se admiten dos líneas para planes largos. |
| **Materiales** | Números 01/02 a la izquierda en lugar de identificadores partidos. Títulos en dos líneas con ayudas. Tipo y Retirar siguen a la derecha. |
| **Etiquetas de IA** | Generar y comenzar usa aiConfigReady() para indicar generación por capítulo si la IA está configurada o que se requiere configurar la API, igual que Ajustes. |
| **Identificadores de ejemplo** | Las normas sustituyen GA-001 inexistente por los formatos reales GA-B0001 de álgebra y MA-0001 de análisis. |
| **Regresión** | Las 112 pruebas cubren finalPlanLabel, numeración de materiales, etiquetas dinámicas de IA, ejemplos, escrituras silenciosas, tamaño de paquete, cabeceras de caché, enlaces directos, claves de copia, búsqueda de identificadores, confirmación de repaso, capacidad, reintento de sincronización, lectura de opciones DOCX y diseño del editor de pruebas. Capturas a 1440/390/820 confirmaron márgenes y botones y títulos sin cortes en ajustes, repaso y edición. |
| **Verificar escritura** | Releer inmediatamente tras localStorage.setItem. Si falla en silencio o se agota la cuota, pasar a memoria con aviso y Exportar copia en la tarjeta de error para evitar confirmaciones falsas. |
| **Paquete dividido** | El inicio de Pages baja de 15,2MB a 3,0MB. Las 9651 preguntas se cargan aparte desde data/bank.json (12,8MB). El archivo único sin conexión en dist comparte identificador de compilación. |
| **Caché del índice** | La primera visita al banco guarda cuatro materias en IndexedDB y se renuevan al cambiar la compilación. Si falla la red se prueba la caché anterior antes de informar. Errores y notas siguen disponibles. |
| **Enlaces directos** | 404 emplea /?spa_redirect=… y restaura el fragmento incluso con sessionStorage vacío. Solo las rutas desconocidas vuelven a inicio. |
| **Caché** | Se retira la metaetiqueta Cache-Control forzada. Nombres de Service Worker con identificadores de compilación y registro con ?v=. Solo se admiten respuestas 200 sin Range, excluidos /api y el propio worker. |
| **IA y foco** | Un estado de IA no JSON indica falta de configuración con explicación. Al redibujar los filtros se restaura el foco. Si el foco queda en body al cerrar un diálogo, vuelve al título de la página. |
| **Control de publicación** | La CI ejecuta build:pages antes de publicar y qa:pages comprueba en navegador carga dividida, lecturas repetidas de IndexedDB y enlaces directos. Un inicio de más de 4MB o una reducción inferior al 25 % impide publicar. Total de 98 regresiones. |
| **Caché Cloudflare** | Se añaden _headers de Pages y notas de migración para validación inmediata del HTML, 1 hora de caché del banco con stale-while-revalidate y cabeceras de seguridad. GitHub Pages seguía sirviendo el sitio. |
| **Historial** | README abre solo el bloque reciente y pliega en details las 23 versiones hasta 2026-11-14. GitHub Releases usa una etiqueta diaria como v2026.11.15 / v2026.11.14 sin sufijos. Sitio, CHANGELOG, README y Release comparten resúmenes. |
| **Notificaciones** | Los cambios del día añaden solo entradas y resúmenes nuevos. Al arrancar se fusionan duplicados antiguos por fecha. Las cabeceras del historial y los avisos indican fecha y título. |
| **Claves de copia** | backupSafeState / backupSafeLibraries retiran solo state.sync.token y las credenciales de IA de primer nivel. Mantener blocks[].key, claves de adjuntos y prefs.apiNoticeDismissed recupera soluciones, formato de opciones y bloques de repaso al importar. |
| **Identificadores** | Las búsquedas #entry- / #bank- / #tpl- usan document.getElementById para que espacios, paréntesis y puntos no provoquen DOMException al navegar, desplazarse y resaltar tras guardar. |
| **Confirmación de repaso** | Antes de deshacer una validación, toggleReview cuenta los hitos posteriores completados. Su borrado en cascada requiere confirmación con la cifra. Si no hay ninguno, se deshace inmediatamente. |
| **Límites** | Solo el modo alternativo sin IndexedDB mantiene el límite de caracteres de 4MB. En los demás casos rige la cuota del navegador. Si se excede, se ofrece exportar o reintentar y se registra beforeunload. noteImageFits verifica imágenes de notas, páginas PDF, escaneos, portadas e imágenes de respuestas e informa de archivos rechazados. |
| **Reintentos** | pushSync admite tres intentos (esperas de 800ms/1600ms) solo ante errores de red o 5xx. Los códigos 409/401/413 y demás 4xx explican el fallo de inmediato. El 413 aconseja quitar imágenes de notas. PUT /api/state pasa de 6MB a 8MB. |
| **Exportar pruebas** | Extracción de finalPaperDocxDocumentXml. Cuatro opciones con formato key．text y apartado de respuestas de referencia y explicaciones con soluciones modelo, análisis, pasos y errores frecuentes. Word y WPS abrieron debug/test-paper.docx en 2 páginas. |
| **Correcciones** | En 21 respuestas de geometría que repetían el enunciado se usó una referencia provisional a la prueba antes de las conclusiones específicas del bloque siguiente. Sustituidos 10 textos provisionales. Opciones ausentes o null pasan a [] en todas las materias. Se cambiaron 30 exponentes vacíos ^{} por ^{\prime} y se reescribieron 27 grupos de distractores repetidos. Se verifican matrices de opciones y exponentes vacíos. |

### 2026-11-14 · Fiabilidad y publicación

**25 cambios · 25 grupos**

El respaldo en memoria y la copia de datos dañados protegen ante fallos de escritura. Recuperación de enlaces directos mediante 404, caché del Service Worker limitada a respuestas completas y mejoras de errores, foco, controles táctiles, blanco cálido, estados vacíos y conclusiones estadísticas. Se superaron 86 pruebas y ocho tamaños.

| Grupo | Cambios |
|---|---|
| **Almacenamiento alternativo** | Si falla la escritura local o se agota la cuota, los cambios quedan en memoria con aviso de exportación. Una escritura correcta restablece localStorage. |
| **Copia de datos dañados** | Al iniciar se copia el JSON inválido literalmente a key-corrupted-backup sin tocar el almacenamiento original. Se aconseja exportar antes de recuperar o restablecer. |
| **Enlaces directos** | Para rutas sin extensión como /gaodai y /shufen/bank, la página 404 restaura la ruta #/ correspondiente. |
| **Alcance de caché** | Service Worker v2 solo guarda respuestas 200 sin Range y omite /api y su propio archivo. La última página correcta sigue disponible sin conexión. |
| **Errores y foco** | Tarjeta global para errores y promesas no gestionadas con explicación sobre conservación de datos y opción de recargar. Navegar por fragmento enfoca el título para lectores de pantalla. Escape cierra la búsqueda y devuelve el foco al campo. aria-hidden sigue la visibilidad. Acciones principales móviles de 44px de altura. |
| **Interfaz** | Warm Academic refinado con fondo blanco cálido, paneles blancos, divisores finos y detalles ladrillo. Tipografía y altura uniformes en títulos, cuerpo, metadatos, botones y campos. Actualización de inicio, lista vacía de errores, introducción de normas, alcance del banco, repaso final y conclusiones estadísticas. El modo oscuro comparte variables. |
| **Cabecera móvil** | La cabecera de teléfonos y tabletas baja a unos 146px desde 247px. Marca, búsqueda, ajustes y notificaciones en una fila sobre pestañas separadas de materias y secciones principales. Indicadores iniciales en 2×2 y enlaces de materias más arriba. |
| **Acciones principales** | Se recupera el ajuste de acciones móviles a varias líneas. Botones, pestañas y cierres con áreas de 40 a 44px. Títulos y etiquetas largos se ajustan. |
| **Explorar banco** | En móvil, Filtros muestra de inicio fuente y total y despliega capítulos, tipos, formatos, plantillas y dificultad. Banco y resumen describen fuentes reales sin colecciones ausentes. Todos los filtros en ordenador. La primera pregunta sube de 787px a unos 544px. |
| **Resultados** | Preguntas de examen desplegadas por defecto con plegado individual. Filtros Todas, Errores y Sin responder para revisar sin recorrer 27 preguntas. |
| **Tablas móviles** | Normas y estadísticas en tarjetas apiladas que conservan nombres de campo, contenido y posición. Tablas de datos con etiquetas de columna. En ordenador se mantienen las tablas. |
| **Escritorio de inicio** | Registros recientes con minmax(0,1fr) y puntos suspensivos dentro de la columna. En teléfonos, progreso, registros y actividad en una columna. Tres columnas en ordenador y dos en tableta con actividad a todo el ancho sin solaparse. |
| **Organización** | STUDY DESK bajo el saludo agrupa estadísticas, progreso, registros recientes y actividad. Los enlaces de materia conservan cifras y colores. No se simulan progresos sin datos. |
| **Normas** | Cuatro destacados preceden a los bloques 01/02/03 de reglas de campos, ejemplos y mantenimiento con navegación derecha. Las tablas de tres columnas se vuelven tarjetas verticales etiquetadas en teléfono. |
| **Repaso final** | FINAL WORKFLOW separa creación de pruebas y realización del examen en tarjetas de etapas. El banco se prioriza sobre la generación por IA. Una columna en pantallas estrechas. |
| **Alcance del banco** | Los filtros muestran ámbito, condiciones y coincidencias. Al plegarlos en móvil se evitan recuentos repetidos y al desplegarlos vuelven todos los controles. |
| **Interpretación** | Cinco paneles explican día más activo, totales y materia principal, causa de error más común, capítulo más frecuente y notas media y máxima recientes. Los vacíos se indican expresamente. |
| **Acceso a IA** | Una fila fija de envío y diálogo desplazable de entrada asistida mantienen Generar y guardar visible en ordenador y accesible en pantallas pequeñas. |
| **Sincronización dañada** | Los archivos dañados del servidor generan GET /api/state 500 STATE_CORRUPTED y 409 al escribir. El control de estado informa de stateCorrupted y la ruta de copia. El cliente deja de reemplazar datos locales e indica que se conserva el original. El registro inicial omite contraseñas vacías o repetidas. |
| **Inicio** | Reducción de espacios del saludo y escritorio (34→22 / 34→24). La tarjeta de materia 4 termina cerca de 978px a 1440×1000 con espacio debajo. En móvil se mantiene una columna y tamaño de texto normal. |
| **Estado vacío** | Tres acciones iniciales permiten elegir una pregunta del banco, añadir a mano o usar entrada asistida. Los filtros sin resultados sugieren cambiar o limpiar condiciones sin datos ficticios. |
| **Documentación** | README, CHANGELOG, sitio y GitHub Release coinciden en 25 entradas / 25 grupos, 86 regresiones y 8 tamaños. La insignia de versión apunta a la compilación final. Nueve insignias de colores distintos. Historial en details. |
| **Publicación** | Fuentes, historial web, README, CHANGELOG y GitHub Release se publicaron juntos con identificadores iguales en línea y en el repositorio. Se quitaron las marcas de candidato y pendiente de esta versión. |
| **Control de pruebas** | Corregido el bloqueo de node --test en Windows marcando los directorios temporales como commonjs, comprobando el código de salida antes de que stopChild espere y envolviendo los callbacks de cierre SSRF en promesas. Las 86 pruebas terminaron con código 0 en unos 3 segundos. |
| **Tamaño táctil** | Hasta 1112px, marca y materias a 42px y 42px, búsqueda, ajustes y paginación a 40px, 40px y 40px. Áreas de al menos 40px en teléfono y tableta, incluso en horizontal. Ordenador sin cambios. |

<img src="assets/v2/20261114-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-13 · Warm Academic en todo el sitio

**22 cambios · 22 grupos**

Warm Academic unifica papel cálido, paneles blancos, bordes finos y sombras suaves con variables compartidas y jerarquía de títulos, texto, botones, campos, tarjetas y diálogos. Se añaden escritorio de estudio, racha y actividad de 7 días, hoja de respuestas y barras gris verdoso de horas valle de IA según la referencia. Ajustes de fórmulas, líneas de base en tres tamaños, cabecera móvil, fuentes, identificadores e historial plegado. Totales por materia de 1559 / 3522 / 1199 / 2883 = 9163. Las estadísticas extraen actividad de 14 días, comparaciones, causas y capítulos de errores, repasos y exámenes locales con estados vacíos explícitos. Se superaron 76 regresiones, calidad estricta, coherencia, fórmulas, seis tamaños en navegador y rendimiento. LaTeX recuperado en colecciones y ejercicios de manuales de economía con controles de datos. README pliega el historial previo y coincide con las 22 entradas / 22 grupos de este bloque.

| Grupo | Cambios |
|---|---|
| **Sistema visual** | Warm Academic comparte variables de papel, paneles, bordes y sombras. Los colores de materia se reservan para identificarlas y para gráficos. Niveles fijos para títulos, texto, ayudas, botones, campos, tarjetas y diálogos. El modo oscuro evita el negro puro. |
| **Escritorio** | Bajo el saludo se ven sin cambiar de página errores totales, pendientes, dominados, cumplimiento, sugerencias, progreso por materia, registros recientes, racha, repasos de 7 días y entrada por IA. |
| **Hoja de respuestas** | Toca cualquiera de los 27 números en áreas de 34px para desplazarte suavemente a la pregunta. Resaltan los números contestados. Tiempo, respuestas y Entregar quedan arriba. |
| **Horas valle** | La cola de IA y las barras tarifarias usan el gris verdoso de referencia (#B7C1AF) en leyenda, pista y días enteros de tarifa valle. La punta sigue en rojo ladrillo. |
| **Fracciones en línea** | Convertir las fracciones forzadas a formato grande en normales antes del renderizado en línea y mantener el tamaño de los bloques. En búsqueda de conceptos, dy/dx antes ocupaba 21,7px en un párrafo de 49,1px y ahora sigue la línea de base. |
| **Puntuación** | Un elemento inseparable math-tail une comas, puntos y dos puntos chinos a la fórmula anterior. Las fórmulas largas pasan de línea con su puntuación. |
| **Opciones con sangría** | El contenedor flexible md-option fija el ancho de la etiqueta A/B y deja el resto al texto. En exámenes exam-opt-text usa flex:1 y min-width:0 para ajustar fórmulas y enunciados junto a las etiquetas. |
| **Cajas en línea** | Las reglas finales de styles.css mantienen .math-inline-scroll en línea salvo .is-wide como bloque en línea desplazable. MathML mrow/mstyle siguen en modo matemático en línea a 1em sin antiguas reglas de bloque. |
| **Alineación** | Inspección de banco, errores, exámenes y búsqueda a 390 / 820 / 1440. Opciones, vistas previas, soluciones y fórmulas alineadas. text-wrap:pretty reduce puntuación aislada y líneas cortas. |
| **Lenguaje matemático** | Revisión de question / answer / standardSolution / detailedAnalysis / options en cuatro materias. No quedó LaTeX crudo fuera de las fórmulas. Capítulos y apartados en Unicode simple sin $...$ visible. |
| **Fórmulas de economía** | Se recuperó la notación aplanada x0.5, x1 y x2 de colecciones y manuales, incluida la utilidad, cuatro fracciones y solución de WE-9116, utilidad min y tasa de sustitución de WE-9117 y 13 conjuntos más de preguntas, opciones o soluciones. Se retiraron referencias a figuras ausentes y etiquetas A sueltas. |
| **Estadísticas** | Seis indicadores cubren total de errores, dominados y pendientes, tamaño del banco, plantillas, repasos de 30 días y exámenes entregados. Gráficos de actividad de 14 días, comparación de materias, causas, capítulos y resultados recientes a partir de errores, validaciones y exámenes locales. |
| **Estadísticas vacías** | Actividad, capítulos y exámenes ofrecen indicaciones y próximos pasos sin barras vacías. Los valores reales de 0 siguen visibles sin inventar progreso. |
| **Regresión** | Se añaden comprobaciones de estadísticas reales, estados vacíos e integración de vistas entre 76 pruebas. Tras cambiar fórmulas, opciones o estadísticas, coherencia y compilación vuelven a exigir calidad estricta, fórmulas, seis tamaños en navegador y rendimiento. |
| **Jerarquía** | Títulos, cuerpo, ayudas, controles y espacios de tarjetas uniformes. Accesos de repaso final de igual ancho. Ajustes agrupa tema, idioma, IA y sincronización. Índices de capítulos apilados en teléfono y tableta. Variables oscuras de lienzo, paneles, texto y bordes evitan el bajo contraste. |
| **Cabecera móvil** | Ocultación de subtítulos duplicados e iconos de tema e idioma en teléfono y tableta. Búsqueda en fila propia. Herramientas y texto del pie separados. Se quita la búsqueda duplicada del cuaderno. Inicio de tableta centrado verticalmente sin una pantalla de hueco antes del pie. |
| **Filtro de fuentes** | Solo se muestran fuentes con contenido. Álgebra, análisis y geometría omiten colecciones con 0 preguntas. Cambiar a una materia con 0 coincidencias restablece Todas. Inicio y resumen distinguen pruebas de acceso, manuales y colecciones. |
| **Identificadores** | Errores con A / M / G / E y banco y plantillas con GA / MA / GE / WE. Ejemplos actualizados y regla de numeración creciente matizada. |
| **Historial** | Se abren automáticamente los 8 grupos más recientes. Ajustes describe las novedades desplegadas sobre el historial plegado y retira la regla de 6 grupos. |
| **Sincronización** | LOCAL FIRST y ajustes del servidor explican almacenamiento local por defecto, exportación e importación de copias o sincronización iniciando server.js localmente y conectándose. |
| **Repositorio** | README reproduce el último bloque del sitio y pliega 19 versiones hasta 2026-11-10. Se corrigen recuentos de 109/115 preguntas, 30/57 entradas, tres resúmenes indefinidos y siete recuentos históricos de grupos. |
| **Publicaciones** | GitHub Releases mantiene un registro por fecha de contenido sin etiquetas duplicadas ni publicaciones divididas. README, CHANGELOG, sitio y Release comparten resumen. |

<img src="assets/v2/20261113-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-12 · Auditoría del sitio y controles de calidad

**13 cambios · 13 grupos**

Correcciones del diálogo de importación persistente, comportamiento estático 404/MIME, autenticación API, SSRF y límites de cuerpo. Nuevos controles CI de coherencia de compilación, bytes de skills, seis tamaños, exportación y reimportación y rendimiento. Se superaron 71 pruebas.

| Grupo | Cambios |
|---|---|
| **Servicio estático** | Si faltan JS/CSS/imágenes se devuelve 404.html con estado 404 en vez de inicio. Tipos MIME webmanifest, txt, xml y json y cabeceras nosniff, no-referrer, DENY y política de permisos en respuestas estáticas y JSON. |
| **Seguridad API** | Todas las rutas /api, incluida la de estado, exigen autenticación. Fuera de la interfaz de bucle local se genera contraseña si falta NOTEBOOK_TOKEN. Las comprobaciones de DNS y direcciones privadas rechazan localhost, redes internas y metadatos de nube como proveedores de IA. Cuerpos mayores de 6MB / 26MB reciben 413 y desconexión. |
| **Caché** | El Service Worker omite /api para excluir datos privados y respuestas de IA de Cache Storage. La caché sin conexión solo conserva páginas estáticas y recursos públicos. |
| **Protección de datos** | Cuando Confirmar importación termina la fusión se cierran los diálogos de conflicto y de importación y queda visible Ajustes. Los totales no disminuyen y se preservan los datos existentes. |
| **Copia y recuperación** | El flujo automatizado del navegador añadió un error desde el banco, guardó en el editor, exportó gzip desde Ajustes, descomprimió y comprobó app / version / entries, reimportó y confirmó totales y cierre de diálogos. |
| **Compilación** | Exigir identificadores iguales en raíz, dist y dist-pages, bytes idénticos en raíz y dist-pages, recursos estáticos iguales a src/static y HTML exportado conforme a la compilación. Cualquier diferencia supone fallo. |
| **Skills** | Regenerar skills.json y gzip desde skills/, comparar sus bytes con los archivos empaquetados y comprobar que los cuatro SKILL.md y los archivos de capítulos existen y tienen contenido. |
| **Interacción** | Las pruebas pulsan materias de inicio, fuentes, capítulos, apartados, seleccionar todos y limpiar capítulos de examen, nuevas notas, ajustes y novedades a 390×844, 360×800, 430×932, 834×1112, 1112×834 y 1440×1000. |
| **Rendimiento** | Mediciones de FCP 528ms, DOMContentLoaded 605ms, carga 610ms, cambio de banco 583ms y memoria dinámica JS 27MB. La CI aplica los límites de los scripts. |
| **Controles CI** | GitHub Actions ejecuta regresiones, instala Chromium, compila y verifica en orden coherencia de publicación, skills, seis tamaños de navegador, fórmulas y rendimiento. Un fallo obligatorio impide publicar. |
| **Verificación** | Auditoría de 1559 / 3522 / 1199 / 2883 = 9163. La diferencia con 8940 corresponde a los 223 ejercicios de economía del 11-12 sin perder 115 problemas. GA-B0868 incluye U\subset V. GA-B0157 da la matriz A y el vector b y pide x1. |
| **Seguridad** | Pruebas de servidor para archivos ausentes 404, MIME del manifiesto, acceso fuera de bucle local sin contraseña 401, dirección privada de IA 400 sin solicitud al proveedor y servicio operativo tras rechazar un cuerpo de 7MB con 413. |
| **Prevención** | Se alcanzaron 71 pruebas. La coherencia incluye seguridad del servidor y caché del SW. npm run check verifica compilación y skills. Repetir todos los controles tras cambios en código, banco, skills o configuración de compilación. |

<img src="assets/v2/20261112-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-11 · Ampliación del banco y filtros por apartado

**24 cambios · 24 grupos**

Se añadieron 343 apartados en 55 capítulos de cuatro materias. Banco, plantillas, exámenes y repaso final ofrecen capítulos antes de apartados. Se incorporaron 115 preguntas verificables (economía 100, álgebra 12, análisis 3) hasta 8940 en total. Se superaron 66 pruebas.

| Grupo | Cambios |
|---|---|
| **Flujo** | La IA usa por defecto el flujo choices[0].delta.content de OpenAI y los incrementos de bloques de contenido de Anthropic. El primer byte activa una función y los fragmentos se acumulan. Se admite JSON ordinario. Los flujos vacíos indican respuesta vacía. |
| **Campos** | La entrada asistida sigue 21 campos JSON por orden de llegada y estima el último según caracteres recibidos entre 8 y 88 %. Ejemplo «Recibidos 5 / 21 campos · 27 %». Análisis, escritura y finalización muestran 90 %, 96 %, 100 %. |
| **Preguntas** | Las listas questions en flujo cuentan preguntas completas y estiman la actual por caracteres entre 5 y 87 %, mostrando X / N recibidas. Fin de lote, fusión sin duplicados y validación de la prueba llegan a 92 %, 96 %, 100 %. |
| **Corrección** | La IA sigue objetos por pregunta del 70 % al 97 % antes de los resultados. La espera del primer lote refleja etapas reales entre 5 y 70 %, sin finalizar antes de tiempo ni fijar el porcentaje al recibir la respuesta. |
| **Caracteres OCR** | Los píxeles del lienzo estiman los caracteres previstos por página. El total real en flujo controla el avance del 8 % al 94 % con X reconocidos. La ruta documentada del servidor sin flujo sigue al 8 % hasta recibir respuesta. |
| **Organización** | Organización automática, búsqueda de conceptos por IA y autocompletado comparten flujo. Primer byte al 8 %, título, cuerpo, capítulo y etiquetas hasta el 85 %, retorno al 90 % y escritura terminada al 100 %. |
| **Porcentaje común** | Relleno, etiqueta y aria-valuenow usan el mismo entero redondeado para evitar discrepancias de 11,8 % frente a 12 %. Se impiden retrocesos y se termina explícitamente en 100 %. |
| **Regresión** | Campos y listas en flujo, porcentaje común, monotonía, cancelación y respuestas vacías elevan la cobertura a 66 pruebas. A 390 / 820 / 1440 la secuencia 6 % → 12 % → 27 % → 39 % coincidió con ancho, texto y aria sin desbordamiento ni errores de script. |
| **Línea de base** | MathML usa fórmulas en línea con interlineado y línea de base del texto. Matrices, fracciones, índices y exponentes ya no dejan puntuación aislada. Solo se desplazan fórmulas anchas. |
| **Dólares escapados** | Recuperar pares de dólares escapados como delimitadores, limpiar dólares accidentales en cases y pmatrix y conservar moneda literal sin $ sueltos ni LaTeX crudo. |
| **Barras inversas** | Recuperación de comandos del capítulo seis de álgebra GA-B0868 / GA-B0869 / GA-B0870 (U\subset V, v\in V, V=\mathbb{R}^2). Banco, exámenes y errores ya no muestran Usubset o mathbb crudos. |
| **Términos ingleses** | El detector de fórmulas sin delimitadores ignora expresiones como one-sided derivative en explicaciones de conceptos y conserva guiones y letras rectas. |
| **Control de datos** | Calidad y compilación detectan barras inversas ausentes. Las 66 pruebas siguen comprobando expresiones inglesas, delimitadores, anchos y líneas de base. |
| **Redacción matricial** | Se nombraron matrices en 599 enunciados. «Sea $...$» pasa a «Sea $A=...$» y los coeficientes identifican la matriz A. Las preguntas de rango, valores propios, determinante o resto van tras una coma con verbo explícito. Calidad y compilación rechazan matrices sin nombre o frases mal enlazadas. |
| **Índices** | advanced-algebra añade mapas de capítulo, apartado y método para Ejercicios seleccionados de álgebra superior con soluciones detalladas. mathematical-analysis indexa los 6 tomos y 1401 páginas de Demidóvich por ubicación y tipo. En ambas fuentes escaneadas se usa OCR solo para localizar material sin afirmar una transcripción completa. |
| **Incorporaciones** | Se añadieron 115 preguntas verificables, incluidos determinantes de álgebra GA-TX048/049/050 y GA-9001–GA-9009, análisis MA-TX070/071/072 y economía WE-9001–WE-9100 de elección única del banco complementario. Total de 8940 (1559 / 3522 / 1199 / 2660) con 590 ejercicios de manuales. Campos, comienzos de solución, cuatro opciones distintas y categorías superaron el control estricto. |
| **Apartados** | Los índices de los manuales dan en álgebra 10 capítulos y 72 apartados, análisis 23 y 81, geometría 6 y 44, economía 16 y 146, total 55 capítulos y 343 apartados. Cada capítulo conserva Mixtos y otros. Se retiran estrellas y acentos graves de los nombres. |
| **Filtros vinculados** | Banco, plantillas, diálogo de examen y repaso muestran solo apartados con contenido tras elegir capítulo. Cambiar de capítulo restablece apartado, contadores y estados vacíos en teléfono, tableta y ordenador sin desbordar. |
| **Banco** | Se depuraron 100 preguntas de elección única de economía (WE-9001–WE-9100 en 16 capítulos con respuestas y análisis originales). Se comprobaron 9 problemas de desarrollo del capítulo dos de determinantes de álgebra (GA-9001–GA-9009, incluidos regla de Cramer, interpolación y determinantes de Vandermonde) con enunciados, soluciones, conceptos y fallos habituales. |
| **Cuotas mínimas** | Control estricto, compilación, coherencia y auditoría Python sustituyen totales exactos, exactamente 10 por grupo y 15 por categoría de capítulo por mínimos. Se protegen totales, materias, 10 por grupo y diez tipos al crecer el banco. |
| **Repositorio** | README mueve Fuentes, compilación y código abierto entre Notas técnicas y Comentarios. Cantidades de 590 ejercicios de manual y 8940 en total. Fuentes y SHA256SUMS enlazan a v2026.11.11. Capturas de inicio e interfaz del 20261111. Total de 66 pruebas. |
| **Tamaño táctil** | Enlaces de repaso y cuaderno de 34px en ordenador, 38px en tableta y 40px en teléfono. Normas y ejemplos de materia a 34 / 40px, igual que los controles de cierre de diálogos y avisos a 34 / 40px. |
| **Texto auxiliar** | Etiquetas LOCAL FIRST, números de capítulos y totales de plantillas y etiquetas D1/3/7/15/30 de normas a 10px. MathML gestiona sus índices y exponentes. |
| **Auditoría histórica** | Cotejo de 20 fechas con días de compilación. Un solo bloque 11-11 y cantidades originales hasta 11-10. GitHub Releases mantiene una entrada por fecha. |

<img src="assets/v2/20261111-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-10 · Restauración de la interfaz y ajustes por dispositivo

**22 cambios · 22 grupos**

Se recuperan colores y diseño de 2ea474da con papel crema, acentos ladrillo, saludo con serifa y sombras de tarjetas. Se conserva el progreso real de entrada asistida, generación y corrección por IA, transferencias de notas y OCR. Ajustes táctiles y de texto en tres tamaños. Se superaron 57 pruebas.

| Grupo | Cambios |
|---|---|
| **Tablas** | El analizador tomaba barras verticales y 2–4 por fórmulas, desplazando datos de entrada a Requisitos y dejando Ubicación vacía. Markdown procesa filas completas con tres columnas alineadas y fórmulas en línea en las celdas. |
| **Barra móvil** | En teléfono y tableta, marca, búsqueda, materias, pestañas, repaso y cuaderno se desplazan con la página para que la cabecera de 150 a 234px deje libres las preguntas. Navegación fija en ordenador. |
| **Destacados** | «3 entradas» pasa a «3 destacados» para distinguirlos de 28 entradas / 28 grupos. Las firmas incluyen notifyItems. Los cambios del día solo notifican grupos modificados. Guardar instantáneas tras la entrega para evitar repeticiones al recargar. |
| **Repaso final** | Fecha, duración y cantidades solo en ajustes y materiales. Si faltan materiales se omiten selectores duplicados de errores y banco. Sin guion suelto cuando falta fecha. |
| **Ajustes** | El tamaño de la materia actual distingue sus cantidades del total del sitio. Se quita el rótulo equívoco v1. La primera visita da la bienvenida al cuaderno de cuatro materias. |
| **Tacto y lectura** | Iconos de cabecera y pie de 40×40px en móvil, 36px en tableta y ordenador. Limpiar, materias de repaso, enlaces y copia de plantillas alcanzan 34–40px. Acciones secundarias a 34px en vez de 25–32px. Subtítulo, etiquetas del pie y estado a 10,5–11px. |
| **Tarjetas** | Omitir insignias redundantes de pregunta objetiva, para completar o de desarrollo cuando el título ya lo indica. Mantenerlas en los demás casos sin alterar tipos ni filtros. |
| **Historial** | Retirado un carácter de retroceso dañado del 11-02, corregida geometría a 900 y 2751 a 2750. El desglose histórico figura como 8352 = 1500 + 3450 + 900 + 2400. Se elimina del README la afirmación contradictoria del 11-08 sobre mostrar 30 de 57 entradas y retirar accesibilidad. Se combinan estructura de fuentes, lenguajes y herramientas, compilación y código abierto para evitar repetir licencia, compilación y uso local. |
| **Publicaciones** | Una GitHub Release por fecha con etiquetas de fecha 11-09 v2026.11.09, 11-08 v2026.11.08 y 10-25 v2026.10.25. Retiradas versiones y etiquetas con sufijos como -2 a -10. |
| **Regresión** | Nuevas pruebas de separadores de tablas, firma de notificaciones, paleta, saludo, resumen duplicado de repaso, barra móvil y adaptación, junto con calidad estricta, coherencia y controles a 390 / 820 / 1440. |
| **Paleta** | Retorno al papel crema, acentos ladrillo, sombras y adornos de 2026.11.10-2ea474da. Se eliminan papel frío, detalles verde bosque, títulos sin serifa y supresión de sombras. |
| **Saludo** | Inicio saluda por el nombre configurado en ocho franjas desde antes del amanecer hasta la madrugada, pasando por mañana, mediodía, tarde, anochecer y noche. |
| **Bienvenida** | Regresan el diálogo cálido, sello circular, tarjetas de servicios, explicaciones y acciones Explorar / Ajustes sin estilo frío ni etiquetas inglesas. |
| **Iconos** | Marca, pie, campana, cierres, acentos y colores de estado vuelven al sistema cálido 2ea sin contornos fríos ni selección verde. |
| **Dispositivos** | A 390 / 820 / 1440 se comprueban saludo, bienvenida, errores, banco, plantillas, normas, notas, repaso y novedades. Estilo cálido, progreso y diseño sin desbordamiento ni errores de script. |
| **Madrugada** | De 23:00 a 05:00 la pregunta de materia propone dónde continuar mañana. De día pregunta dónde empezar para que el consejo nocturno invite al descanso. |
| **Tipografía** | En todos los dispositivos, subtítulo de marca a 10,5px, consejos y totales de inicio, recuentos de filtros y materias a 11px, insignias de avisos a 10px y etiquetas del cuaderno a 10px. Eliminado texto diminuto de 8,5–9,5px. |
| **Orientación** | Cuando faltan materiales se remite a la parte superior de la página en vez de a la esquina superior derecha para coincidir con el móvil. |
| **Progreso real** | Entrada asistida, generación y corrección por IA, transferencia de notas y OCR indican completados sobre total si se conoce o actividad si no. Se quitan etapas simuladas del 33 % y 67 %. |
| **Espera** | Desde la solicitud se actualiza cada 250 milisegundos con precisión de décimas (por ejemplo 5,2 segundos). Punto pulsante y etapas activadas por eventos mantienen la información al día. Los encabezados de añadidos del mismo día usan hora local en vez de UTC. |
| **Por pregunta** | La generación acumula lotes recibidos y muestra por ejemplo 6 / 27 antes de pedir más. Tras responder el modelo, la corrección verifica cada elemento y cede fotogramas de renderizado, actualizando etapas y progreso antes de abrir resultados. |
| **Controles** | Las pruebas rechazan porcentajes fijos, exigen precisión de 0,1 segundos, fin explícito y desaparición de paneles tras cancelar. A 390 / 820 / 1440 se verifica que no haya desbordamiento ni bloqueo de Cancelar. Total de 57 pruebas. |

<img src="assets/v2/20261110-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-09 · Tareas largas, fórmulas y lenguajes del repositorio

**28 cambios · 28 grupos**

Ampliación de notificaciones, exámenes, tareas y filtros con ajustes en fórmulas y números. Se marca el archivo generado de 15MB como linguist-generated para que las estadísticas reflejen las fuentes. Nuevas herramientas ejecutables de auditoría y empaquetado en Python, controles Shell, Makefile y validación de lenguajes. Bloque de 28 entradas / 28 grupos. Se superaron 51 pruebas, calidad estricta, coherencia y tres tamaños.

| Grupo | Cambios |
|---|---|
| **Marcar todo como leído** | Sustituye a Borrar todo. Se conservan los avisos. Si no hay pendientes, la acción desactivada lo indica. |
| **Insignia** | En teléfono, tableta y ordenador el contador rojo queda arriba a la derecha de la campana en vez de en la esquina de la página. |
| **Novedades** | Los avisos desplegados muestran fecha y título, resumen y tarjetas de grupos numeradas con nombre y texto. Las listas anticipan resúmenes o primeras entradas. Los títulos evitan el renderizado matemático y mantienen espacios junto a ·. |
| **Reglas** | Al elegir capítulos del banco estándar aparece Preguntas listas. Las reglas se muestran una vez al iniciar el examen y requieren aceptación. |
| **Redacción** | Los exámenes estándar usan respuestas de referencia locales. No se admite manuscrito y por prudencia puede recibir 0. Los resultados conservan soluciones y puntos clave. |
| **Tareas** | Tarjeta común inferior derecha con título, segundos transcurridos, etapas, progreso real y recuentos. Finalización, fallo y cancelación cambian controles y estado. Sin total conocido solo se muestra actividad. |
| **Entrada asistida** | Los errores siguen 4 etapas de organización, solicitud a IA, escritura y finalización. Etapa N / 4 y tiempo transcurrido sustituyen al mensaje genérico de carga. |
| **Generación y corrección** | La generación muestra generadas / total. Corrección en 4 etapas de lectura, evaluación por IA, revisión individual y resultados con etapa N / 4 y detalles actuales. |
| **Transferencias** | Importar PDF, exportar en lote y guardar escaneos cuentan páginas. La importación de archivos cuenta archivos. Mostrar completados / total si se conoce o actividad en caso contrario. |
| **OCR** | El reconocimiento de la página muestra preparación de imagen, reconocimiento y escritura con segundos y caracteres. Permite cancelar y conserva los errores. El progreso aparece sobre el diálogo de escaneo. |
| **Traducción y completado** | Traducción por IA, búsqueda de conceptos y autocompletado comparten etapas, completados / total, tiempo y gestión de fin, fallo y cancelación. |
| **Cancelación y pruebas** | Cancelar aborta la solicitud. Los errores conservan detalles y Cerrar. Las pruebas de conexión del progreso, totales conocidos y desconocidos, cancelación, diálogos y tres diseños elevan el total a 51. |
| **Fórmulas en línea** | Las expresiones cortas $$...$$ de una sola línea vuelven al texto. Solo matrices, casos, derivaciones multilínea y expresiones muy largas ocupan bloques. |
| **Listas** | El analizador conserva marcadores Markdown como -, * y 1. en puntos clave y fallos. Las listas mantienen líneas individuales con fórmulas cortas alineadas con el texto. |
| **Instrucciones** | Entrada asistida y generación por IA exigen frases completas en pasos y fallos y fórmulas en línea por defecto, sin símbolos aislados ni ecuaciones parciales. Contenido existente intacto. |
| **Dispositivos** | Errores, banco y exámenes a 390 / 820 / 1440 mostraron fórmulas en línea sin desbordamiento ni fallos. Pruebas de listas, expresiones cortas, matrices y fórmulas largas hasta 51 en total. |
| **Espacios** | Se conservan espacios junto al texto ordinario, entre idiomas, números y chino y alrededor de barras en resúmenes, novedades y soluciones, incluidas listas Markdown y 19 entradas / 19 grupos. |
| **Limpiar filtros** | Las barras de errores, banco y plantillas restablecen capítulo, tipo, formato, plantilla, dificultad, fecha, estrellas, orden y fuente. Desactivar sin filtros activos. Mostrar y anunciar cantidades. |
| **Fuentes** | Todas, pruebas de acceso y manuales se combinan con capítulos y tipos con recuentos coincidentes. Los filtros antiguos usan Todas por defecto. Enlaces de plantillas y conceptos limpian fuentes anteriores. |
| **Pruebas de filtros** | Restablecimiento, fuente, capítulo de plantilla y migración elevan el total a 51. A 390 / 820 / 1440 caben las tres barras con estados desactivados correctos y sin errores de script. |
| **Títulos** | Insertar espacios ausentes tras ## y ### antes del renderizado para separar bien las secciones de conocimientos y hacer coincidir títulos, índice y texto. |
| **Negrita china** | Reconocer el cierre de negrita antes de texto y puntuación chinos, incluido el ejemplo Uso 1, sin cambiar ** en fórmulas. |
| **Fórmulas largas** | Conservar fórmulas en línea de demostraciones largas antes confundidas con dólares sin pareja. Mantener paréntesis iniciales, λ, puntos unidos y desplazamiento horizontal. |
| **Opciones** | En la opción A de GA-B0328 y GA-B0388 se corrigen saltos inválidos visibles como barra inversa e y por casos de dos filas como en las demás opciones. Respuesta D sin cambios. |
| **Repeticiones** | Se eliminan 60 frases finales repetidas y se añaden controles de calidad y compilación sobre comandos ilegales de triple barra inversa, repeticiones, títulos sin espacio y negrita china. Se superaron 42 regresiones Markdown y las 51 pruebas. |
| **Lenguajes** | index.html generado de 15MB marcado linguist-generated. GitHub Languages cuenta la plantilla de 32KB, JS, CSS, Python, Shell y Makefile en vez de mostrar solo HTML / JavaScript / CSS. |
| **Herramientas** | Auditoría y empaquetado en Python, controles Shell y Makefile independientes de los directorios del autor mediante python tools/audit_bank.py --strict-difficulty, python tools/package-source.py --all, bash tools/check.sh y make check. |
| **Control de lenguajes** | npm run check y CI verifican fuentes HTML, CSS, JavaScript, Python, Shell y Makefile, al menos 12KB de Python y marcado correcto del archivo generado para evitar estadísticas de solo HTML. |

<img src="assets/v2/20261109e-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-08 · Fórmulas, página de examen y progreso

**57 cambios · 57 grupos**

La versión del 11-8 añadió 3 mejoras del progreso de IA a los 54 cambios iniciales. Entrada asistida, generación y corrección muestran etapas reales y duración. La generación cuenta preguntas y su cancelación aborta sin abrir las reglas. Si se cancela la corrección se usan respuestas de referencia. Se superaron 40 pruebas, calidad estricta y coherencia para 57 entradas / 57 grupos.

| Grupo | Cambios |
|---|---|
| **Progreso real** | Entrada de errores, generación y corrección por IA comparten progreso. La generación cuenta preguntas recibidas frente al total. Entrada y corrección muestran etapas reales y tiempo transcurrido. Sin total conocido se indica paso N / M sin porcentajes. |
| **Cancelación y errores** | Cancelar la generación aborta la solicitud de red y los resultados tardíos no pueden abrir las reglas. Al cancelar la corrección por IA se usan las respuestas de referencia. Los objetos vacíos y campos ausentes ya no causan errores de valor nulo. |
| **Controles** | Las pruebas del componente, la conexión de tres recorridos, la cancelación y la corrección vacía elevan la cobertura a 40 con calidad estricta y coherencia. Las fuentes de publicación omiten los ganchos de depuración. |
| **Barra de inicio** | En móvil y tableta, historial, idioma, ajustes y notificaciones vuelven a ser botones en línea con ajuste en el pie. Quedan libres la tarjeta de repaso y el subtítulo y se conservan áreas de 36px y foco de teclado. |
| **Historial unificado** | Tres bloques del 2026-11-08 se reúnen en 57 entradas sobre lectura, interfaz y correcciones de auditoría. Se mantienen grupos válidos incluida accesibilidad. Se eliminan duplicados y cifras intermedias (28/30 pruebas, 203/287 archivos). Las fechas de compilación dejan de sustituir las históricas. |
| **Fechas** | Se deja de imponer la fecha de compilación al primer bloque. Calidad verifica un bloque por fecha, ausencia de fechas futuras y totales por bloque de README y CHANGELOG. Entradas divididas o futuras bloquean la compilación. |
| **Insignias** | Nueve colores distintos en README, naranja, rojo, verde, azul, ámbar, morado, magenta, cian y azul pizarra. RELEASE enlaza a la etiqueta y VERSION a la compilación. |
| **Rutas** | A 390 / 820 / 1440 se comprobaron inicio, resumen, errores, plantillas, banco, normas, notas, repaso e historial. La barra deja libre el contenido. Sin desbordamiento ni fallos. Las fórmulas largas se desplazan localmente. |
| **Archivos** | Se regeneraron dist, dist-pages, 四科错题本.html, ZIP del sitio estático, source.zip y SHA256SUMS. La captura del historial usa 20261108e y README y Release apuntan a la misma compilación. |
| **Documentación** | README, CHANGELOG y GitHub Releases usan un historial con las 57 entradas / 57 grupos desplegados y bloques anteriores conservados. Se cotejaron recuentos, enlaces y capturas del repositorio con la compilación en línea. |
| **Pruebas de referencia** | Se añadieron pruebas de progreso y cancelación con totales conocidos y desconocidos, tres recorridos, interrupción de generación y corrección vacía. Las 40 pruebas complementan calidad estricta y coherencia. |
| **Renderizado permitido** | Corregidas pérdidas de texto Markdown y etiquetas escapadas interpretadas como fórmulas. Se conservan negrita, cursiva en línea y signos angulares literales. Se retiran etiquetas desconocidas conservando texto y se eliminan por completo los árboles script e iframe. Pruebas añadidas. |
| **Tablas** | Banco, errores y notas presentan filas Markdown como tablas y no como $...$, conservando fórmulas en línea en las celdas. |
| **Accesibilidad** | Las pestañas de materia añaden role="tablist" y aria-label. Etiquetas de marca e inicio coinciden con el texto visible. --faint cumple el contraste con #5f665c en claro y #9aa091 en oscuro. |
| **PDF** | Las promesas de carga fallidas salen de la caché para reintentar tras un error de red sin recargar. |
| **Contraseña LAN** | Sin NOTEBOOK_TOKEN, node server.js --lan genera y muestra una contraseña aleatoria y bloquea el acceso si falla. Sin contraseña se devuelve 401. |
| **Credenciales** | El servicio local ignora las credenciales de ~/.dsh salvo activación explícita de ALLOW_DSH_CREDENTIAL_REUSE=1. |
| **Impresión** | Se omite LOCAL FIRST al imprimir y se corrigen los registros de arranque de tres a cuatro materias. |
| **Copias reducidas** | Las copias v4 predeterminadas incluyen errores del usuario, plantillas y ejercicios personalizados, notas y ajustes. Excluir 8825 preguntas y 118 plantillas integradas impide que una importación revierta contenidos incluidos. |
| **Skills integrados** | Los cuatro skills se cargan primero desde skills/ del repositorio. Los clones limpios compilan sin SKILLS_ROOT ni el directorio personal del autor. |
| **Sin conexión** | Un Service Worker guarda la primera página cargada correctamente para recargarla sin conexión y da prioridad a la red en el alojamiento estático. |
| **Recursos estáticos** | Se añaden robots.txt, sitemap.xml, manifest.webmanifest, favicon.svg, 404.html y metadatos canonical/og/twitter. Compilación y publicación copian estos archivos. |
| **Rutas desconocidas** | Un enlace #/ inválido indica página ausente y corrige la dirección a inicio o al resumen de la materia actual. |
| **Plantillas** | Inicio y resumen cuentan las plantillas personalizadas igual que la biblioteca. Economía abandona la cifra fija de 16. |
| **Claves** | Ajustes indica que las claves API se quedan en localStorage, no se exportan y se deben volver a introducir en otros dispositivos. |
| **Idiomas** | README sustituye la afirmación de 10 idiomas integrados por chino simplificado integrado, chino tradicional parcial y 8 generados mediante la IA configurada. Insignia Chinese + AI. |
| **Scripts** | Tres scripts usan puertos dinámicos, servidores temporales, cierre automático de la bienvenida y datos iniciales aislados. Lectura de claves i18n desde las fuentes. Los controles de fórmulas ya no necesitan Python. |
| **Cabeceras** | Inicio, resumen, errores, banco, plantillas, normas, notas y repaso alinean títulos, subtítulos y acciones abajo en ordenador y los apilan en dispositivos pequeños. Subtítulos limitados, botones ajustables y divisores alineados protegen los títulos. |
| **Cuaderno** | Estantes y tarjetas de conocimientos en ordenador del mismo ancho que los demás contenidos. Revisión de tamaños de cuerpo, etiquetas y pie. En teléfono se recupera una columna. |
| **Etapas** | La etapa elegida de creación o realización de examen recibe franja izquierda, fondo tintado y anillo de foco de teclado. Etapas inactivas de menor contraste. Una columna en teléfonos. |
| **Detalle histórico** | Las 12 entradas largas del 11-02 se dividen en 26 grupos de repaso, pruebas, exámenes, blancos, fórmulas de documentos, puntuación máxima, saltos de exportación, conservación al borrar, ampliación, tipos, depuración, reconstrucción, diseño de corrección, puntuación sin respuesta, dificultad en resultados, enunciados, respuestas objetivas, pruebas aleatorias, corrección por IA, búsqueda de conceptos, fórmulas y escritura, materias y skills, fuentes, código abierto, adaptación y coherencia del repositorio. Fusionados tres bloques del 11-08 sin duplicados. |
| **Limpieza** | Se quitan notas repetidas tras la tabla del 11-01. Títulos del 10-30 normalizados como fecha · tema. Consolidación del 11-08 manteniendo fechas históricas finales independientes de compilaciones. |
| **Repositorio** | La captura 20261108c se mueve del final del 10-31 a su versión. Se documenta una base de 8352 con 10 preguntas de cada formato objetivo, para completar y de desarrollo por capítulo y nivel de 1 a 5★ más 575 suplementos de manual fuera de cuotas. Anchos de ajustes en tableta y ordenador de 780 / 860. |
| **Control histórico** | qa-site-consistency compara fechas, títulos, entradas, grupos y filas de tablas del README con cada bloque histórico y verifica la posición de capturas. Diferencias o archivos ausentes hacen fallar la compilación. |
| **Adaptación** | A 390 / 820 / 1440 se revisaron inicio, resumen, errores, plantillas, banco y normas de cada materia, además de notas, repaso e historial. Sin desbordamiento ni errores de script. Las fórmulas largas se desplazan dentro de sus bloques. |
| **Lectura** | Solo abrir una notificación concreta la marca como leída. Abrir o cerrar el panel deja intactos el contador y la insignia de no leídos. |
| **Texto visible** | Se sustituyen aria-label contradictorios de marca y enlaces móviles por indicaciones title. El texto claro del repositorio sube a 10,5px y los textos de 9–9,5px a 10px. |
| **Reclasificación** | Pasan a cálculo 150 aplicaciones de álgebra con un mero prefijo contextual genérico y 100 análisis de errores sin señales de diagnóstico. Títulos alineados y cifras de 8825 / 55 / 825 conservadas con 10 por grupo. |
| **Calidad** | Control, compilación y pruebas rechazan prefijos artificiales de aplicación, análisis de errores algebraicos sin evidencia diagnóstica y categorías de títulos ajenos a manuales que no coincidan con category. |
| **Archivo fuente** | Se reconstruye source.zip desde el árbol de trabajo sin node_modules, dist, copias, debug ni resultados generados. SHA256SUMS incluido. Pasaron extracción, npm ci, 40 pruebas, compilación y control estricto. |
| **Límites** | README mantiene como limitaciones el análisis inicial de un archivo de 14,9MB, los campos integrados verification/relatedEntries vacíos y algunos templateId ausentes. |
| **Avisos duplicados** | Solo se muestra una alerta idéntica si se corrompe el almacenamiento o se bloquea la recuperación, incluso tras escrituras repetidas. |
| **Transferencia** | Al añadir errores del banco se conservan opciones A–D separadas por líneas vacías y fórmulas renderizadas en los detalles. |
| **Delimitadores** | Reconocer expresiones sin delimitar como 1/n < b-a en chino. Normalizar dólares, índices y exponentes Unicode, lim y fracciones chinas. En 92837 campos de banco, errores y exámenes, texto bruto=0 y tokens de fórmula=0. |
| **MathML** | Cambio de display:inline a display:inline math con hijos en revert. Fracciones, matrices, índices y exponentes superan la restricción de línea de texto de 15px conservando la alineación con los números. |
| **Apartados** | Las demostraciones y soluciones abren párrafos para (1), (2) y similares. En teléfono las fórmulas largas espaciadas se desplazan localmente sin mover líneas posteriores. |
| **Matrices y pasos** | Recuperados saltos de fila de vmatrix en 3 problemas de análisis. Se eliminan acentos graves sin pareja en 62 pasos y operadores colgantes en 7, restituyendo las fórmulas completas. |
| **Títulos** | Se eliminan sufijos · N★ repetidos de 2400 títulos de economía. Solo las insignias muestran estrellas y los títulos quedan intactos. |
| **Terminología** | Se uniforman 6 menciones en idiomas mezclados de la propiedad arquimediana en análisis y se corrigen 4 saltos antes del término. |
| **Acciones móviles** | Acciones de banco y errores en dos columnas, incluida Copiar Markdown. Se revisan matrices, fracciones y apartados en banco, errores y exámenes a 390 / 820 / 1440. |
| **Pruebas matemáticas** | Aritmética china, protección de fechas e identificadores, conservación de opciones, cajas MathML y dos columnas móviles elevan las pruebas a 40 junto a calidad estricta y coherencia. |
| **Barra fija** | Un contenedor adherente de altura fija mantiene visibles tiempo, total contestado y Entregar a lo largo de la prueba. Cambiar la barra no desplaza el texto. |
| **Plegado automático** | Al bajar una pantalla, la barra se contrae y sigue estrecha al subir parcialmente. Volver al inicio recupera los datos completos. |
| **Ordenador** | Pasar el puntero despliega, retirarlo pliega y un clic alterna los estados. Entregar y Salir temporalmente evitan cambios involuntarios y conservan el desplazamiento. |
| **Tacto** | Teléfonos y tabletas alternan al tocar. Arrastrar hacia abajo sobre la barra la despliega sin volver al inicio de la prueba ni desplazar el punto de contacto. |
| **Parpadeo** | Se quitan transiciones de altura, margen interno y separación. Se mide de nuevo el contenedor fijo tras cambiar idioma y etiquetas largas. El ajuste a varias líneas evita desbordamientos y cambios repetidos. |
| **Examen** | Pruebas de posición adherente, contenedor fijo, protección superior, despliegue automático solo al principio, puntero y clic en ordenador y toque y arrastre en móvil. A 390 / 820 / 1440 en diez idiomas no hubo desbordamientos ni errores de script. |

<img src="assets/v2/20261108e-changelog.png" alt="Historial de versiones" width="820">

### 2026-11-07 · Tipografía y coherencia del repositorio

**9 cambios · 9 grupos**

Se excluyeron números de capítulo y estrellas de las fórmulas, se recuperó la jerarquía de títulos de banco, plantillas y errores y se comprobaron 16 fechas. Se quitó la referencia futura al 11-06 del 11-05. README, CHANGELOG y capturas armonizados y revisión del diseño y desplazamiento de fórmulas en teléfono, tableta y ordenador.

| Grupo | Cambios |
|---|---|
| **Títulos del banco** | El texto sencillo evita partir «Economía · 2★» en tres líneas. La página se titula Banco de ejercicios con un subtítulo sobre pruebas de acceso y manuales. |
| **Jerarquía** | Encabezados ocultos de segundo nivel en banco, plantillas y errores. Las secciones de plantillas pasan de h5 a h4 con el mismo tamaño y orden más claro para lectores de pantalla. |
| **Fechas** | Se cotejaron 16 fechas con el día de compilación. Se retiró la mención al 11-06 del 11-05 para limitar cada bloque a su fecha. |
| **Documentación** | README, CHANGELOG y README de GitHub coinciden para el 11-07 en 9 entradas / 9 grupos. Se verificaron nueve colores distintos de insignias y capturas del 20261107. |
| **Dispositivos** | A 390 / 820 / 1440 se revisaron inicio, los cuatro resúmenes, errores, plantillas, bancos, normas, notas, repaso final e historial. Sin desbordamientos ni errores de script. Desplazamiento local de fórmulas largas. |
| **Delimitadores** | Los dólares sueltos de los errores ya no exponen el LaTeX posterior. Fórmulas en línea y en bloque y la x de bloques de código se muestran correctamente. |
| **Matrices y transpuestas** | Se corrigieron exponentes de transposición, índices y expresiones largas en demostraciones matriciales. Los bloques se desplazan horizontalmente sin mezclar comandos crudos con texto. |
| **Puntos clave** | Restitución de pasos truncados en 23 ejercicios (15 de álgebra y 8 de geometría) reuniendo fórmulas partidas. |
| **Controles** | Las pruebas Markdown cuentan fórmulas y detectan dólares sueltos y LaTeX visible. El control de calidad y la compilación fallan si hay fórmulas truncadas o dólares sin pareja. |

### 2026-11-06 · Fechas, compilaciones y festivos

**3 cambios · 3 grupos**

Los identificadores de compilación usan la fecha local real. Se eliminó la fecha fija 2026-11-05 del historial y la documentación. Comprobar compilación, tres tamaños y documentos antes de publicar. Adopción del calendario festivo de 2027 de la Oficina General del Consejo de Estado para las tarifas punta en festivos y jornadas laborales compensatorias.

| Grupo | Cambios |
|---|---|
| **Fechas** | La fecha local sustituye a la constante 2026.11.05. Esta compilación, su historial y los documentos indican 2026-11-06. |
| **Publicación** | Antes de publicar, comparar identificador de compilación, historial, README y páginas en línea en tres tamaños de dispositivo para mantener la coherencia entre fechas de versiones y documentos. |
| **Festivos de 2027** | El aviso oficial de 2027 incluye, en formato mes/día, Año Nuevo 1/1–1/3, Fiesta de la Primavera 2/5–2/13, Qingming 4/3–4/5, Día del Trabajo 5/1–5/5, Barcos de Dragón 6/9, Medio Otoño 9/15 y Fiesta Nacional 10/1–10/7. Las jornadas compensatorias 1/31, 2/14, 5/8, 9/26 y 10/9 aplican el horario punta de los días laborables. |

### 2026-11-05 · Protección de datos, fórmulas y código abierto

**47 cambios · 47 grupos**

Actualización de los cuatro skills, la búsqueda de conceptos y la presentación matemática. Se reescribieron 150 demostraciones y 46 contraejemplos, se corrigieron opciones repetidas en 187 preguntas y se añadieron 575 ejercicios de manual. Revisión de 8825 elementos con más de 200 correcciones. Refuerzo del guardado, copias y fusión entre pestañas.

| Grupo | Cambios |
|---|---|
| **Skills** | Regeneración de los skills incluidos con nuevos ch01–ch10 de advanced-algebra, revisión de ch01–ch23 de mathematical-analysis, seis capítulos actualizados de analytic-geometry y un capítulo introductorio 0 que eleva western-economics a 17 capítulos. |
| **Búsqueda** | La coincidencia de títulos ignora 的 y 性 para que continuidad de funciones encuentre el capítulo cuatro y no el uno. La IA no puede sustituir explicaciones locales directas por un aviso sin resultados. Regenerado skills.json. |
| **Fórmulas** | Banco, errores y explicaciones de examen usan Markdown + Temml sin LaTeX expuesto. La búsqueda por capítulos incluye coincidencias del cuerpo para localizar ecuaciones normales en el capítulo tres. |
| **Alineación** | Las fórmulas en línea siguen el texto y las largas se desplazan. Banco, errores, exámenes y conceptos comparten fuentes, interlineado y línea de base numérica sin flotación, recortes ni desajustes entre dispositivos. |
| **Interfaz** | Sin caracteres huérfanos en títulos nocturnos. Con 0 errores se muestran 0 errores y una vista vacía sin fecha reciente ficticia. Normas con GA / MA / GE / WE y dólares dobles para bloques. Pie con prioridad local e importación y exportación de copias. En móvil, normas con columnas 24/50/26 y plantillas con una columna de capítulos. |
| **Repositorio** | Se mantienen nueve colores de insignia. Geometría tiene 1199 ejercicios. Se añaden 3554833568@qq.com y cuatro enlaces de skills. Historial y capturas del 2026-11-05. |
| **Skills abiertos** | Se añaden directorios advanced-algebra, mathematical-analysis, analytic-geometry y western-economics en skills/ con fuentes, derechos y restricciones de estudio personal. |
| **Calidad** | Se sustituyen 150 soluciones de teoremas de una línea o genéricas por demostraciones aptas para examen con hipótesis, definiciones o teoremas, razonamiento paso a paso y conclusiones. |
| **Tipos** | Se eliminan tareas de demostración o derivación de 37 preguntas objetivas (18 para completar + 19 de elección). Las definiciones de límite piden N o δ, las sucesiones de funciones piden límites y las comparaciones económicas una conclusión. |
| **Dispositivos** | Fórmulas del banco, errores y exámenes alineadas con el texto. Los números sueltos permanecen en línea y se recuperan filas y columnas de matrices. Bloques largos desplazables con indicaciones. Limpieza de expresiones rotas y LaTeX sin interpretar. |
| **Razonamiento** | Se reescribieron 46 contraejemplos dañados por cambios ·2 y se corrigieron 3 discusiones por casos que solo daban fórmulas. Las respuestas de 150 demostraciones exponen la conclusión directamente. |
| **Manuales** | Se incorporaron 575 ejercicios, 47 de álgebra, 69 de análisis, 299 de geometría y 160 de economía con enunciados originales, soluciones modelo, conceptos y fallos frecuentes. Se mantienen las 8352 preguntas originales y las funciones de la página. |
| **Saltos de línea** | Se retira el límite de 20ch del título de inicio para evitar un último carácter suelto. Las fórmulas en línea de opciones y soluciones mantienen unido «A. Siempre que AB esté definido, AB=BA». |
| **Diseño** | Jerarquía de títulos, ancho del cuerpo, espacios de cabeceras y tarjetas armonizados en inicio, resumen, errores, banco, plantillas, normas, notas, repaso e historial. Títulos con serifa y cuerpo sin serifa con tamaños para teléfono, tableta y ordenador. |
| **Opciones únicas** | Se revisaron 8825 problemas y se corrigieron 187 objetivos con variantes de fórmulas duplicadas. Se conserva la única respuesta correcta y su letra y se sustituyen distractores por cambios distintos de condiciones o signos. |
| **Cuotas** | Comprobados 55 capítulos × 5 estrellas × 3 formatos = 825 grupos con al menos 10 cada uno. Sin necesidad de relleno. minQuota bloquea la compilación si algún grupo tiene menos de 10. |
| **Factor 2** | Se buscaron multiplicaciones espurias por 2 en enunciados, respuestas, soluciones, análisis y opciones de 8825 ejercicios. La compilación rechaza ·2 al final de preguntas, respuestas, soluciones y opciones. |
| **Inicio de soluciones** | Se uniformaron 1866 soluciones de desarrollo con Demostración o Solución según la tarea, sin cambiar respuestas ni análisis. La compilación exige Solución, Demostración o Respuesta. |
| **Control de páginas** | tools/qa-site-consistency.js comprueba totales, cantidades por materia y fechas hasta el día de compilación. Rechaza mezclas de prefijos del banco y de errores, recuentos obsoletos y menciones contradictorias sobre uso solo local y alojamiento propio. |
| **Protección** | La migración conserva fichas, adjuntos, dominio y repasos si falta clearEpoch. En caso de corrupción se guardan los bytes originales de localStorage para descargar una recuperación en vez de escribir un estado vacío. |
| **Sincronización** | Se separan los contadores de edición local de la revisión CAS del servidor. Un 409, un estado de nube más reciente al arrancar o una consulta en segundo plano no pueden sobrescribir cambios pendientes en silencio. Las respuestas antiguas de subida no pueden cambiar la fecha ni marcar como sincronizadas ediciones más recientes. |
| **Limpieza** | Retirado material de capítulos añadido al análisis y los fallos de álgebra GA-TX005/014/024/030/043. Completadas las conclusiones de GA-TX005/014/043. Verificados de nuevo determinante y solución de mínimos cuadrados de GA-TX043 sin redondeo prematuro. Reasignados 547 ejercicios antiguos por capítulo y concepto conservando legacyTemplateId. Se sustituyen finales de demostración por resultados en 30 cálculos. |
| **Corrección de simulacros** | La vista previa del editor muestra todas las opciones. Insertar material de repaso conserva options/correct, solución modelo, análisis, pasos y errores frecuentes. Tanto la preparación de pruebas por IA como el examen verifican opciones A–D distintas y no vacías con una correcta. |
| **Regresión** | Se añaden 18 pruebas de comportamiento y GitHub Actions sobre migración, corrupción, localStorage desactivado, rutas incorrectas, enlaces Markdown inseguros, marcadores de blancos, conflictos de sincronización, skills portátiles, límites de rutas estáticas y páginas generadas. |
| **Matrices de Word** | Matrices y funciones a trozos OMML nativas con xmlns:m en document.xml en vez de texto como (2 3 -3 …). Se duplicaron 25 separadores de barra inversa simple de cases en análisis y geometría. Conversión de \ne en ≠ en opciones. Repaginación en Word y revisión de páginas PDF. |
| **Notación** | En MA-0451–MA-0504 sobre continuidad se sustituyen igualdades incorrectas por \Rightarrow o \iff en 54 casos y se denominan proposiciones. Recuperadas 6 respuestas de blancos sustituidas por error. Las condiciones del valor intermedio sitúan μ entre f(a) y f(b). |
| **Conclusiones** | Se sustituyen finales genéricos de 150 respuestas de teoremas por afirmaciones concretas como continuidad de f en x0. Demostraciones completas en standardSolution. El control estricto rechaza respuestas y soluciones provisionales idénticas. |
| **Respuestas de demostración** | Conclusiones reales en vez de finales genéricos en otras 405 preguntas (álgebra 163, análisis 195, geometría 47). Pruebas completas en standardSolution y rechazo de respuestas vagas. |
| **Proposiciones** | Se reemplazan 46 respuestas siempre verdaderas por juicios motivados. MA-0810 es falsa con contraejemplo por falta de hipótesis de L’Hôpital. MA-1557 carece de condiciones de sustitución. Corregidas igualdades por implicación o equivalencia en 18 enunciados. |
| **Revisión individual** | Se auditaron 8825 ejercicios por materia (1547 álgebra, 3519 análisis, 1199 geometría, 2560 economía). Más de 200 correcciones, entre ellas respuestas contradictorias MA-0075/0079/0093, planos tangentes GE-B758/788/818/848/878, 13 respuestas de geometría ausentes, 9 derivaciones o notas editoriales de economía y 31 respuestas incompletas de álgebra. Reclasificadas 75 preguntas de análisis mal etiquetadas. |
| **Categorías** | Se reasignaron 75 preguntas de contraejemplo o existencia de los capítulos nueve a trece de análisis. Se trasladaron 25 de elección y 25 de juicio a distinciones conceptuales y 25 blancos de corrección a fórmulas para completar. Títulos, etiquetas, conceptos y métodos actualizados sin cambiar matemáticas. Totales de calidad y compilación de 875 conceptuales, 850 blancos de fórmulas y 750 contraejemplos. Los conceptos admiten elección o juicio. |
| **Reescritura de opciones** | Distractores genéricos sustituidos en 40 problemas. Eliminación gaussiana independiente en 30 problemas de rango de matrices de álgebra 3×3 / 4×4 para obtener candidatos distintos 0/1/2/3 o 1/2/3/4. Para 10 de geometría se ofrecen dos familias de generatrices, una, superficie no reglada o indeterminación. Se mantienen letras y enunciados. |
| **Símbolos** | Reparación de 107 campos en 27 preguntas, recuperando \Rightarrow / \iff en lugar de = y \not en lugar de -. Corregidos 6 cuadrados negativos como \sqrt{-4^2+...}, separadores de fila de GE-TX202 y ≠ guardado como salto de línea. |
| **Blancos** | Se convierten 20 comparaciones de geometría en resultados únicos (5 ecuaciones generales de esfera, 10 tipos de superficie y 5 de cónica). Se reducen 43 comparaciones de economía a acuerdo, desacuerdo o acuerdo parcial. Los análisis conservan ambos métodos. |
| **Concordancia** | Resueltas 11 respuestas incoherentes o incompletas, incluidas reducibilidad sobre R en GA-B0116/0117, unicidad t≠7 en GA-B0386/0387, ortogonalidad a=0 en GA-B1286/1287, signos del producto mixto en GE-B145/146/147 y signos igual finales ausentes en MA-3338/3343. |
| **Generación por IA** | Rechazar paréntesis de elección sin ese tipo, menos de 4 opciones, opciones vacías o duplicadas, blancos sin ____ y respuestas ausentes. Volver al banco estándar. |
| **Calibración de interfaz** | Títulos de inicio limitados a 58px e interiores a 34px. Acciones alineadas abajo en ordenador y arriba en móvil. El texto de almacenamiento estático menciona guardado local y transferencia de copias sin server.js. Se reemplaza el antetítulo inglés repetido por FINAL REVIEW / Repaso y pruebas. Apéndice de normas sin · para evitar detección matemática. Historial con 6 grupos por defecto y Desplegar todo. |
| **Signos** | Simplificación de coeficientes racionales en 57 ejercicios de completar cuadrados de álgebra con 154 casos de +-, denominadores negativos y fracciones anidadas. Recuperados signos simples y fracciones normales. La búsqueda de +-, -+ y denominadores negativos en cuatro materias dio 0 resultados. |
| **Control de calidad** | Control estricto y compilación rechazan ≥2 opciones genéricas de relleno, letras discordantes, opciones vacías o repetidas, número de blancos distinto de 1, operadores dañados, dígitos tras barra inversa simple, cuadrados negativos incorrectos bajo radical y saltos dentro de $...$. |
| **Confirmación de guardado** | Editor y notas solo confirman escrituras locales correctas. Cuota agotada, almacenamiento desactivado o corrupción mantienen diálogos y borradores con orientación para reparar o exportar. |
| **Varias pestañas** | Leer y fusionar cambios de otras pestañas antes de escribir. Conservar añadidos de ambas. En conflictos se mantiene la ficha reciente y se guarda la otra como copia identificada aparte. |
| **Importación** | Validar estructura y versión antes de importar. Rechazar archivos de más de 30MB, versiones posteriores incompatibles, campos de tipo inválido y gzip truncado sin tocar los datos existentes. Limpiar colecciones mal formadas como cuadernos o páginas null antes de fusionar o sustituir. |
| **Recuperación de fórmulas** | Recuperados Σ suelto, lim/sup/max, signo menos Unicode, a_n=____ e intervalos [a,b]. Entre 44698 campos de preguntas, soluciones, opciones y plantillas se detectaron 0 casos math-raw. |
| **Código** | Los bloques y fragmentos de código conservan literalmente `$x$` y `\frac{1}{2}`, mientras que las fórmulas externas se muestran con normalidad. |
| **Festivos** | Se conservan las fechas oficiales de 2026. Mientras se integra el calendario 2027, las fechas fijas de Año Nuevo, Qingming, Trabajo y Fiesta Nacional garantizan que 2027-01-01 sea festivo. Se advierte de incertidumbre en años ausentes. |
| **Contraejemplos** | En álgebra T-01-03 se sustituye x²+1 por x²−2 para mostrar que irreducibilidad sobre Q no implica irreducibilidad sobre R. T-01-04 usa notación de derivadas f^(k−1)/f^(k) para factores múltiples a fin de distinguirlas de potencias. |
| **Pruebas** | Se añaden 6 pruebas de colecciones mal formadas, corrupción, fusión y copias entre pestañas, alternativa para 2027, contraejemplos y derivadas, LaTeX en código y guiones bajos. Total de 24. |

### 2026-11-04 · Banco e interfaz

**9 cambios · 9 grupos**

Reconstrucción de las cuatro materias por capítulo, estrellas, tipo y categoría con 8350 preguntas en 55 capítulos. Por nivel y capítulo, 10 objetivas + 10 para completar + 10 de desarrollo. Cada una de las 10 categorías representa el 10 %. Enunciados únicos con respuestas y soluciones completas.

| Grupo | Cambios |
|---|---|
| **Reconstrucción** | Banco vaciado y reconstruido desde los skills de las materias con 1500 de álgebra, 3450 de análisis, 900 de geometría y 2400 de economía, total declarado de 8352 en 55 capítulos. Por capítulo y estrella, 10 objetivas + 10 para completar + 10 de desarrollo, 15 por capítulo y categoría y 10 categorías al 10 % cada una. Enunciados únicos sin antiguos duplicados, con soluciones, análisis, respuestas, puntos clave y errores frecuentes. |
| **Compilación** | build.js ejecuta primero qa-bank-strict.js --strict-difficulty. Los errores estructurales o avisos de dificultad impiden generar dist. |
| **Validación** | tools/qa-bank-strict.js comprueba capítulos, estrellas, categorías, tipos, unicidad global, restricciones de categoría y tipo, campos, opciones, blancos, fuentes, delimitadores $ y duplicados antiguos. --strict-difficulty convierte avisos en errores bloqueantes. |
| **Dificultad** | Recalibración por complejidad, demostración, discusión, contraejemplo o diagnóstico de error y longitud de solución. Desde definiciones de 1★ hasta pruebas combinadas, construcciones y parámetros de 5★, se mantienen 10 por capítulo, estrella y formato. |
| **Espaciado** | Retirada de espacios sobrantes dentro de \text{, junto a delimitadores, entre caracteres chinos y alrededor de los signos igual y más en preguntas y opciones. El control estricto bloquea futuros errores de espaciado de la IA. |
| **Repaso final** | Columnas separadas para pruebas y exámenes. Introducción sobre IA ampliada y en negrita en las reglas. La IA admite blancos y conserva resultados parciales si falla. Historial exportable a DOCX/PDF. Los resultados conservan enunciados y estrellas. |
| **Coherencia** | Títulos y pies armonizados en inicio, resumen, errores, plantillas, banco, normas, notas y repaso final. Las normas usan GA / MA / GE / WE con GA-001 y tablas móviles con ajuste de texto. Menos espacio superior en inicio en tableta. Eliminadas menciones contradictorias sobre uso exclusivamente local y alojamiento propio. |
| **Repositorio** | Nueve colores distintos para las insignias. Historial y capturas al 2026-11-04, descripción corregida a 8352 ejercicios y comprobación de Public + MIT. |
| **Fechas y avisos** | Revisión de duplicados y contradicciones en cada fecha hasta el 2026-11-04. Los avisos incluyen solo los cambios de esta ronda. |

### 2026-11-03 · Diseño del banco de ejercicios

**5 cambios · 5 grupos**

Definición del banco para pruebas de acceso en cuatro materias, 55 capítulos, niveles de 1 a 5★ y 10 preguntas objetivas + 10 para completar + 10 de desarrollo por nivel, con un total declarado de 8350. Distribución de 10 categorías, preguntas objetivas de 3 puntos, exámenes 6+6+15, filtros, marcas ocultas y fórmulas adaptadas a los dispositivos. Reconstrucción el 11-04.

| Grupo | Cambios |
|---|---|
| **Estructura** | Objetivo de 55 capítulos con niveles de 1 a 5★ y 10 preguntas objetivas + 10 para completar + 10 de desarrollo por estrella, con un total declarado de 8352 (álgebra 1500, análisis 3450, geometría 900, economía 2400). Vaciado y reconstrucción el 11-04. |
| **Campos** | Cada ficha contiene enunciado, opciones, respuesta, solución para examen, análisis detallado, pasos clave, errores frecuentes, fuente, estrellas, capítulo y uno de 10 tipos. Se excluyen del enunciado identificadores, nombres de capítulos y pistas para reconocer el método. |
| **Formato** | Se fijan 6 preguntas objetivas + 6 para completar + 15 de desarrollo. Las objetivas y las de completar valen 3 puntos cada una. Repartir el resto según la dificultad hasta 100 en pasos de 0,5. Ocultar las marcas de tipo. |
| **Interfaz y filtros** | Selección de capítulo, 10 tipos, formato de respuesta, plantilla, dificultad y recuentos. Títulos y espaciado coherentes en inicio, resumen, errores, plantillas, banco, normas, notas y repaso final. |
| **Fórmulas adaptativas** | Temml, alineación con la línea de base y desplazamiento horizontal para expresiones largas. Anchos de validación de 390 en teléfono, 834 en tableta y 1440 en ordenador. |

### 2026-11-02 · Búsqueda de conceptos y coherencia del sitio

**26 cambios · 26 grupos**

Ampliación de repaso final, pruebas y exámenes con 24 a 30 preguntas de elección, para completar y de desarrollo, en ese orden. Búsqueda con detalles, referencias a manuales y guardado en notas. Escritura en hojas en blanco. Fórmulas, materias, skills y rutas de fuentes armonizados. Apertura del repositorio bajo MIT y verificación del historial.

| Grupo | Cambios |
|---|---|
| **Repaso final** | Dividir los días hasta el examen en fundamentos, entrenamiento intensivo y simulaciones finales. Añadir errores y materiales del banco. Una materia por prueba. |
| **Práctica** | Elegir duración y capítulos, reordenar, reescribir, insertar imágenes y anotar a mano. La IA regenera a partir de ediciones e imágenes. Máximo de 7 puntos por pregunta objetiva. Desarrollo ponderado por dificultad. Exportación DOCX / PDF. |
| **Exámenes** | Elegir capítulos para generar con IA o banco. Mostrar Listo solo tras generar y las reglas al iniciar. Ocultar las preguntas hasta entonces. Entrega anticipada tras 30 minutos. Bloquear búsqueda de conceptos, errores, banco, plantillas, notas, normas, historial, resumen e índice incluso por enlace directo hasta entregar. Resultados y respuestas impresas o exportadas incluyen rúbricas y desglose. Todas las materias incluyen todos los capítulos, también el veintitrés de análisis y el diez de álgebra. Corrección de notación de la solución de Vandermonde, índices, exponentes y ∏ en normas y dólares dobles que aislaban las fórmulas en línea del examen. |
| **Completar** | Blancos de respuesta única con ponderación objetiva, teclado o manuscrito. Las 24 a 30 preguntas siguen el orden elección, blancos y desarrollo. Si falla la generación se usa el banco. La corrección local completa omisiones. Se guarda una vez cada nueva pregunta de IA. Las pruebas retienen soluciones de examen, análisis, pasos y fallos frecuentes con incrementos de 0,5 puntos. |
| **Documentos** | Corregida la conversión de \boldsymbol en boldsymbola en DOCX. \parallel se muestra como ∥. Fracciones numéricas como 1/2. Vectores, índices, exponentes y símbolos usuales se convierten a texto legible en Word. |
| **Puntuación máxima** | Se corrige el total de 100,5 al normalizar el reparto inteligente en pasos de 0,5 hasta 100. La suma es exactamente 100 y el máximo mostrado no supera 100. |
| **Saltos de línea** | Convertir \n literal en párrafos en web, impresión, PDF y DOCX. Recuperar Q^* como Q* y alinear fórmulas, números e identificadores por línea. |
| **Eliminación** | Borrar pruebas o registros de examen conserva los originales en errores, banco y materiales de repaso. Botones y confirmaciones de retirada de pruebas o preguntas lo explican. |
| **Ampliación** | Se anunciaron 8352 preguntas (álgebra 1500, análisis 3450, geometría 900, economía 2400). En 55 capítulos y niveles de 1 a 5★ hay al menos 10 por nivel con solución de examen, análisis, respuesta, puntos clave y errores frecuentes. La compilación valida cobertura y campos. |
| **Formatos** | Cada capítulo y estrella recibe 10 objetivas, 10 para completar y 10 de desarrollo. Las objetivas tienen cuatro opciones y una correcta. Los blancos tienen respuesta única. Todas incluyen soluciones, análisis, respuestas, pasos y errores frecuentes. |
| **Depuración** | Retiradas las preguntas sobre pistas de reconocimiento, pasos estándar, fórmulas clave, rasgos del tipo, condiciones de aplicación, fallos, variantes o procedimientos completos. Usar juicios sobre proposiciones, expresiones matemáticas para completar y demostraciones. La compilación rechaza preguntas sobre metadatos en todos los formatos. |
| **Rediseño** | Se sustituyeron los blancos sobre identificadores de plantillas, capítulos y tipos por 2750 preguntas de contenido. Las opciones correctas dan conclusiones estándar y los distractores describen métodos incorrectos. La compilación evita que reaparezcan preguntas sobre metadatos. |
| **Barra de criterios** | Cuadrícula de rúbricas de tres columnas con fórmulas en línea sin huecos. Notación de límites laterales y puntuación unificadas. Corrección de IA, resultados y DOCX comparten limpieza. |
| **Sin respuesta** | Las preguntas sin responder reciben 0 y siguen sin dominarse. Normalizar el valor de cada pregunta a un mínimo de 0,5 y el total a 100. |
| **Dificultad** | Los resultados muestran las estrellas de la corrección o de la prueba original en registros antiguos para mantener la coherencia con los nuevos. |
| **Enunciados** | Conservar los enunciados completos de la corrección y todas las opciones junto a causas de error, soluciones modelo y puntuaciones detalladas. |
| **Respuestas objetivas** | Resultados y exportaciones muestran letra y texto juntos. Selección, IA y corrección local comparten normalización de letras. |
| **Pruebas aleatorias** | El banco sortea preguntas de los capítulos elegidos variando combinación y orden. Mismas normas que con IA, de 24 a 30 preguntas objetivas, para completar y de desarrollo, y pasos de 0,5. Distribución proporcional por formato en lugar de una sola pregunta de elección y un blanco. |
| **Corrección por IA** | Tras entregar, corregir una a una con total, errores, solución modelo, análisis, respuesta, pasos y fallos frecuentes. Reconocer primero la escritura. Las respuestas locales completan los resultados parciales. |
| **Búsqueda de conceptos** | Usar los skills para obtener detalles, capítulo, apartado y página del manual. Mostrar chino antes de inglés y cambiar la vista a la materia coincidente. Priorizar definiciones, teoremas o conceptos pertinentes. Indicar si no hay resultados sin sustituirlos por capítulos próximos. La acción inferior derecha guarda texto, fuente y etiquetas en notas de conocimientos. Avisar tras cada búsqueda de materia, concepto y ubicación o de materia, ausencia y sugerencia. |
| **Fórmulas y escritura** | Alinear las fórmulas con el chino usando el modo en línea de Temml para mrow de nivel superior. Convertir fórmulas entre acentos graves y ajustar espacios de negrita. Normalizar A⁻¹, MRS_1_2, |A| ≠ 0 y AB ≠ BA a LaTeX sin código ni texto rojo sin interpretar. Corregir subíndices fusionados, historial dañado y acentos graves con doble escape en la guía. Sin texto bruto de reserva en la revisión del sitio. Hojas sin pautas con lápiz, goma, grosor, deshacer, rehacer, limpiar y crecimiento automático. Anotaciones y exámenes crecen y se desplazan si el trazo termina cerca del borde inferior. |
| **Materias y skills** | Exámenes, errores, búsqueda de conceptos y pie muestran materias y skills reales. La pestaña activa o el examen determinan las fuentes sin que interfieran capítulos anteriores. Las tarjetas de duración permanecen juntas. |
| **Rutas** | Mostrar todos los directorios de materias sin el sufijo `/错题本.md` ni duplicar el directorio del cuaderno de geometría. |
| **Código abierto** | Publicación de fuentes con licencia MIT, estructura, comandos de compilación e instrucciones con y sin conexión. Las insignias distintas del README comparten versiones y fechas coherentes. |
| **Adaptación** | Revisión de títulos, texto, cabeceras, tarjetas, botones y espacios. En teléfono se reorganizan barra de examen, enunciados y opciones. Tabletas con dos columnas de opciones y ordenador con paneles separados. Evitar desbordamientos inadvertidos de fórmulas y rutas. En móvil las fórmulas anchas en línea se desplazan por separado, los bloques conservan indicaciones, las acciones se ajustan y las tablas se desplazan sin recorte. Repaso y notas enlazan con los cuatro resúmenes. Pestañas superiores juntas y accesos aparte a repaso y notas. |
| **Repositorio** | Se retira el historial duplicado del README y se armonizan versiones, fechas de publicación, insignias e historial. Capturas y compilaciones al día con las funciones. Límite de 10 caracteres en títulos de novedades al compilar. |

### 2026-11-01 · Repaso final y simulacros

**11 cambios · 11 grupos**

Calendario según la fecha de examen. Vistas separadas para pruebas y exámenes con capítulos, preguntas de IA, edición, puntuación inteligente y DOCX/PDF. Exámenes con normas, cronómetro, corrección de manuscritos y archivo. Revisión de tipografía, cabeceras, tarjetas, historial, navegación multilingüe, cuenta atrás, superficies transparentes de escritura, adjuntos, vistas ampliadas, barras alineadas, impresión sin bordes, espacios de desarrollo, rúbricas y tres diseños.

| Grupo | Cambios |
|---|---|
| **Repaso final** | Fija fecha y duración para dividir los días restantes entre fundamentos, práctica intensiva y simulaciones. Distribuye errores y preguntas del banco en listas diarias. Los cambios de ajustes actualizan el calendario al instante. Añade ambas fuentes a los materiales. Cada prueba usa solo la materia actual. |
| **Pruebas de práctica** | Selección por capítulos y duración, con más preguntas en pruebas largas. Reordena, edita enunciados y respuestas, inserta errores, ejercicios del banco o imágenes y anota a mano. La IA puede transcribir fórmulas de imágenes y regenerar a partir de cambios. Ponderación por tipo y dificultad con tope de 7 para preguntas objetivas, desarrollo según dificultad y total de 100. Edita o redistribuye puntos. Se conservan resultados parciales de IA. Exporta DOCX o imprime en PDF con secciones separadas, una opción por línea y espacio rayado para responder. |
| **Exámenes** | Elige capítulos para generar con IA o desde el banco. «Listo» aparece tras la generación. Al empezar se muestran reglas con aviso grande en negrita sobre la corrección por IA y la necesidad de letra legible para evitar omisiones o errores. Aceptar inicia el tiempo y revela las preguntas. Entre 15 y 20 preguntas predominan las normales e intermedias sobre las básicas y más difíciles. Objetivas antes del desarrollo, dificultad creciente en cada grupo y puntos de solo lectura. Toca opciones, escribe con teclado o a mano. La superficie se amplía manual o automáticamente con lápiz, goma, grosor, deshacer, rehacer y limpiar. Entrega tras 30 minutos o automática al vencer el plazo. Salir o cerrar no pausa el tiempo. Los capítulos proceden de las plantillas de manuales y del banco. Si falta IA, falla la red, vence el plazo o faltan preguntas, se recurre al banco. La entrega anticipada enumera números y tipos pendientes para completarlos. |
| **Corrección y archivo** | Se prioriza la corrección individual por IA con total, errores, soluciones modelo, análisis, respuestas, pasos y fallos frecuentes. Primero se reconoce el manuscrito y si resulta ilegible se revisa con prudencia según criterios locales. El solucionario local cubre omisiones de la IA. Guarda preguntas nuevas de IA en el banco. Añade resultados elegidos a errores conservando opciones, selecciones erróneas, respuestas escritas o manuscritas, errores y dificultades. |
| **Banco y registros** | Se guardan pruebas y exámenes, incluidos los de IA, manuscritos, corrección e historial para consulta, repetición, reanudación, DOCX/PDF o borrado individual, múltiple o total. Eliminar un examen activo exige doble confirmación y advierte del fin de respuestas y tiempo. Se asignan capítulos ausentes según enunciado, título, puntos clave e identificador de plantilla al migrar errores, banco, plantillas y pruebas. Historiales separados. Las copias JSON incluyen ambos y los borradores activos para fusionar o sustituir. |
| **Diseño adaptable** | Unificación de títulos, texto, cabeceras, tarjetas, botones y espacios en bienvenida, resumen, errores, banco, plantillas, normas, notas, repaso final e historial. Paneles distintos para pruebas y exámenes con cabeceras según dispositivo. El modo concentración oculta las barras lateral y superior. El teléfono reorganiza barra de examen, preguntas y opciones. En tableta se recuperan dos columnas de opciones. Filtros de errores en tres filas con cabeceras segmentadas. Las fórmulas largas indican desplazamiento. Lienzos más altos en teléfono y tableta que crecen y siguen el trazo. Repaso y notas alinean enlaces a la izquierda y búsqueda y herramientas a la derecha. |
| **Navegación y tiempo** | Enlaces independientes de repaso y notas pulsables con traducciones multilínea. Se evita el parpadeo de la cuenta atrás por bucles de traducción fuera del chino. Solo cambian los dígitos cada segundo. Entregar se actualiza al cambiar estado o idioma y no usa traducción automática. |
| **Manuscritos y repositorio** | Lienzo transparente de examen, eliminación de fondos blancos antiguos y rastros de goma y remuestreo al redimensionar. Ocho colores de insignia distintos. Historial, capturas y descripciones armonizados y nuevas ilustraciones de funciones del sitio y del repositorio para la compilación. Corregidos los recuentos del 10-28 y el título del 10-29. |
| **Impresión** | Pruebas y exámenes en A4 sin bordes con márgenes internos y título de ventana vacío. Se aconseja desactivar cabeceras y pies del navegador para ocultar about:blank, fecha y título del documento. |
| **Espacios y corrección** | Impresión y DOCX dejan entre 18 y 30 líneas según puntos. Las pruebas de IA incluyen soluciones, análisis, pasos y fallos habituales. Las respuestas de referencia incluyen rúbricas y desglose de puntos. Los resultados muestran cada criterio. |
| **Idioma y fórmulas** | Enunciados, demostraciones, soluciones, análisis, plantillas y conceptos usan lenguaje académico formal. Todas las páginas matemáticas emplean Markdown + LaTeX. Entrada, generación, composición y corrección por IA exigen $...$. Normalizar índices, exponentes, radicales, ecuaciones, matrices y determinantes comunes en problemas antiguos. Limpiar comandos sin interpretar, barras inversas y dólares sobrantes antes de DOCX/PDF. |

### 2026-10-31 · Notificaciones, repasos y notas

**4 cambios · 4 grupos**

Cinco niveles de dificultad, calendarios, fórmulas en avisos, índices de fecha y estrellas, cuadernos más pequeños, diagnóstico de IA y copias sin ajustes de IA.

| Grupo | Cambios |
|---|---|
| **Notificaciones** | Acceso superior derecho salvo en la bienvenida, donde pasa abajo a la derecha sin el antiguo icono superior. Insignias rojas para no leídos. Vista previa, ampliación y eliminación individual, por selección o total. Cajón inferior en teléfono y panel superpuesto en pantallas mayores. Orden de idioma, ajustes y notificaciones. Se guardan avisos de operación, éxito y fallo para releer, salvo al eliminar notificaciones o vaciarlas. Barra horizontal de 32/36px en bienvenida móvil como en ordenador. Fecha, hora, destino y página precisos. Las actualizaciones incluyen fecha, resumen y entradas. Vista previa y texto completo interpretan Markdown y LaTeX. Cada identificador interno de compilación provoca en la primera carga un solo aviso con todas las novedades. Las horas valle distinguen fines de semana y festivos, con prioridad para estos. Los añadidos del día aparecen como suplementos separados. |
| **Errores** | Errores y banco recalificados de 1 a 5 estrellas. Repasos mínimos de 1★ 20, 2★ 21, 3★ 22, 4★ 24 y 5★ 28. Causa, puntos clave y variantes ajustan el calendario hasta 32 hitos en D1800. El momento de entrada y la validación anterior desbloquean intervalos variables. Los días omitidos no se pueden validar juntos. Reversión de validaciones antiguas inválidas. Orden descendente de identificadores, dificultad ascendente e índices de fecha y estrellas. D1 se abre el día de entrada y los siguientes repasos desde el día siguiente con un solo hito disponible al día. Los contadores combinados en directo evitan mostrar 6 y listar 1. En ordenador, fila compacta de capítulo, plantilla, fecha, estrellas y orden. Limpiar junto al total restablece todo. Separar fórmulas en bloque de las líneas siguientes y dar espacio a matrices y fracciones en línea. |
| **Notas** | Estantes alineados a la izquierda en tres columnas con tarjetas de 220px separadas por 18px. Alturas iguales para alinear tarjetas nuevas, títulos, páginas y acciones. Dos columnas en tableta y una en teléfono. |
| **Ajustes** | Intercambio de controles de espera y razonamiento sin cambiar la IA ni la entrada asistida. Diagnosticar fallos comprobando clave API, protocolo, URL base y modelo. Las copias omiten todos los ajustes de IA. |

### 2026-10-30 · Skills, traducción e interacción

**8 cambios · 6 grupos**

Cambio de nombre del skill de álgebra, adaptación del diseño y registro en diez idiomas, acceso a ajustes, vistas previas en espera, razonamiento, repasos vinculados y coherencia tipográfica.

| Grupo | Cambios |
|---|---|
| **Skills** | Cambio de /linear-algebra a /advanced-algebra en banco, entrada asistida, fuentes e interfaz. Normalización de identificadores y traducciones antiguos al cargar. |
| **Idiomas** | La caché v10 uniforma términos matemáticos, formatos «Capítulo N» y «§ N» y espacios entre palabras, símbolos y etiquetas en línea en nueve traducciones. Japonés, coreano y ambas escrituras chinas comparten tamaños, espaciado y fuentes de títulos. |
| **Idiomas** | Enunciados, demostraciones, soluciones, análisis, plantillas y conceptos usan lenguaje académico formal. Bienvenida, recordatorios, preguntas, estados vacíos y confirmaciones se dirigen al lector con cercanía en segunda persona. Las diez traducciones y las instrucciones de IA siguen estas reglas. |
| **Diseño** | Las acciones del resumen móvil se ajustan a varias líneas y la fuente del error ocupa su propia fila. Campo de contraseña de sincronización más estrecho. Indicaciones de dominio a 13px. Tipografía, cabeceras y espacios armonizados. Corrección de espacios de puntuación junto a etiquetas traducidas. Índice, novedades, títulos de anotaciones y puntos clave usan Markdown + LaTeX. Se protegen las fórmulas al traducir y se restituyen literalmente. Se eliminan horas repetidas de las fuentes. El título del navegador solo muestra la marca. Abreviaturas de materias en cabeceras y segunda línea del título inicial. |
| **Ajustes** | Idioma y traducción muestra el idioma actual y abre el selector. Título de IA y entrada asistida normalizado sin espacio sobrante. Activación del razonamiento y niveles bajo, medio, alto y muy alto sincronizados con la entrada asistida. Retirada la indicación repetida de activación predeterminada. |
| **Entrada asistida** | La cola muestra miniaturas, número de imágenes y paginación a tamaño completo. Textos de tres líneas ampliables y plegables. Sin hueco cuando falta texto. |
| **Entrada asistida** | Toca imágenes de preguntas y soluciones erróneas para ampliarlas. Todos los protocolos y modelos usan por defecto razonamiento alto, con cuatro niveles o desactivación. El presupuesto de DeepSeek sube a 64K, se reintenta a 128K ante respuesta vacía y se hace un último intento alternativo si sigue vacía. |
| **Errores** | Las validaciones añaden registros de repaso y quitan marcas pendientes. Deshacer retira los registros correspondientes con aviso inmediato. Cambiar el dominio añade o retira registros. Al cargar se completan los de dominio ausentes y se eliminan los obsoletos. |

### 2026-10-29 · Traducción, fuentes y diseño

**18 cambios · 4 grupos**

Reanudación de traducciones, terminología, abreviaturas de materias, tipografía, barras superiores, avisos, cuadernos vacíos y cabeceras móviles.

| Grupo | Cambios |
|---|---|
| **Idiomas** | Los lotes fallidos pasan a una cola en segundo plano con reintentos espaciados de 5 a 30 segundos hasta terminar todas las traducciones. |
| **Diseño** | Iconos de historial, tema, idioma y ajustes de 18×18 con trazos de 1,6. El tema usa un SVG a juego. |
| **Diseño** | Los errores desplegados en ordenador muestran solución y análisis en texto simple lado a lado. Las fórmulas ocupan todo el ancho. Se retiran los límites fijos de caracteres para aprovechar el espacio. |
| **Diseño** | Los avisos caben en una línea con LOCAL FIRST. Una vista previa del papel llena el lado derecho del cuaderno vacío. |
| **Diseño** | Las tarjetas traducidas sitúan las estadísticas horizontalmente bajo las descripciones para evitar huecos a la derecha. El chino no cambia. |
| **Diseño** | Descripciones, indicaciones y estados vacíos se adaptan al ancho sin límites fijos en ch ni saltos equilibrados prematuros. |
| **Fuentes** | Textos traducidos, etiquetas y marca mantienen los tamaños del chino. Solo la navegación superior se comprime si hace falta. |
| **Fuentes** | Cuerpo, descripciones, formularios y controles sin serifa. Los títulos chinos grandes, marca y sello conservan la fuente Song. Títulos de página y contenido traducidos sin serifa. |
| **Fuentes** | Títulos y cuerpo reducidos un nivel. En ordenador, inicio a 66px, títulos a 37px y texto a 14,5px. Ajuste equivalente en móvil. Inicio alineado a la izquierda con espacio natural a la derecha. |
| **Diseño** | En cabeceras anchas, acciones en una fila junto a las descripciones. En las estrechas se permite desplazamiento horizontal. |
| **Diseño** | Nombres de materia de ancho fijo con puntos suspensivos. La navegación utiliza el ancho restante. Las traducciones compactas muestran los seis enlaces a 1440 / 1484 sin solaparse. |
| **Diseño** | Navegación compacta solo si hace falta. Los idiomas latinos más largos usan 12,5px / 8px en ordenador. Japonés, coreano y chino tradicional siguen al chino con 13,5px / 24px a 1440 / 1484. Todos se compactan entre 901 y 1420. En móvil siguen el chino. |
| **Diseño** | Marca y cuatro abreviaturas en líneas distintas, con ajuste de las abreviaturas en chino e inglés. |
| **Móvil** | Dos filas mantienen la marca completa y debajo la búsqueda a todo el ancho con la misma indicación «Buscar preguntas / conceptos» del ordenador. Los iconos derechos dejan libre el campo. |
| **Idiomas** | Las instrucciones académicas siguen manuales y revistas de destino y preservan fórmulas, identificadores, citas y nombres propios. Comprobar fórmulas, omisiones y chino residual. Retraducir la caché antigua tras actualizar. |
| **Idiomas** | La caché v7 invalida traducciones literales poco naturales. Nueve glosarios fijos cubren navegación, acciones y títulos frecuentes. Retraducir el cuerpo al estilo de manuales y revistas con reglas de interfaz por idioma. |
| **Idiomas** | Nueve subtítulos de marca abrevian las materias como Alg. · Anal. · Geom. · Econ. en lugar del nombre completo. |
| **Idiomas** | Nombres cortos fijos como Four-Subject Notebook, 四科目ノート y Cahier des quatre matières sustituyen traducciones literales largas. |

### 2026-10-28 · Aviso inicial y validación

**8 cambios · 6 grupos**

Primer aviso, controles de fechas y capítulos, orden de álgebra corregido, cabeceras y ajustes de traducción de la búsqueda y los títulos del navegador.

| Grupo | Cambios |
|---|---|
| **Bienvenida** | En la primera visita sin IA, un aviso amable explica que los errores, plantillas, banco y notas funcionan por separado. Configura la IA cuando necesites la entrada asistida, la traducción o el autocompletado. |
| **Bienvenida** | Explorar, cerrar arriba a la derecha o entrar en Ajustes marca el aviso único como leído y evita que reaparezca. |
| **Ajustes** | Restablecer borra la marca de lectura y permite un recordatorio al volver a la bienvenida. |
| **Errores** | Listas, resumen, editor, exportación y copias usan YYYY-MM-DD HH:mm y día de la semana, por ejemplo 2026-10-21 22:20 miércoles. |
| **Errores** | Migración automática de fechas al cargar, importar copias y sincronizar con la nube. Al editar o añadir una fecha se completa el día de la semana. |
| **Manuales** | Capítulos del 1 al 10 en resumen de álgebra, filtros, plantillas, banco y normas. Al cargar, ordenar errores guardados, plantillas y banco por capítulo y conservar el orden localmente. |
| **Diseño** | Separadores finos y líneas de base comunes alinean títulos, descripciones y acciones. Los saltos de capítulo dejan espacio debajo de la barra superior. |
| **Idiomas** | Volver a traducir indicaciones de búsqueda y títulos del navegador al cambiar de idioma, redimensionar o redibujar para evitar que vuelvan al chino. |

### 2026-10-27 · Protocolos, franjas tarifarias e idiomas

**14 cambios · 6 grupos**

Selector de protocolo, cola para horas valle, traducciones, copias comprimidas, notas unificadas y diseño de ajustes y normas.

| Grupo | Cambios |
|---|---|
| **Interfaz** | Selectores de protocolo y modelo con igual ancho, alto, radio, borde, margen interno y flecha desplegable. |
| **Entrada asistida** | Los avisos de DeepSeek / DeepSeek Harness siguen las horas punta publicadas para días laborables de 09:00 a 12:00 y de 14:00 a 18:00. Fines de semana y festivos oficiales son íntegramente horas valle a mitad de precio. |
| **Entrada asistida** | Guardar localmente texto, pistas, imágenes del enunciado y soluciones erróneas para procesarlos en horas valle. Retirarlos cuando la generación termine con éxito. |
| **Interfaz** | El nombre preferido de Ajustes personaliza saludos como «Buenas tardes Xiaolin». Déjalo vacío para omitir el nombre. |
| **Interfaz** | La cola usa una línea temporal de precios, ilustración cuando está vacía y páginas numeradas. Menos huecos en varios dispositivos y nuevo modo oscuro. |
| **Interfaz** | Se conservan Cancelar y Confirmar y se quita Cerrar redundante abajo a la derecha. Notas del pie más pequeñas y alineadas a la izquierda. |
| **Diseño** | Ajustes y sincronización se reorganiza en apariencia y nombre, IA y entrada asistida, sincronización y datos e información y novedades. Motivos de papel en estados vacíos. |
| **Diseño** | La tarjeta rápida de normas resume cinco puntos esenciales, D1–D30 y prefijos de identificador al lado del texto en ordenador o apilados en teléfono. |
| **Diseño** | Comprobar teléfonos a 390, tabletas a 834 / 1112 en ambas orientaciones y ordenador a 1440, incluida la altura de diálogos y el desbordamiento. |
| **Cuaderno** | Notas de conocimientos al estilo Obsidian con Markdown, [[enlaces]], enlaces inversos, etiquetas, búsqueda de texto completo y grafo, incluidas en las copias JSON. |
| **Cuaderno** | Se reúnen cuadernos y notas de conocimientos con filtros Todo / Cuadernos / Conocimientos, búsqueda común y apertura en la misma página. |
| **Idiomas** | Menú de 10 idiomas ordenado por nombre inglés de A a Z que recuerda la elección. La IA configurada genera y almacena traducciones de interfaz y contenido en caché. |
| **Idiomas** | Traducir fragmentos cortos, texto junto a fórmulas, indicaciones de campos y títulos. Priorizar en paralelo la interfaz visible y las cadenas cortas. El texto largo termina en segundo plano sin bloquear diálogos si falla. Ajustes e historial más anchos y redistribución de títulos traducidos, marca e historial de dos columnas. |
| **Copias** | La entrada asistida genera todos los campos en el idioma elegido. La copia pretraduce el contenido y produce gzip .json.gz. |

### 2026-10-26 · Notas, escaneo y banco de ejercicios

**25 cambios · 7 grupos**

Revisión del orden de las páginas, archivo automático de preguntas y plantillas, orden por capítulos, escaneo móvil y novedades.

| Grupo | Cambios |
|---|---|
| **Notas** | Insertar páginas en blanco y escaneadas tras la activa y copias tras la original. |
| **Notas** | La eliminación en lote permite elegir varias páginas, seleccionar todas, borrar las elegidas o cancelar. Eliminar la última página borra el cuaderno. |
| **Exportación** | Ámbito, páginas y formato separados en el diálogo con una cuadrícula clara de selección. |
| **Notas** | Lápiz más grueso con valor inicial 12 y máximo 56. Goma con valor inicial 48 y máximo 140. |
| **Notas** | De los 15 colores, el negro es el predeterminado. Se retira tinta y se ordenan blanco, gris, marrón, rojo, rosa, naranja, dorado, amarillo, verde hierba, verde, verde azulado, cian, azul y violeta. |
| **Notas** | Ampliación a 10 papeles, entre ellos negro, azul marino, rosa y gris azulado. Usa tinta blanca sobre pizarra negra. |
| **Ajustes** | Restablecer borra errores, notas, configuración de IA, contraseña de sincronización, tema y ajustes. Solo mantiene plantillas y banco. |
| **Interfaz** | Deshacer y rehacer en móvil mantienen las posiciones de botones y barra horizontal. |
| **Interfaz** | Al cambiar de resaltador, goma, lazo o línea, la barra móvil permanece estable en dos filas. |
| **Interfaz** | Acciones de cabecera móvil en una línea con Importar abreviado y Exportar visible. |
| **Interfaz** | La fila superior agrupa modo, herramientas, punta, colores, papel y grosor sobre inserción, deshacer y guardar. Paletas de colores y papel en dos filas compactas. |
| **Interfaz** | Elegir color al borrar recupera el último lápiz, resaltador o línea y la punta previa. |
| **Interfaz** | Biblioteca vacía con «Empieza tu primer cuaderno» en dos columnas, portada a la izquierda e indicaciones, creación, escaneo e importación a la derecha. Ocultar exportación y borrado en lote. |
| **Notas** | Las páginas nuevas heredan el papel actual, incluido el negro. |
| **Interfaz** | Se quita Nueva página duplicada de la cabecera del editor. Se conserva en la barra lateral y las pestañas inferiores. |
| **Interfaz** | El escaneo móvil apila vista previa, filtros, ajustes y escaneos actuales sobre un pie fijo sin tapar indicaciones. |
| **Banco y plantillas** | Los errores manuales y asistidos se añaden al banco correspondiente con sus variantes. Las plantillas de respuesta pasan automáticamente a su colección. |
| **Banco y plantillas** | Al desplegar se muestran solución de examen, análisis, respuesta, puntos clave y errores frecuentes. Los errores nuevos también generan los dos últimos campos. |
| **Errores** | Orden ascendente o descendente por capítulo guardado localmente al recargar y reabrir. |
| **Transferencias** | JSON incluye plantillas y banco. Al importar, omitir elementos idénticos y renumerar colisiones en orden de capítulos. |
| **Interfaz** | Los cuatro índices muestran solo identificador, capítulo, pregunta y estado, legibles sin desplazamiento en ordenador. |
| **Interfaz** | Normas comunes de entrada y repaso de las cuatro materias con campos, numeración, formato, calendario D1–D30 y mantenimiento. |
| **Interfaz** | El recorte inteligente detecta cuatro esquinas, elimina el fondo y conserva los bordes del papel inclinado. Si falla, mantiene el original con aviso. |
| **Interfaz** | La IA configurada reconoce texto impreso y manuscrito con resultados editables, copiables o exportables a TXT. Si no está configurada, se ofrece Ajustes. |
| **Interfaz** | El historial muestra resúmenes por versión, etiquetas destacadas, tarjetas de categorías y versiones anteriores plegadas. El README usa tablas e historial plegado. |

### 2026-10-25 · Notas, escaneo y diseño

**42 cambios · 5 grupos**

Esta versión incorpora 42 cambios en notas, transferencias, interfaz, entrada asistida y navegación.

| Grupo | Cambios |
|---|---|
| **Notas** | Tras insertar texto o imágenes, cambia al modo de lectura y selecciona para arrastrar o cambiar el tamaño. Activa la escritura para anotar encima. |
| **Notas** | El escaneo inteligente recorta fotos o imágenes elegidas al formato A4, mejora el contraste y guarda una página. |
| **Notas** | Cambia el nombre de las páginas en el índice. Nombres iniciales Nota 1 / Nota 2. |
| **Notas** | Exporta la nota actual con su nombre como PNG o PDF de una página. |
| **Notas** | La cuadrícula de portadas permite buscar por nombre, crear, escanear e importar. Toca una portada para editar y vuelve desde la cabecera. |
| **Notas** | Bolígrafo, pluma y pincel mantienen sus propios grosores y opacidades. |
| **Notas** | Selecciona trazos con el lazo para moverlos o borrarlos juntos. Al cambiar de herramienta se pierde la selección. |
| **Notas** | Cada cuaderno se abre por separado con páginas y controles propios de creación y eliminación. Se retiran las pestañas comunes de materias. |
| **Transferencias** | Un panel de exportación permite elegir el cuaderno actual o todos y PNG/PDF. Exporta varios PNG o PDF multipágina juntos o por cuaderno. |
| **Transferencias** | Una sola acción importa varias imágenes y PDF a la vez, creando notas independientes página a página. |
| **Notas** | Nueva estructura de cuadernos y páginas. Las pestañas inferiores se limitan al cuaderno actual. Las páginas sueltas existentes migran sin perder datos ni tarjetas. |
| **Transferencias** | Selecciona una, varias o todas las páginas del cuaderno activo. Imágenes por página y PDF combinado, por cuaderno o por página. |
| **Interfaz** | Saludos según la hora y mensajes de ánimo más cercanos sin punto final y con espacios en lugar de comas en el saludo. |
| **Notas** | Biblioteca global de notas accesible desde inicio. Las anotaciones de errores por materia no cambian. |
| **Notas** | Eliminar el cuaderno arriba a la derecha pide confirmación. Se pueden borrar en lote los elegidos o todos. |
| **Interfaz** | Se retiran «Módulo independiente» e Inicio duplicado de la barra de notas. Fuente y grosor iguales a los títulos de materia. |
| **Notas** | «Guardar» pasa a «Guardado» tras el autoguardado. Pulsa o usa Ctrl / ⌘ + S para guardar de inmediato. |
| **Interfaz** | Cabecera de notas como la de inicio con sello, Cuaderno de errores de cuatro materias y «Multipágina · Escritura · Escaneo · Exportación». |
| **Entrada asistida** | Adjunta opcionalmente tu solución errónea en texto o imagen. Antes de la solución modelo, la IA indica el paso fallido, obstáculo, corrección y prevención. La entrada normal no cambia. |
| **Navegación** | El cuaderno enlaza con las cuatro materias y cada barra de materia permite volver a notas. |
| **Notas** | Pulsa los títulos del editor para renombrar con una indicación cercana. Se mantiene la opción en la barra de páginas. |
| **Interfaz** | Retirada de nombres de vista repetidos de la cabecera. Filtros separados de la creación de errores. Índice de capítulos y tarjetas en dos columnas para plantillas. Texto más estrecho en normas. |
| **Entrada asistida** | Reparar escapes JSON inválidos, incluidas barras inversas de LaTeX. Regenerar una vez si persiste el formato incorrecto. |
| **Notas** | Miniaturas laterales, duplicación, reordenación y eliminación, temas de portada, herramienta de rectas y copia con lazo. |
| **Interfaz** | Cuatro resúmenes uniformes con índice, causas de error, capítulos, actividad reciente y método de repaso. Estados vacíos y enlaces armonizados. |
| **Notas** | Área de escaneo multipágina con recorte, filtros original, automático, mejorado, escala de grises y monocromo, giro, reajuste del recorte, escaneo continuo y PDF directo tras guardar. |
| **Interfaz** | «Escanear A4» pasa a «Escaneo inteligente» en páginas, botones, diálogos, títulos de notas y textos de exportación. |
| **Interfaz** | Cabecera reducida a cinco acciones, portada en la barra de páginas y escaneo inteligente destacado. Una línea en ordenador. |
| **Notas** | Renombrar o borrar debajo de cada cuaderno. El nombre actual se rellena sin abrir el editor. |
| **Notas** | Barra lateral, pestañas, barra de páginas y selector de exportación renumeran al insertar, copiar, mover, borrar o escanear. |
| **Notas** | Elige Intercambiar y dos páginas cualesquiera, incluso no consecutivas. La renumeración mantiene activa la página original. |
| **Interfaz** | Bienvenida y cuatro resúmenes abren la biblioteca incluso vacía sin reanudar el último editor. |
| **Notas** | Cambia la portada en la biblioteca. El control del editor sigue aplicándose al cuaderno actual. |
| **Notas** | Se retira el límite de 20 páginas de escaneo. Listas, números y PDF reflejan la cantidad real. Se libera la memoria del lienzo tras cada página exportada. |
| **Notas** | Importar portadas JPG / PNG con recorte 3:4, vista previa, retirada y recuperación de ajustes iniciales desde biblioteca y editor. |
| **Interfaz** | Bloquear el fondo de los diálogos y desplazar solo el contenido. Se elimina el desplazamiento anidado en exportación y queda una barra vertical. |
| **Notas** | El editor de portadas permite rellenar o encajar, ampliar, ajustar en ambos ejes y arrastrar antes de aplicar y guardar. |
| **Interfaz** | Índice de plantillas de dos columnas para evitar tarjetas aisladas entre diez capítulos. Diálogos móviles flexibles a pantalla completa con contenido desplazable y acciones fijas. |
| **Interfaz** | Migración de economía de #/xifang a #/xijing en resumen, errores, plantillas, banco y normas. Redirección de enlaces antiguos. |
| **Notas** | Claves internas cambiadas a xijing. Migración automática de datos locales antiguos, copias JSON, sincronización y cuadernos. Se deja de escribir en xifang. |
| **Interfaz** | Editor móvil con barra horizontal de dos filas y una fila de cabecera desplazable para dejar antes espacio al lienzo. |
| **Interfaz** | La bienvenida indica ahora Teléfono / Tableta / Ordenador. |

### 2026-10-24 · Identificadores, papel y dispositivos

**36 cambios · 8 grupos**

Esta versión incluye 36 cambios en modelos de IA, importación de imágenes, notas, preguntas y plantillas, importación y copias, interfaz, pantallas y numeración.

| Grupo | Cambios |
|---|---|
| **Modelos de IA** | Compatibilidad con servicios de tipo OpenAI, DeepSeek, Anthropic, Google Gemini, xAI Grok, Qwen, Moonshot Kimi y DeepSeek Harness, con los modelos más recientes primero. |
| **Modelos de IA** | La entrada asistida genera soluciones de examen, análisis, respuestas, cuatro apartados de plantilla y variantes. Si falta contenido obligatorio, se bloquea el archivo automático. |
| **Modelos de IA** | Se conservan solo generadores de texto conversacionales. Según la respuesta del proveedor, se retiran modelos no disponibles y se pueden recuperar desde Ajustes. |
| **Importar imágenes** | En teléfono se admiten cámara, galería e imágenes guardadas en WeChat, con instrucciones específicas dentro de WeChat. |
| **Notas** | Cuadernos por materia con escritura a mano, resaltador, goma, gestión de páginas e importación de imágenes y PDF. La primera importación PDF necesita conexión para cargar el lector. |
| **Notas** | Las notas y anotaciones de errores ofrecen 6 papeles (blanco, rayado, cuadriculado, punteado, crema y kraft) y 8 colores (tinta, rojo, naranja, amarillo, verde, cian, azul y violeta). |
| **Notas** | Anota a máquina o a mano debajo de los errores. Puedes guardar una página con enunciado, solución de examen, análisis, respuesta, anotación y ambas marcas de tiempo. |
| **Notas** | Inserta texto con tamaño y alineación o imágenes en la página activa. Arrastra en modo lectura y haz doble clic en el texto para editarlo. |
| **Notas** | Cuadrículas y puntos cubren toda la página con más contraste. |
| **Notas** | Se desactivan selección, copia con pulsación larga y arrastre en el lienzo para evitar interrupciones del lápiz. Los campos de texto permiten seleccionar. |
| **Notas** | Goma más gruesa con control de tamaño en directo y círculo de alcance. Corregido el borrado por toque y ampliada la goma de anotaciones a unos 18px. |
| **Notas** | Grosor máximo del lápiz elevado a 24 y predeterminado a 7. Las anotaciones ofrecen trazo fino, medio, grueso y muy grueso de unos 3 a 14px. |
| **Notas** | La goma coincide con la vista previa. Se corrigen el alcance excesivo al arrastrar y la reaparición de trazos al cambiar de herramienta. Redibujar al ancho real al soltar. |
| **Notas** | Cada trazo del resaltador se compone una sola vez para mantener anchura y opacidad uniformes sin inicios ni uniones oscuros. |
| **Notas** | En lectura, haz doble clic o toca dos veces para modificar texto, tamaño y alineación, sustituir imágenes o eliminar cualquiera de los objetos. |
| **Notas** | Seleccionar texto o imágenes muestra un tirador inferior derecho. La escala proporcional conserva la relación de aspecto de la imagen y ajusta tamaño y ancho del texto. |
| **Notas** | Elegir papel, lápiz, resaltador, color, grosor, goma o ancho de goma activa la escritura a mano. |
| **Notas** | Limitar textos e imágenes ampliados a la página para mantener accesibles los tiradores tras desplazarlos o escalarlos. |
| **Notas** | Los cuadros se ajustan al texto corto y dividen el largo al ancho de la página sin huecos. |
| **Notas** | Usar el ancho visible para desplazar el texto ampliado lateralmente. Separar tamaño de letra y ancho máximo para seguir ampliando dentro de la página. |
| **Notas** | Los tiradores siguen el ratón o el dedo 1:1 según el ancho visible del texto o la distancia horizontal del puntero en imágenes. |
| **Notas** | Marcos ajustados a la proporción original sin márgenes. Ampliación a página completa y arrastre según las dimensiones visibles. |
| **Preguntas y plantillas** | Enunciados, títulos, cuatro apartados de plantilla, bloques y variantes se muestran con Markdown + LaTeX. Todas las fórmulas de preguntas y plantillas se convirtieron a LaTeX. Temml verificó 3916 fórmulas. |
| **Importación y copias** | Mostrar los recuentos actuales y entrantes del JSON antes de fusionar o sustituir. Comparar contenidos si coinciden los identificadores. Omitir preguntas idénticas u ofrecer renumerarlas por fecha de incorporación. |
| **Interfaz** | Los iconos de deshacer, rehacer y limpiar en notas y anotaciones conservan ayudas y etiquetas para lectores de pantalla. |
| **Interfaz** | Se retira la línea decorativa izquierda de bienvenida y se conservan el papel y el brillo radial superior derecho. |
| **Interfaz** | La lista vacía de errores ofrece entrada manual y asistida. Plantillas, banco y resumen comparten estas acciones. |
| **Pantallas** | Lectura en tableta a 16px con interlineado de 1,9. En horizontal estrecho entre 901 y 1080px, incluido OPPO Pad Mini, se oculta la ruta de navegación para dejar sitio a pestañas y búsqueda. |
| **Interfaz** | Se retiran el rótulo CHANGELOG y la introducción para abrir el historial directamente en las novedades. |
| **Interfaz** | En el historial desplegado solo se desplaza el contenido, sin barra adicional en el diálogo. |
| **Identificadores** | Álgebra usa A-001, geometría G-001 y economía E-001. Análisis conserva M-001. Los identificadores antiguos se migran por orden de creación al cargar. |
| **Pantallas** | Adaptación de 320 a 1920px con cabeceras móviles multilínea, diálogos a pantalla completa y desplazamiento interno de tablas y fórmulas. Ancho de contenido en ordenador limitado a 1280px. |
| **Pantallas** | Diseños para iPhone Duo, iPad mini, HUAWEI Mate XT y OPPO Pad Mini con inicio de tableta en dos columnas, barra horizontal compacta, áreas seguras y portadas bajas en horizontal. Sin desbordamiento de 360 a 1280px. |
| **Pantallas** | Pantalla exterior Flip compacta de una columna entre 300 y 430px, interior Fold de dos entre 600 y 900px y TriFold ancha entre 1000 y 1200px. Incluye Z Fold8 / Flip8 / TriFold, Find N6, Magic V6 / V Flip2 y Xiaomi 18 Fold. |
| **Interfaz** | Ajustes con engranajes en cabecera y pie de bienvenida. El pie añade Detalles e historial. Se elimina el cierre duplicado y se añaden tarjetas de novedades y entradas agrupadas. |
| **Interfaz** | Se quitan los duplicados de Ajustes y sincronización y Tema de la parte inferior de la barra lateral en favor de los iconos superiores derechos. |

### 2026-10-23 · Primera publicación

**5 cambios · 5 grupos**

Esta versión incluye 5 novedades sobre lanzamiento, contenido, repaso, datos e IA.

| Grupo | Cambios |
|---|---|
| **Lanzamiento** | El cuaderno de errores de cuatro materias se estrenó con álgebra superior, análisis matemático, geometría analítica y economía occidental. |
| **Contenido** | Se añadieron 118 plantillas de resolución, así como identificadores, fechas, capítulos, plantillas, dificultad y conceptos para los errores. El banco se amplió más tarde. |
| **Repaso** | Marcar cada ejercicio como dominado o pendiente, buscar, filtrar, exportar e importar. |
| **Datos** | localStorage del navegador por defecto con server.js local opcional para sincronizar entre dispositivos. |
| **IA** | Entrada asistida y autocompletado en cola tras la entrada. Cerrar la página aplaza la cola. |
</details>


## Privacidad y límites

- Las claves de IA se guardan en el navegador; si utiliza su propio servidor local, la configuración suministrada se envía a ese servidor. Las llamadas directas desde páginas estáticas dependen del CORS de la API.
- Los campos sin datos del banco se dejan vacíos. Según el registro de la versión, verification y relatedEntries están vacíos, al igual que templateId en análisis matemático. La interfaz omite las etiquetas vacías. Consulte los libros y las soluciones de referencia para conocer los detalles.
- GitHub Pages carga el banco por materias y lo almacena en caché en IndexedDB. Consulte los archivos generados y las notas de la versión para saber su tamaño real. El archivo único sin conexión conserva el modo local autónomo.
- Los modelos pueden equivocarse. Contraste sus respuestas con el enunciado, el libro y los teoremas aplicables.
- Esta herramienta de estudio no garantiza que las soluciones de IA sean correctas ni sustituye a los libros, al profesorado ni a los requisitos de los exámenes.

## Notas técnicas

- GitHub Pages aloja la interfaz; la compilación Pages divide el banco por materias. El archivo autónomo sin conexión no necesita la nube.
- marked procesa Markdown y Temml representa las fórmulas matemáticas.
- Puede abrir el HTML directamente sin un entorno de ejecución de un framework de interfaz.
- El servidor Node local opcional proporciona archivos estáticos, sincronización de estado y un proxy de IA.
- IndexedDB guarda errores, notas y ajustes, con una copia reducida en localStorage. También almacena en caché los fragmentos del banco. Para transferir datos, use las opciones de exportación e importación de la página.

## Código fuente, compilación y código abierto

La rama predeterminada del repositorio público <https://github.com/lanzaihua/lanzaihua.github.io> es `main`. Puede consultar, buscar y comparar directamente el código de la aplicación. Por el tamaño del banco, la versión v2027.01.01 ofrece el código fuente completo para compilar. Actions publica en GitHub Pages desde la rama principal en <https://lanzaihua.github.io>. Para restaurar el sitio, consulte [docs/PAGES-RECOVERY.md](docs/PAGES-RECOVERY.md).

### Repositorio y licencia

- **Licencia** — La licencia MIT permite estudiar, modificar, redistribuir y seguir desarrollando el código. Conserve los avisos de derechos de autor y de licencia de [LICENSE](LICENSE).
- **Archivo de código fuente** — Tras la publicación, descargue `source.zip` para obtener `src/` con `src/data/`, `build.js`, `server.js`, `skills.js`, `tools/` y `Makefile`. Verifique el archivo `SHA256SUMS` de la misma versión con `sha256sum -c SHA256SUMS`. La instantánea de [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip) corresponde a esa etiqueta de versión.
- **Datos y despliegue** — Los ejercicios y las plantillas están en `src/data/`. Puede alojar las páginas exportadas en cualquier servidor estático sin Node.
- **Incidencias y sugerencias** — Abra una incidencia en Issues del repositorio. Las solicitudes de incorporación de cambios deben excluir los errores personales de estudio, las claves y los escaneos de libros sin autorización.
- **Skills** — Los cuatro puntos de acceso por materia están en [`skills/`](skills/). El paquete completo está en [`skills/skills-full.zip`](skills/skills-full.zip). Los materiales de las asignaturas son solo para el estudio personal. Las editoriales originales conservan los derechos sobre los libros de terceros.
- **Contacto** — <3554833568@qq.com>

### Estructura del código fuente

| Ruta | Contenido |
|---|---|
| `src/js/` | Banco, errores, plantillas, Markdown y fórmulas, IA, notas, exámenes, notificaciones e historial |
| `src/styles.css` · `src/index.template.html` | Estilos del sitio y plantilla de la página |
| `build.js` · `server.js` · `skills.js` | Compilación, servicio de sincronización en red local e índice de skills |
| `tools/` | Control de calidad del banco, comprobaciones de coherencia, compilación y skills, pruebas de interacción y rendimiento en 8 tamaños de pantalla, empaquetado de versiones y código fuente |
| `tests/` | Pruebas de regresión de protección de datos, fórmulas, notificaciones, progreso, interfaz, exámenes, alternativas de almacenamiento, división del banco, alternativa a IndexedDB, enlaces directos, cola de repaso y seguridad de la API |

El repositorio actual incluye src/data/. Se puede compilar una copia limpia de main; cada archivo de publicación corresponde a su etiqueta.

### Compilar y ejecutar en local

```bash
npm ci && npm test        # Instalar dependencias y ejecutar pruebas de regresión
node build.js             # Generar dist/index.html
node build.js --pages     # Generar la versión para GitHub Pages
node server.js            # Sincronización local y proxy de IA en http://127.0.0.1:4173 por defecto
node server.js --lan      # Acceso desde un móvil de la misma red local
```

El registro de errores, las plantillas, el banco y las notas siguen disponibles sin IA.

### Lenguajes y herramientas del repositorio

Las estadísticas de lenguajes de GitHub cuentan los archivos fuente y excluyen el archivo único generado al determinar el lenguaje principal.

- En `.gitattributes`, `index.html` lleva la marca `linguist-generated=true`. `src/index.template.html`, `src/js/` y `src/styles.css` siguen contando para HTML / JavaScript / CSS.
- `tools/audit_bank.py` audita el banco de forma independiente en Python. `tools/package-source.py` empaqueta las versiones. `tools/check.sh` y `Makefile` permiten realizar las mismas comprobaciones locales.
- `tools/check_repo_languages.js` comprueba seis tipos de código fuente y falla si las estadísticas vuelven a mostrar solo HTML.

```bash
python tools/audit_bank.py --strict-difficulty   # Auditoría independiente del banco
node tools/check_repo_languages.js              # Control de lenguajes
python tools/package-source.py --all            # source.zip + ZIP del sitio estático + SHA256SUMS
bash tools/check.sh                             # Todas las comprobaciones
make check                                      # Las mismas comprobaciones con Makefile
```

## Comentarios

Si detecta problemas de diseño, ejercicios, plantillas o respuestas de IA, abra una incidencia en el repositorio o escriba a <3554833568@qq.com>. También puede editar su propia copia en la página.

---

<div align="center"><sub>Guarde los ejercicios que ha intentado. Resuélvalos bien la próxima vez.</sub></div>
