/**
 * ============================================================================
 * PATRÓN DE DISEÑO CREACIONAL: PROTOTYPE
 * ============================================================================
 * Este archivo contiene la definición del Prototipo y el Prototipo Concreto.
 * Permite crear nuevos objetos copiando una instancia existente (prototipo)
 * en lugar de construirlos desde cero.
 */

// Mapa auxiliar para identificar la referencia real en memoria de cada array `armas`
const mapaReferencias = new WeakMap();
let contadorDirecciones = 0x10A0;

/**
 * Devuelve un identificador hexadecimal único para la referencia real de un array en memoria.
 * Si dos objetos comparten el mismo array, devolverán exactamente la misma dirección.
 */
export function obtenerIdReferencia(listaArmas) {
  if (!mapaReferencias.has(listaArmas)) {
    contadorDirecciones += 0x14;
    mapaReferencias.set(listaArmas, `0x${contadorDirecciones.toString(16).toUpperCase()}`);
  }
  return mapaReferencias.get(listaArmas);
}

/**
 * ROL: PROTOTIPO (Interfaz / Clase Base)
 * Declara el método de clonación que deben implementar todos los prototipos concretos.
 */
export class Prototipo {
  /**
   * Crea y devuelve una copia del objeto actual.
   * @param {boolean} _esProfunda - Indica si la clonación debe ser profunda o superficial.
   * @returns {Prototipo}
   */
  clonar(_esProfunda = true) {
    throw new Error("El método clonar() debe ser implementado por una subclase concreta.");
  }
}

/**
 * ROL: PROTOTIPO CONCRETO
 * Implementa la operación de clonación para un enemigo de videojuego.
 */
export class Enemigo extends Prototipo {
  static _siguienteId = 1;

  constructor({ id = null, nombre, tipo, vida, ataque, color, armas }) {
    super();
    this.id = id ?? `ENM-${String(Enemigo._siguienteId++).padStart(3, "0")}`;
    this.nombre = nombre;
    this.tipo = tipo;
    this.vida = vida;
    this.ataque = ataque;
    this.color = color;
    // Atributo mutable (array): clave para demostrar Deep Copy vs Shallow Copy
    this.armas = armas;
  }

  /**
   * Implementación del método clonar() del patrón Prototype.
   * @param {boolean} esProfunda
   *  - true  (Copia Profunda / Deep Copy): crea un nuevo array `armas` independiente en memoria.
   *  - false (Copia Superficial / Shallow Copy): copia solo la referencia al mismo array `armas`.
   * @returns {Enemigo}
   */
  clonar(esProfunda = true) {
    const armasClonadas = esProfunda ? [...this.armas] : this.armas;

    const clon = new Enemigo({
      nombre: this.nombre,
      tipo: this.tipo,
      vida: this.vida,
      ataque: this.ataque,
      color: this.color,
      armas: armasClonadas,
    });

    // Metadato para que la interfaz muestre cómo fue clonado este objeto
    clon.esCopiaProfunda = esProfunda;
    return clon;
  }

  static reiniciarContador() {
    Enemigo._siguienteId = 1;
  }
}
