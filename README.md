# ITEnglish, versión web

Práctica de inglés técnico de software, con vocabulario, lectura, escucha, escritura, habla y ahorcado.

**En línea:** https://cardel-trabajos-de-grado.github.io/C17-itenglish-web/

| | |
|---|---|
| Trabajo de grado | Prototipo de aplicación móvil como apoyo en inglés técnico, enfocado a los estudiantes de último semestre de Ingeniería de Sistemas |
| Autor | Joan Sebastián Díaz Ocampo |
| Director | Carlos Andrés Delgado Saavedra |
| Universidad y programa | Universidad del Valle, sede Tuluá. Ingeniería de Sistemas |
| Año | 2021 |
| Código original | [Aplicación para Android](https://github.com/cardel-trabajos-de-grado/C17-TGAppPro) |

## Qué trae

- **Vocabulario.** 61 palabras en diez temas, con definición, ejemplo y pronunciación.
- **Lectura.** Una práctica con dos opciones y un cuestionario con cuatro opciones y treinta segundos por pregunta.
- **Escucha.** Una oración leída en voz alta, con la palabra que falta.
- **Escritura.** Completar la oración.
- **Habla.** Decir la palabra y comprobar si el navegador la reconoce.
- **Ahorcado.** Adivinar la palabra por su significado.

Los ejercicios están solo en inglés, como en la aplicación original.

## De dónde sale el contenido

Las palabras y su reparto en grupos son del código original. `market driven` no tenía grupo y se puso en el de ingeniería de requisitos. Los nombres de los temas son los de la tabla 4 del documento, y cada grupo lleva el que mejor lo describe. Las cinco vidas, los treinta segundos y las diez monedas por acierto también son del original.

**Las definiciones y las oraciones se escribieron para esta página.** Las preguntas del original estaban en su base de datos, que el repositorio no incluye. Varias definiciones del ahorcado correspondían a otra palabra, entre ellas las de las dos leyes del cambio del software, así que se escribieron de nuevo.

## Diferencias con la aplicación original

- **Escucha.** El original usa fragmentos de podcasts. Aquí lee la voz del equipo.
- **Escritura.** El documento la menciona entre las habilidades. El ejercicio de completar se hizo para esta página.
- **Cuentas.** No hay usuarios ni tabla de clasificación. Las monedas y los mejores resultados quedan en el navegador y se pueden borrar.
- **Anuncios.** El original los mostraba. Esta versión no tiene.

El ejercicio de habla usa el reconocimiento de voz del navegador, que puede enviar el audio a su proveedor. La página no guarda la voz. Si el navegador no tiene reconocimiento, cada quien califica su pronunciación.

## Cómo ejecutarla

```bash
python3 -m http.server -d sitio 8000
```

Las pruebas corren con Node 22: `node --test tests/juego.test.js`.

## Licencia

El repositorio original no declara licencia. Los derechos del trabajo son de su autor.
