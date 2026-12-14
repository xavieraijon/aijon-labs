<p align="center">
  <img src="icon.svg" width="72" height="72" alt="Tradesea CRT">
</p>

<h1 align="center">Tradesea CRT</h1>

<p align="center">
  <strong>Candle Range Theory en tus gráficos de Tradesea, en la temporalidad que estés mirando (2D, 10H, 33D…) y en tiempo real.</strong><br>
  Un userscript gratuito de <a href="https://github.com/xavieraijon/aijon-labs">AijonLabs</a>.
</p>

<p align="center">
  <img alt="versión" src="https://img.shields.io/badge/versión-1.9.0-2962FF">
  <img alt="licencia" src="https://img.shields.io/badge/licencia-MIT-089981">
  <img alt="Tampermonkey" src="https://img.shields.io/badge/Tampermonkey-compatible-00485B">
  <img alt="Violentmonkey" src="https://img.shields.io/badge/Violentmonkey-compatible-1E88E5">
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/xavieraijon/aijon-labs/main/userscripts/tradesea-crt/tradesea-crt.user.js"><strong>⬇ Instalar</strong></a>
  &nbsp;·&nbsp; <a href="README.md">Read in English</a>
  &nbsp;·&nbsp; <a href="../../CHANGELOG.md#tradesea-crt">Historial de cambios</a>
</p>

---

Tradesea no permite añadir indicadores propios. **Tradesea CRT** añade el que echan de menos muchos traders de CRT: lee las velas de cada gráfico, **sea cual sea su temporalidad**, encuentra los setups válidos de Candle Range Theory y dibuja su rango como **Horizontal Rays** directamente en el gráfico. Los mantiene al día a medida que cierran las velas. No hay que elegir nada: cambias de temporalidad y los rangos cambian con ella.

## Características

- **Siempre la temporalidad del gráfico**: 15m, 4H, 10H, D, 2D, 33D, 2W, 3M, incluso segundos. Sin seleccionar nada: cambias de temporalidad y los setups la siguen. En gráficos divididos, cada uno usa su propia temporalidad y su símbolo.
- **Temporalidades extra, si las quieres**: añade encima los rangos de 15m a M (por ejemplo, los de 4H y D mientras miras 15m) con un selector *Desde … hasta …*. Por defecto, ninguna.
- **En tiempo real**: recalcula cada 15 segundos (configurable) y al instante cuando cambias de símbolo o de temporalidad.
- **Totalmente configurable**: colores, estilos y grosores de línea, tamaño del texto, opacidad de los gaps, cuántos gaps, antigüedades y tiempos, desde un panel de ajustes en el que cada opción está explicada.
- **Dibujos bloqueados**: los rayos y las cajas no se pueden mover sin querer, y no entran en *Deshacer* ni en tu layout guardado.
- **Se limpia solo**: los setups completados o invalidados desaparecen sin que hagas nada.
- **Niveles clave**: máximo y mínimo del día anterior (**PDH / PDL**) y los gaps de apertura **NDOG / NWOG** como cajas amarillas, cada uno con su propio interruptor.
- **Visual claro**: un color de línea por temporalidad, etiqueta en verde (alcista) o rojo (bajista) y línea discontinua mientras la C2 sigue abierta.
- **Interfaz ligera**: una pastilla que puedes arrastrar, con panel de ajustes en español o inglés según el idioma del navegador.
- **Privado**: sin peticiones externas, sin rastreo y sin órdenes. Todo se ejecuta en tu navegador.

## Instalación

1. Instala un gestor de userscripts:
   [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Firefox, Safari) o [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Edge, Firefox).
2. **Permite los scripts de usuario** (Chrome, Brave, Edge, Opera, Vivaldi). Sin este paso el script no se ejecuta.
   1. Abre los detalles de Tampermonkey: clic derecho en el icono de Tampermonkey → **Gestionar extensión** (*Administrar extensión* en español de Latinoamérica), o pega esta dirección en una pestaña nueva:
      - Chrome, Brave, Vivaldi: `chrome://extensions/?id=dhdgffkkebhmkfjojejmpbldmpobfkfo`
      - Edge: `edge://extensions/?id=iikmkjmpaadaobahmlepeloendndfphd`
   2. Activa el interruptor **Permitir secuencias de comandos del usuario**. Ese es el nombre en español; en otros idiomas, mira [la tabla de abajo](#nombre-del-interruptor-en-cada-idioma).
   3. El navegador avisa de que la extensión podrá ejecutar código que no ha revisado. Es lo normal con cualquier gestor de userscripts.

   Los navegadores basados en una versión de Chromium anterior a la 138 (Chrome 138 salió a mediados de 2025) no tienen ese interruptor: activa en su lugar el **Modo Desarrollador** (*Modo de desarrollador* en español de Latinoamérica), arriba a la derecha de la página de extensiones.

   En Firefox y Safari no hace falta este paso.
3. Pulsa **[Instalar](https://raw.githubusercontent.com/xavieraijon/aijon-labs/main/userscripts/tradesea-crt/tradesea-crt.user.js)** y confirma en el gestor de userscripts.
4. Abre o recarga [app.tradesea.ai](https://app.tradesea.ai/trade). La pastilla **CRT** aparece abajo a la izquierda del gráfico.

Las actualizaciones son automáticas: el gestor de userscripts comprueba este repositorio e instala las versiones nuevas por ti.

#### Nombre del interruptor en cada idioma

Sacado de las traducciones del propio Chromium, que Chrome, Brave y Vivaldi usan tal cual. Edge y Opera traducen parte de su interfaz por su cuenta, así que en ellos el texto puede variar un poco.

| Idioma | Interruptor en los detalles de Tampermonkey (138+) | Antes de la 138: en la página de extensiones |
|---|---|---|
| Español (España y Latinoamérica) | Permitir secuencias de comandos del usuario | Modo Desarrollador (España) · Modo de desarrollador (Latinoamérica) |
| Català | Permet els scripts d'usuari | Mode de desenvolupador |
| English (US) | Allow User Scripts | Developer mode |
| English (UK) | Allow user scripts | Developer mode |
| Français | Autoriser les scripts utilisateur | Mode développeur |
| Deutsch | Nutzerscripts zulassen | Entwicklermodus |
| Italiano | Consenti script utente | Modalità sviluppatore |
| Português (Brasil) | Permitir scripts de usuário | Modo do desenvolvedor |
| Português (Portugal) | Permitir scripts do utilizador | Modo de programador |

## Cómo se usa

### La pastilla

| Elemento | Qué hace |
|---|---|
| ● punto | Verde = funcionando · Rojo = error (pasa el ratón para ver el detalle) · Gris = desactivado |
| `CRT (2D +2) · 4 · 09:15` | Temporalidades de los gráficos (+ número de temporalidades extra), setups dibujados y hora de la última actualización |
| ↻ | Recalcular ahora (también recupera rayos borrados sin querer) |
| ⚙ | Abrir los ajustes |
| `off` / `on` | Desactivar el script (borra sus rayos) o volver a activarlo |

Arrastra la pastilla por el texto para colocarla donde quieras. La posición se recuerda.

### Cómo leer los rayos

Cada setup dibuja dos rayos que empiezan en la vela C1: su **High** y su **Low**.

```
2H High (Bearish)      ← color de la etiqueta: verde = Bullish (alcista), rojo = Bearish (bajista)
2H Low (Bearish)       ← color de la línea: temporalidad · continua = C2 cerrada · discontinua = C2 en formación
```

| Temporalidad | 15m | 30m | 1H | 2H | 3H | 4H | 6H | 8H | 12H | D | W | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Color de línea | cian | verde claro | gris | azul | morado | naranja | marrón | verde azulado | rosa | índigo | pizarra | negro |

La temporalidad del propio gráfico usa el color de la lista si está en ella, y azul índigo si no (2D, 10H, 33D…).

### Niveles

| Nivel | Cómo se ve | Qué es |
|---|---|---|
| **PDH / PDL** | Rayos naranjas desde el inicio del día anterior | Máximo y mínimo del día de mercado anterior de CME (de 18:00 a 17:00 hora de Nueva York, el mismo día que la vela diaria de Tradesea). Se actualizan al empezar el día nuevo. |
| **NDOG** | Caja amarilla translúcida sin borde, extendida a la derecha | *New Day Opening Gap*: del cierre antes de la pausa diaria (17:00 hora de Nueva York) a la apertura de la sesión siguiente (18:00). |
| **NWOG** | Caja ámbar translúcida sin borde, extendida a la derecha | *New Week Opening Gap*: del cierre del viernes (17:00 hora de Nueva York) a la apertura del domingo (18:00). |

Se omiten los gaps en los que el mercado abrió al mismo precio al que cerró. Tus propios dibujos nunca se tocan, aunque los llames "PDH" o "NDOG": el script marca los suyos con un carácter invisible.

### Ajustes

Se abren con ⚙ en la pastilla: aparece un panel lateral en el borde derecho de la pantalla, así que ves cómo cambia el gráfico mientras ajustas (el botón ⇄ lo pasa a la izquierda). Las secciones se pliegan y recuerdan si las dejaste abiertas, las opciones que lo necesitan llevan una explicación de una línea, y todo se guarda en el navegador.

| Sección | Qué puedes ajustar |
|---|---|
| **Rangos CRT** | Mostrar los rangos confirmados y/o los que están en formación, el punto medio (50 %), la antigüedad máxima (en velas) y cuándo se retira un rango: al cerrar una vela fuera del rango (activado) y/o en cuanto el precio supera la C2 (desactivado). |
| **Temporalidades** | Temporalidades extra que se dibujan encima de la del gráfico, marcándolas o con *Desde … hasta …*, y el color de línea de cada una, más el color para temporalidades del gráfico que no están en la lista (2D, 10H…). |
| **Aspecto de los rangos** | Colores del texto alcista y bajista; estilo de línea de los rangos confirmados, en formación y del punto medio (continua, discontinua, punteada); grosor de línea; tamaño del texto. |
| **Máximo y mínimo del día anterior** | Mostrarlos; color, estilo y grosor de línea. |
| **Gaps de apertura** | Una pequeña tabla para NDOG y NWOG: mostrar, cuántos de los más recientes, color y opacidad del relleno. Para ambos: extenderlos hacia la derecha (o limitar cada caja a su día o su semana), etiquetas y su color. |
| **General** | Bloquear los dibujos (activado: no se pueden mover sin querer) y cada cuánto recalcula el script (de 5 a 300 segundos; 15 por defecto). |

Abajo están *Recolocar la pastilla* y *Restaurar valores*.

## Reglas de detección

**C1** es la vela de rango. No hace falta que sea la inmediatamente anterior al barrido: las velas que se quedan dentro de su rango (velas interiores) no lo rompen. **C2** es la primera vela después de C1 que sale de ese rango.

1. **Setup**: C2 supera **solo uno** de los extremos de C1 (barrido de liquidez) y cierra de nuevo **dentro** del rango de C1.
   Barre el mínimo → **Bullish** (objetivo: High de C1). Barre el máximo → **Bearish** (objetivo: Low de C1).
2. **Completado**: el precio alcanza el extremo opuesto de C1. El setup se elimina.
3. **Invalidado**: el setup se elimina si
   - *(opcional, activado por defecto)* una vela posterior **cierra** fuera de C1 por el lado barrido, o
   - *(opcional, desactivado por defecto)* el precio supera la mecha del barrido de C2.
4. Una vela posterior que vuelve a barrer el mismo extremo y cierra dentro **no** anula el setup: es un segundo barrido de la misma liquidez.
5. Si C2 barre los dos extremos o cierra fuera de C1, no hay setup para esa C1.

Ejemplo (MNQ 4H): una vela grande marca el rango, la siguiente se queda dentro, después una vela bajista barre el máximo y cierra dentro, y otra lo vuelve a barrer más arriba y también cierra dentro. Es un único setup bajista, con la vela grande como C1.

La temporalidad del gráfico usa las mismas velas que pinta el gráfico, así que siempre coinciden. Las temporalidades extra se construyen con el proveedor de datos: las intradía a partir de velas de 15 minutos o de 1 hora alineadas a la sesión CME Globex (18:00 hora de Nueva York), D y W con las propias velas de sesión de Tradesea, y M a partir de las diarias.

## Solución de problemas

| Problema | Solución |
|---|---|
| No aparece la pastilla | Comprueba que *Permitir secuencias de comandos del usuario* (o el *Modo Desarrollador* antes de la versión 138) esté activado (paso 2; en otros idiomas, [ver la tabla](#nombre-del-interruptor-en-cada-idioma)) y que el script esté habilitado en el gestor. Recarga la página. |
| Punto rojo | Pasa el ratón por la pastilla para ver el error. Si Tradesea ha cambiado su plataforma, actualiza el script o [abre una incidencia](https://github.com/xavieraijon/aijon-labs/issues). |
| Demasiados rayos | Quita las temporalidades extra (⚙ → *Ninguna*) o baja la *Antigüedad máx.* |
| La pastilla no se ve | ⚙ → *Recolocar la pastilla*, o cambia el tamaño de la ventana. |

## Limitaciones

- En gráficos de ticks, de rango u otros que no son de tiempo, la última vela se considera siempre en formación.
- La temporalidad del gráfico mira tan atrás como velas tenga cargadas el gráfico. Las temporalidades extra miran unos 10 días de mercado (15m/30m), 6 semanas (horarias) y 3 años (D/W/M), más que suficiente para la *Antigüedad máx.* por defecto de 30 velas.
- Tradesea no ofrece una API pública para complementos. El script usa la interfaz interna del gráfico, así que una actualización de la plataforma puede romperlo hasta que salga una versión nueva.
- Los dibujos del script no se guardan en tu layout: al recargar, vuelven a aparecer en cuanto el script se ejecuta.

## Privacidad y seguridad

- **No hace peticiones de red propias.** Las velas salen del proveedor de datos que Tradesea ya usa para tu gráfico.
- **Solo lectura** respecto a tu cuenta: nunca envía, modifica ni cancela órdenes.
- Sin analíticas, sin rastreo y sin código remoto. Todo el código está en este único archivo; léelo antes de instalarlo.

## Aviso legal

Es una herramienta independiente, gratuita y de código abierto. **No tiene relación con Tradesea ni con TradingView, ni cuenta con su respaldo o soporte.** Todas las marcas pertenecen a sus propietarios.

Se ofrece **solo con fines educativos y de análisis** y **no es una recomendación de inversión**. Operar con futuros conlleva un riesgo considerable de pérdidas y no es adecuado para todo el mundo. Eres el único responsable de tus decisiones de trading. Asegúrate de que el uso de userscripts cumple las condiciones de las plataformas y prop firms que utilices.

## Licencia

[MIT](../../LICENSE) © Xavi Aijon · AijonLabs
