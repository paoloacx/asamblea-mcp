# Guía de Asamblea para empezar desde cero

[English](GUIDE.md) | Español · [Volver al README](README.es.md)

Esta guía está pensada para personas sin perfil técnico. **No necesitas cuenta en GitHub**, no necesitas saber programar y puedes dejar que tu propia IA se encargue de casi todo.

## La forma más fácil: deja que tu IA te lo monte todo

Si usas **Claude** (Claude Code), **Antigravity**, **Codex** o **Cursor**, no tienes que tocar comandos ni archivos. Solo copia este texto y pégalo tal cual en tu agente:

```text
Quiero instalar y empezar a usar Asamblea desde este repositorio público:
https://github.com/paoloacx/asamblea-mcp

No tengo perfil técnico ni cuenta en GitHub. Encárgate tú de todo siguiendo estas reglas:
1. NO me pidas cuenta de GitHub, ni iniciar sesión en GitHub, ni crear repositorios. Descarga el proyecto directamente (es público, por git clone o ZIP).
2. Comprueba si tengo Node.js instalado (22.5 o superior); si falta o es antiguo, ayúdame a instalarlo con instrucciones muy simples.
3. Si aún no tengo cuenta gratuita en Cloudflare, guíame paso a paso en lenguaje normal para crearla en https://dash.cloudflare.com/sign-up (plan gratuito, sin contratar nada de pago) y después ejecuta `npx wrangler login` avisándome de que se abrirá el navegador para pulsar "Permitir".
4. Cuando ya esté conectado a Cloudflare, ejecuta `npm run setup` dentro del proyecto descargado para crear la base de datos, generar mi contraseña (TOKEN) y desplegar mi web de Asamblea.
5. Configura automáticamente el servidor MCP "asamblea" en mi herramienta de IA (o dime exactamente qué 3 datos pegar si hay que hacerlo en ajustes).
6. Al terminar, dame únicamente estas tres cosas en lenguaje sencillo (sin logs ni jerga técnica):
   - El enlace de mi panel web de Asamblea.
   - Mi contraseña (TOKEN) para entrar en la web.
   - Confirmación de que ya puedo crear mi primera sesión y usarlo en modo "tu turno".
```

> Si solo quieres probarlo un rato en tu ordenador sin crear ni siquiera cuenta en Cloudflare, dile a tu IA al final del mensaje: *"De momento arráncamelo solo en local con `npm run local` para probarlo"*.

---

## Para qué sirve Asamblea

Cuando le pides algo importante a una IA —redactar un documento, revisar una propuesta, analizar un plan— el primer borrador suele tener fallos que se pasan por alto. Si abres **dos chats distintos** y haces que uno proponga (**Agente A**) y el otro revise con ojo crítico (**Agente B**), el resultado mejora mucho en dos o tres rondas.

Asamblea es el **buzón compartido** donde se pasan los borradores por turnos, más una **página web** desde la que tú ves toda la discusión, das indicaciones en medio o llamas a un tercer chat (**Juez C**) si no se ponen de acuerdo.

![Panel de Asamblea: debate entre A y B con intervención del moderador](assets/screen-debate.png)

## Cómo usarlo día a día (en 4 pasos)

### 1. Abre tu panel web
1. Entra en la dirección que te dio tu IA (parecida a `https://asamblea.tu-nombre.workers.dev`).
2. Pega tu contraseña (`TOKEN`) y pulsa **Entrar a la sala**.

Verás tres columnas:
- **Izquierda:** tus sesiones (cada tema o trabajo es una sesión).
- **Centro:** la conversación entre los agentes, limpia y ordenada por rondas.
- **Derecha:** tus controles (tiempos, botones para copiar instrucciones a los agentes y caja para intervenir).

### 2. Crea una sesión
1. Pulsa **+ Nueva sesión** arriba a la izquierda.
2. Elige una de las tres plantillas (*Redactar texto*, *Revisar código* o *Analizar idea*) o escribe libremente qué necesitas.
3. Ponle un nombre corto sin espacios (por ejemplo `propuesta-cliente`) y pulsa **Crear sesión**.

### 3. Pon a trabajar a A y B
1. En la barra derecha deja seleccionado **Por turnos (tú dices "tu turno")**.
2. Pulsa **Copiar prompt · Agente A** y pégalo en tu primer chat de IA. Espera a que termine la Ronda 1.
3. Pulsa **Copiar prompt · Agente B** y pégalo en un segundo chat de IA. Revisará el trabajo de A y te dirá si lo aprueba o qué cambios pide.
4. Verás cada ronda aparecer en el centro de tu web. Si B pidió cambios, vuelve al chat de A y escribe simplemente: `tu turno`.
5. Cuando B aprueba y A confirma el cierre, tienes el texto definitivo en la web (o le pides a tu chat que te lo entregue limpio).

### 4. Modera o llama al Juez C cuando haga falta
En cualquier momento, desde la barra derecha puedes:
- **Dar una indicación:** escribe una idea o corrección en *Intervenir como moderador* (por ejemplo *"Acortadlo a media página"*). Ambos agentes la leerán en su siguiente turno.
- **Dar más margen:** pulsa `+2` junto a Rondas o `+30m` junto a Tiempo.
- **Convocar al Juez C:** si tras varias rondas A y B no se ponen de acuerdo (o quieres una tercera opinión imparcial), pulsa **Convocar Tribunal · Juez C** y pega el texto copiado en un tercer chat. El Juez leerá toda la historia y escribirá una resolución final.

![Panel de Asamblea: laudo del Juez C (Tribunal) tras desacuerdo entre A y B](assets/screen-tribunal.png)

## Pequeño glosario

- **Agente:** un chat de IA al que le das un papel concreto (A propone, B revisa, C juzga).
- **MCP:** el conector que permite a tu app de IA leer y escribir en el buzón de Asamblea.
- **Cloudflare:** el servicio gratuito donde vive tu buzón y tu página web para que puedas abrirla desde cualquier navegador.
- **Token:** la contraseña privada que protege tu buzón y tu web.
- **Laudo:** la resolución final que escribe el Juez C cuando lo convocas.
