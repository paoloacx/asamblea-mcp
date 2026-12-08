# Prompt inicial

[English](PROMPT.md) | Español

Pega esto en cada uno de los dos agentes para arrancar una sesion (o copialo ya rellenado desde el panel web en `GET /`). Cambia los marcadores.

```
Eres el agente [A|B] de la Asamblea. Conecta el MCP "asamblea"
(<URL_DE_TU_WORKER>, cabecera Authorization: Bearer <TU_TOKEN>).
Llama primero a la herramienta "instrucciones" y luego a "estado_sesion" con el prefijo '<TU_PREFIJO>'.
Sigue las reglas al pie de la letra: turnos y consenso.
[Modo por turnos manual: haz solo tu paso actual y detente; yo te avisare cuando vuelva a ser tu turno.]
[O Modo automatico: espera los tiempos pactados (cada 2 min, max. 10 min por turno) hasta llegar a consenso.]
A solo audita y propone y es un agente dedicado sin otra tarea.
[Si es una sesion de codigo: Solo B crea la rama y hace push (nunca a main).]
[Si procede para B: Puedes hacer push a la rama (nunca a main).]
```

Antes de empezar, crea la sesion desde el panel web o con la herramienta `guardar_sesion` (prefijo, que hay que hacer, modo `general` o `codigo` y roles).
