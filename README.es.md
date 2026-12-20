# Tile Confirm Buttons

[English](README.md) · [Cambios](CHANGELOG.md)

Una fila de botones para las **tarjetas Tile** de Home Assistant que se ve exactamente como las funcionalidades de serie, con una **confirmación opcional de dos toques** copiada del botón «Abrir puerta» de los detalles de las cerraduras. Pensada para los botones que no quieres pulsar sin querer al hacer scroll: la puerta del garaje, una cancela, reiniciar un servidor…

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/example-dark.png">
  <img alt="Tile Confirm Buttons: puerta del garaje en reposo, pidiendo confirmación y hecho; botones de luces, scripts y posiciones" src="img/example-light.png">
</picture>

## Qué hace

- **Aspecto de serie.** Usa los botones de Home Assistant (`ha-control-button`) y los mismos estilos que sus funcionalidades. En reposo, los botones de una persiana o puerta son idénticos, píxel a píxel, a la funcionalidad «Abrir/cerrar» de serie.
- **Confirmación como en las cerraduras.** El primer toque convierte solo ese botón en «¿Realmente abrirla?» con el color de aviso del tema. Un segundo toque antes de 5 segundos actúa, y el botón muestra «✓ Hecho» en verde durante 2 segundos. Mismos colores, textos y tiempos que la cerradura. Si la pregunta no cabe (tarjeta estrecha), sale una corta («¿Abrir?»).
- **Cualquier botón, cualquier acción.** Cada botón lleva los `tap_action` y `hold_action` de siempre: alternar, más información, ejecutar una acción, navegar, URL… Los botones pueden mostrar un icono o un texto.
- **Colores según el estado, sin CSS.** Ponle una `entity` a un botón y se colorea como el icono del Tile: color de inactivo apagado y color de estado encendido (las luces, con su color real). Ya no hacen falta estilos por botón.
- **Abrir los detalles tras abrir.** Con `more_info_after_open`, los detalles de la persiana o puerta se abren unos segundos después de abrirla, para cerrarla de nuevo con un toque (salvo que ya esté cerrada).
- **En tu idioma.** Los textos que existen en Home Assistant salen del propio Home Assistant. El resto, en inglés (por defecto), español, catalán, gallego, euskera, francés, alemán, italiano, portugués (de Portugal y Brasil) y neerlandés.
- **Editor visual** con los selectores de Home Assistant, incluida la lista de botones.
- Ligera: sin dependencias, un archivo de unos 8 KB comprimido.

## Instalación

### Marketplace (HACS)

[![Abrir en el Marketplace de tu Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=jjprz&repository=tile-confirm-buttons&category=plugin)

Busca **Tile Confirm Buttons**, instálala y recarga el navegador.

Mientras no esté en el catálogo, añade `https://github.com/jjprz/tile-confirm-buttons` como repositorio personalizado de tipo **Dashboard**.

### Manual

1. Descarga `tile-confirm-buttons.js` de la [última versión](https://github.com/jjprz/tile-confirm-buttons/releases/latest) y cópialo en `/config/www/`.
2. Añádelo en **Ajustes → Paneles → ⋮ → Recursos** como `/local/tile-confirm-buttons.js` (módulo JavaScript).

Necesita Home Assistant 2025.11 o posterior.

## Uso

Es una **funcionalidad** de la tarjeta Tile (y de cualquier tarjeta que admita funcionalidades). En el editor de la tarjeta, elige **Añadir funcionalidad → Tile Confirm Buttons**, o en YAML:

```yaml
type: tile
entity: cover.garaje
features:
  - type: custom:tile-confirm-buttons
    confirm: true
    more_info_after_open: 20
```

Sin `buttons`, una persiana o puerta tiene sus botones de abrir, parar y cerrar (solo los que admite, desactivados cuando no hacen nada, como la funcionalidad de serie).

### Botones propios

```yaml
type: tile
entity: light.cocina
features:
  - type: custom:tile-confirm-buttons
    buttons:
      - icon: mdi:led-strip
        entity: light.tira_cocina        # tocar la alterna, mantener abre sus detalles
      - icon: mdi:ceiling-light
        entity: light.techo_cocina
```

```yaml
type: tile
entity: cover.venecianas
features:
  - type: custom:tile-confirm-buttons
    buttons:
      - label: 0 %
        tap_action:
          action: perform-action
          perform_action: cover.set_cover_position
          target:
            entity_id: cover.venecianas
          data:
            position: 0
      - label: 50 %
        tap_action:
          action: perform-action
          perform_action: cover.set_cover_position
          target:
            entity_id: cover.venecianas
          data:
            position: 50
```

```yaml
type: tile
entity: script.conmutar_garaje
features:
  - type: custom:tile-confirm-buttons
    buttons:
      - icon: mdi:unfold-more-horizontal
        confirm: true
        confirm_text: ¿Realmente moverla?
        confirm_text_short: ¿Mover?
        tap_action:
          action: perform-action
          perform_action: script.conmutar_garaje
```

## Opciones

### Fila

| Opción | Por defecto | Descripción |
|---|---|---|
| `buttons` | botones de la persiana | Lista de botones (ver abajo). Sin ella, los de abrir / parar / cerrar de la persiana o puerta del Tile. |
| `confirm` | `false` | Pedir confirmación en todos los botones de la fila. Cada botón puede cambiarlo. |
| `confirm_seconds` | `5` | Segundos para confirmar antes de que el botón vuelva a la normalidad. |
| `more_info_after_open` | desactivado | Persianas y puertas: segundos tras abrir para abrir sus detalles, salvo que para entonces ya esté cerrada. Funciona aunque se cambie de vista. |

### Botón

| Opción | Por defecto | Descripción |
|---|---|---|
| `icon` | | Icono, p. ej. `mdi:garage`. |
| `label` | | Texto, que se muestra en lugar del icono. |
| `entity` | | Colorea el botón según su estado, como el icono del Tile. Destino de las acciones por defecto. |
| `tap_action` | `toggle` | Cualquier acción de Home Assistant. Actúa sobre la `entity` del botón o, si no tiene, sobre la del Tile. |
| `hold_action` | `more-info` | Cualquier acción de Home Assistant, al mantener pulsado medio segundo. |
| `color` | color de estado | Color al estar encendido: un color del tema (`amber`, `red`…) o cualquier color CSS. |
| `confirm` | el de la fila | Pedir confirmación en este botón. |
| `confirm_text` | «¿Seguro?» | La pregunta del primer toque. |
| `confirm_text_short` | «¿Seguro?» | La que se usa si la pregunta no cabe. |

En los botones de persianas y puertas, las preguntas son «¿Realmente abrirla?» (de Home Assistant), «¿Realmente cerrarla?» y «¿Realmente pararla?», cada una con su forma corta.

## Notas

- La opción `confirmation` de las acciones de Home Assistant sigue funcionando, pero abre una ventana; la confirmación de esta funcionalidad se queda en el botón.
- El toque en el icono del propio Tile no cambia: si quieres que también pregunte, usa `confirmation` en su `icon_tap_action`, o ponlo en `more-info`.

## Desarrollo

```sh
npm ci
npm run build   # dist/tile-confirm-buttons.js
npm test        # compila y pasa las pruebas
npx tsc --noEmit -p .
```

Las traducciones son bienvenidas: añade un idioma a `src/strings.json` con todas las claves de `en`.

## Licencia

MIT, salvo las partes adaptadas del frontend de Home Assistant (las reglas de los botones de persianas y los colores de estado en `src/model.ts`, y los estilos de `src/styles.ts`), que tienen la licencia Apache 2.0 (ver [LICENSE-APACHE](LICENSE-APACHE)).
