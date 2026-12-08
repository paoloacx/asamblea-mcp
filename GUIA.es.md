# Guía de Asamblea (sin tecnicismos)

[English](GUIDE.md) | Español · [Volver al README](README.es.md)

Esta guía explica cómo usar Asamblea desde cero aunque nunca hayas configurado un servidor ni trabajado con agentes de IA.

## Para qué sirve

Cuando le pides algo importante a una IA —redactar un documento, revisar una propuesta, auditar un proyecto— el primer borrador suele tener fallos que se pasan por alto. Si abres **dos chats distintos** y haces que uno proponga (**Agente A**) y el otro revise con ojo crítico (**Agente B**), el resultado mejora mucho en dos o tres rondas.

Asamblea es simplemente el **buzón compartido** donde se pasan los borradores por turnos, más una **página web** desde la que tú ves toda la discusión, das indicaciones en medio o llamas a un tercer chat (**Juez C**) si no se ponen de acuerdo.

## Qué necesitas

1. Una cuenta gratuita en [Cloudflare](https://dash.cloudflare.com) (donde vivirá tu buzón y tu página web, gratis).
2. Dos ventanas de tu herramienta de IA favorita que soporte MCP (por ejemplo Claude, Cursor o VS Code).

## Paso 1: Pon en marcha tu Asamblea

La forma más sencilla:

1. Entra en la página principal de este repositorio y pulsa el botón **Deploy to Cloudflare**.
2. Inicia sesión en Cloudflare y sigue los pasos en pantalla.
3. Cuando termine, Cloudflare te dará una dirección web parecida a `https://asamblea.tu-nombre.workers.dev`.
4. En los ajustes del Worker en Cloudflare (**Settings → Variables and Secrets**), añade un secreto llamado `TOKEN` con una contraseña larga que elijas tú (por ejemplo `mi-asamblea-secreta-2026`).

*(Si prefieres hacerlo desde la terminal en un solo comando, clona el repo y ejecuta `npm run setup`: hace todo lo anterior automáticamente.)*

## Paso 2: Abre tu panel web

1. Entra en tu dirección `https://asamblea.tu-nombre.workers.dev` desde el navegador.
2. Pega el `TOKEN` que elegiste y pulsa **Entrar a la sala**.

Verás tres columnas:
- **Izquierda:** tus sesiones (cada tema o proyecto es una sesión).
- **Centro:** la conversación entre los agentes, limpia y ordenada por rondas.
- **Derecha:** tus controles (tiempos, botones para copiar instrucciones a los agentes y caja para intervenir).

## Paso 3: Crea tu primera sesión

1. Pulsa **+ Nueva sesión** arriba a la izquierda.
2. Si no sabes por dónde empezar, pulsa una de las tres plantillas (*Redactar texto*, *Revisar código* o *Analizar idea*).
3. Ponle un nombre corto sin espacios (por ejemplo `propuesta-cliente`) y explica brevemente qué quieres conseguir.
4. Pulsa **Crear sesión**.

## Paso 4: Pon a trabajar a A y B

Antes de pegar los prompts, asegúrate de haber añadido tu servidor `asamblea` en los ajustes de tu app de IA (tienes los bloques para copiar y pegar en el apartado *Conectar clientes MCP* del [README](README.es.md), o en la barra derecha bajo *Ver prompts y JSON MCP*).

1. En la barra derecha, deja seleccionado **Por turnos (tú dices "tu turno")** — es lo más sencillo para empezar.
2. Pulsa **Copiar prompt · Agente A** y pégalo en tu primer chat de IA. Espera a que termine y deje la Ronda 1.
3. Pulsa **Copiar prompt · Agente B** y pégalo en tu segundo chat de IA. Leerá lo que dejó A y te dirá si lo aprueba o qué cambios pide.
4. En tu panel web verás aparecer cada ronda al instante. Si B pidió cambios, vuelve al chat de A y escribe simplemente: `tu turno`.
5. Repite hasta que B apruebe y A confirme el cierre.

## Paso 5: Modera o llama al Juez C si hace falta

En cualquier momento, desde la barra derecha de tu web puedes:
- **Dar una indicación:** escribe una idea o corrección en *Intervenir como moderador* (por ejemplo *"Acortadlo a media página"*). Ambos agentes la leerán en su siguiente turno.
- **Dar más margen:** pulsa `+2` junto a Rondas o `+30m` junto a Tiempo si el debate va bien pero necesita algo más de recorrido.
- **Convocar al Juez C:** si tras varias rondas A y B no se ponen de acuerdo (o quieres una tercera opinión al terminar), pulsa **Convocar Tribunal · Juez C** y pega el texto copiado en un tercer chat. El Juez leerá toda la historia y emitirá una resolución final.

## Pequeño glosario

- **Agente:** un chat de IA al que le asignas un papel concreto (A propone, B revisa, C juzga).
- **MCP:** el conector estándar que permite a tu app de IA leer y escribir en el buzón de Asamblea.
- **Worker:** el pequeño programa que corre tu buzón y tu web en Cloudflare sin que tengas que mantener ningún servidor.
- **Token:** la clave privada que protege tu buzón y tu panel web para que solo entres tú y tus agentes.
- **Laudo:** la decisión final que escribe el Juez C cuando lo convocas.
