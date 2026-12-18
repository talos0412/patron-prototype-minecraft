# Patrón Creacional Prototype — Spawner de Zombies (Estilo Minecraft)

Aplicación web interactiva diseñada para demostrar el **patrón de diseño creacional Prototype** en una exposición universitaria, comparando en tiempo real **Copia Profunda (Deep Copy)** frente a **Copia Superficial (Shallow Copy)**.

## Estructura del proyecto

- [`prototype.js`](./prototype.js): Implementación pura del patrón:
  - **`Prototipo`**: clase base/interfaz que declara `clonar(esProfunda)`.
  - **`Enemigo`**: prototipo concreto con `id`, `nombre`, `tipo`, `vida`, `ataque`, `color` y el arreglo mutable `armas`.
  - **`obtenerIdReferencia()`**: usa un `WeakMap` para mostrar la dirección real en memoria de cada arreglo `armas` (`0x10B4`, `0x10C8`, etc.).
- [`app.js`](./app.js): Rol **Cliente**. Invoca `zombieBase.clonar(esProfunda)` sin usar un constructor pesado, actualiza la interfaz y registra eventos en la consola estilo chat de Minecraft.
- [`index.html`](./index.html) y [`styles.css`](./styles.css): Interfaz visual pixel art estilo inventario de Minecraft.
- [`zombie-face.png`](./zombie-face.png): Avatar pixel art del Zombie.
- [`Patron_prototype.pdf`](./Patron_prototype.pdf): Material de apoyo / diapositivas de la exposición.

## Conceptos clave para la exposición

| Modo de clonación | ¿Qué copia? | Resultado al modificar `vida` | Resultado al modificar `armas` (inventario) |
| :--- | :--- | :--- | :--- |
| **Copia Profunda** (`clonar(true)`) | Todo el objeto y crea un nuevo arreglo `[...this.armas]` | Solo cambia el clon | Solo cambia el clon (**memoria independiente**) |
| **Copia Superficial** (`clonar(false)`) | Solo el primer nivel; comparte la referencia `this.armas` | Solo cambia el clon | **Cambia también el Zombie original** (**referencia compartida**) |

## Cómo ejecutarlo localmente

Como usa ES Modules (`type="module"`), ábrelo mediante un servidor local (por ejemplo, con Python o la extensión *Live Server* de VS Code):

```bash
python -m http.server 8000
```

Luego abre en tu navegador: `http://localhost:8000`
