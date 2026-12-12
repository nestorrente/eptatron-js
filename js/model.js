'use strict';

/* EptatronJS Model */

/* global BS */

(function() {

	/*
	 * ¿Lanzar eventos indicando los cambios en el tablero?
	 * Otra opción es implementar un patrón Observer, pero teniendo eventos es un poco estúpido.
	 *
	 * La idea es tener una buena forma de saber qué bloques deben moverse/eliminarse en la GUI.
	 * FALTA saber qué bloques han cambiado de estado.
	 */

	var notNullPredicate = function(e) { return e !== null; };

	/**
	 * Cuenta interna de los identificadores de los bloques.
	 *
	 * @type Number
	 */
	var nextBlockID = 0;

	/**
	 * function Block(int value[, int state])
	 * 
	 * @param {Number} value Valor numérico del bloque.
	 * @param {Number} state [Opcional] Estado del bloque.
	 * @returns {Block}
	 */
	window.Block = function Block(value, state) {

		/**
		 * Id del bloque.
		 */
		this.id = nextBlockID++;

		/**
		 * Valor del bloque:
		 *   - 0: Bloque bomba.
		 *   - 1-∞: Bloque número.
		 */
		this.value = value;

		/**
		 * Estado del bloque (se ignora en los bloques de tipo bomba, aunque se recomienda que su estado siempre sea 0):
		 *   - 0: Desbloqueado.
		 *   - 1-∞: Bloqueado.
		 */
		this.state = state ? state : 0;

	};

	/**
	 * function Grid([int width[, int height]])
	 * 
	 * @param {Number} width [Opcional] Ancho (en número de bloques) de la rejilla.
	 * @param {Number} height [Opcional] Alto (en número de bloques) de la rejilla.
	 * @returns {Grid}
	 */
	window.Grid = function Grid(width, height) {

		/**
		 * Ancho del tablero (número de columnas o número de bloques en cada fila).
		 *
		 * @type Number
		 */
		this.width = width || 7;

		/**
		 * Alto del tablero (número de filas o número de bloques en cada columna).
		 *
		 * @type Number
		 */
		this.height = height || this.width;

		/**
		 * Array de enteros indicando el número de bloques que hay en cada fila.
		 *
		 * @type Array
		 */
		this.rowCounts = new Array(height);

			for(var i=0; i<height; ++i) {
				this.rowCounts[i] = 0;
			}

		/**
		 * Array de enteros indicando el número de bloques que hay en cada columna.
		 *
		 * @type Array
		 */
		this.columnCounts = new Array(width);

			for(var i=0; i<height; ++i) {
				this.columnCounts[i] = 0;
			}

		/**
		 * Cola de objetos indicando las posiciones de aquellos bloques numéricos que se deben eliminar (llamados <em>eliminables</em>) en la vuelta actual.
		 *
		 * Las posiciones son objetos <code>{'id': $block.id, 'ci': $columnIndex, 'ri': $rowIndex}</code>.
		 *
		 * @type Array
		 */
		this.removablePositionsByNumber = [];

		/**
		 * Cola de objetos indicando las posiciones de aquellos bloques bomba que se deben eliminar (llamados <em>eliminables</em>) en la vuelta actual.
		 *
		 * Las posiciones son objetos <code>{'id': $block.id, 'ci': $columnIndex, 'ri': $rowIndex}</code>.
		 *
		 * @type Array
		 */
		this.removablePositionsByBomb = [];

		/**
		 * Array de columnas, siendo cada columna un array de objetos Block.
		 *
		 * Estructura:
		 *   [
		 *     $columnIndex => [
		 *       $rowIndex => Block,
		 *       ...
		 *     ],
		 *     ...
		 *   ]
		 *
		 * @type Array
		 */
		this.blocks = new Array(width); // guardamos un array de COLUMNAS, no de filas

			for(var ci=0; ci<width; ++ci) {

				this.blocks[ci] = new Array(height);

				for(var ri=0; ri<height; ++ri) {
					this.blocks[ci][ri] = null;
				}

			}

		/**
		 * Lista de los últimos bloques eliminados, donde cada ítem es un objeto de la forma <code>{'id': $block.id, 'ci': $columnIndex, 'ri': $rowIndex}</code>.
		 *
		 * @type Array
		 */
		this.lastDeletedBlocks = [];

		/**
		 * Mapa de los últimos bloques cuyo estado ha cambiado, donde cada clave es <code>$block.id</code> y cada valor es un objeto de la forma <code>{'id': $block.id, 'value': $block.value, 'state': $block.state}</code>, donde <code>$block.state</code> es el nuevo estado.
		 *
		 * Se utiliza un mapa para facilitar la sobreescritura cuando un bloque cambia de estado más de una vez en la misma vuelta.
		 *
		 * @type Array
		 */
		this.lastChangedBlocks = {};

		/**
		 * Lista de los últimos bloques recolocados, donde cada ítem es un objeto de la forma <code>{'id': $block.id, 'ci': $columnIndex, 'ori': $oldRowIndex, 'nri': $newRowIndex}</code>.
		 *
		 * @type Array
		 */
		this.lastRelocatedBlocks = [];

	};

	/**
	 * Inserta un nuevo bloque en una columna del tablero.
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 *
	 * @param {Block} block Bloque que se añadirá al tablero.
	 * @param {Number} columnIndex Índice de la columna a la que se añadirá el bloque.
	 * @returns {Number} Índice de la fila más alta de la columna tras la inserción del bloque (que es también el índice de la fila a la que se ha añadido el bloque) o -1 si la columna estaba completa y el bloque no ha podido añadirse.
	 */
	Grid.prototype.pushBlock = function(block, columnIndex) {

		if(this.columnCounts[columnIndex] >= this.height) return -1;

		var highestRowIndex = this.columnCounts[columnIndex]++;
		++this.rowCounts[highestRowIndex];

		this.blocks[columnIndex][highestRowIndex] = block;

		return highestRowIndex;

	};

	/**
	 * Inserta un nuevo bloque en una columna del tablero por la parte de abajo (y mueve hacia arriba los bloques de dicha columna).
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 *
	 * @param {Block} block Bloque que se añadirá al tablero.
	 * @param {Number} columnIndex Índice de la columna a la que se añadirá el bloque.
	 * @returns {Array} Lista de IDs de los bloques de la columna tras la inserción
	 *          (cada índice se corresponde con la fila en la que se encuentra dicho bloque)
	 *          o <code>null</code> si la columna estaba completa y el bloque no ha podido añadirse.
	 */
	Grid.prototype.unshiftBlock = function(block, columnIndex) {

		if(this.columnCounts[columnIndex] >= this.height) return null;

		var highestRowIndex = this.columnCounts[columnIndex]++;
		++this.rowCounts[highestRowIndex];

		var columnBlocksIDs = [];

		for(var i=highestRowIndex; i>0; --i) {

			var aux = this.blocks[columnIndex][i-1];

			columnBlocksIDs.push(aux.id);

			this.blocks[columnIndex][i] = aux;

		}

		this.blocks[columnIndex][0] = block;

		columnBlocksIDs.push(block.id); // añadimos el ID del nuevo bloque (como se ha hecho un for a la inversa, se añade al final)

		return columnBlocksIDs.reverse(); // como se ha hecho un for a la inversa, es necesario dar la vuelta a los IDs

	};

	/**
	 * Indica si un bloque debe ser eliminado atendiendo a su valor numérico y a su estado.
	 *
	 * Esta función <strong>no</strong> comprueba que el bloque exista. Si no existe, se producirá un <code>TypeError</code>.
	 *
	 * @param {Number} columnIndex Índice de la columna a la que pertenece el bloque.
	 * @param {Number} rowIndex Índice de la fila a la que pertenece el bloque.
	 * @returns {Boolean} <code>true</code> si el bloque debe ser eliminado, <code>false</code> en caso contrario.
	 */
	Grid.prototype._isRemovableByNumber = function(columnIndex, rowIndex) {

		var block = this.blocks[columnIndex][rowIndex];

		return block.state === 0 && (this.columnCounts[columnIndex] === block.value || this.rowCounts[rowIndex] === block.value);

	};

	/**
	 * Marca como <em>eliminables</em> los bloques numéricos atendiendo a su valor y todos los bloques de tipo bomba.
	 *
	 * Este método <strong>no</strong> actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 */
	Grid.prototype._findRemovableBlocks = function() {

		for(var ci=0; ci<this.width; ++ci) {

			for(var ri=0; ri<this.height; ++ri) {

				var block = this.blocks[ci][ri];

				if(!block) continue;

				if(block.value === 0) {
					this.removablePositionsByBomb.push({id: block.id, ci: ci, ri: ri});
				} else if(this._isRemovableByNumber(ci, ri)) {
					this.removablePositionsByNumber.push({id: block.id, ci: ci, ri: ri});
				}

			}

		}

	};

	/**
	 * Elimina un bloque del <code>Grid</code>.
	 *
	 * Esta función comprueba que el bloque exista. Si no existe, la función no hace nada.
	 * Esta comprobación es necesaria para no eliminar un mismo bloque dos veces
	 * (por ejemplo, cuando el bloque debe ser eliminado por número y por tener un bloque bomba como adyacente).
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 *
	 * @param {Number} columnIndex Índice de la columna a la que pertenece el bloque.
	 * @param {Number} rowIndex Índice de la fila a la que pertenece el bloque.
	 */
	Grid.prototype._deleteBlock = function(columnIndex, rowIndex) {

		var block = this.blocks[columnIndex][rowIndex];

		if(!block) return;

		this.lastDeletedBlocks.push({
			id: block.id,
			ci: columnIndex,
			ri: rowIndex
		});

		this.blocks[columnIndex][rowIndex] = null;

		--this.columnCounts[columnIndex];
		--this.rowCounts[rowIndex];

	};

	/**
	 * Reduce el estado de un bloque. Si el estado del bloque es 0, el bloque será eliminado si así lo indica el
	 * parámetro <code>remove</code>. En caso contrario, no sucederá nada.
	 *
	 * Esta función comprueba que el bloque (e incluso la columna) exista. Si no existe, la función no hace nada.
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 *
	 * @param {Number} columnIndex Índice de la columna a la que pertenece el bloque.
	 * @param {Number} rowIndex Índice de la fila a la que pertenece el bloque.
	 * @param {Boolean} remove [Opcional] Indica si el bloque debe ser eliminado cuando su estado es 0.
	 */
	Grid.prototype._downState = function(columnIndex, rowIndex, remove) {

		var block = this.blocks[columnIndex] ? this.blocks[columnIndex][rowIndex] : null;

		if(!block) return;

		if(block.state > 0) {
			--block.state;
			this.lastChangedBlocks[block.id] = {
				id: block.id,
				value: block.value,
				state: block.state
			};
		} else if(remove) {
			this._deleteBlock(columnIndex, rowIndex);
		}

	};

	/**
	 * Elimina los bloques marcados como <em>eliminables</em> y efectúa las acciones correspondientes en los bloques adyacentes:
	 *
	 * <ul>
	 *   <li>Si el bloque es de tipo numérico, disminuye el estado de los bloques adyacentes hasta que éste sea 0.</li>
	 *   <li>Si el bloque es de tipo bomba, disminuye el estado de los bloques adyacentes hasta que éste sea 0, y elimina los bloques cuyo estado sea 0.</li>
	 * </ul>
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 */
	Grid.prototype._deleteRemovableBlocks = function() {

		/*
		 * Primero se ejecutan las acciones correspondientes a los bloques bomba
		 * y después las acciones correspondientes a los bloques numéricos.
		 *
		 * Así, por ejemplo, en esta situación:
		 *     3 x *
		 *
		 * El bloque "x" no desaparecería, ya que primero bajaría de estado debido
		 * al bloque "*", y después no le pasaría nada al eliminar el bloque "3"
		 * (salvo que deba desaparecer debido a su valor numérico, pero eso sería
		 * en la siguiente vuelta).
		 *
		 * Por el contrario, si ejecutásemos primero las acciones del bloque "3",
		 * el bloque bajaría de estado, y después sería eliminado debido al bloque "*".
		 */

		while(this.removablePositionsByBomb.length > 0) {

			var removable = this.removablePositionsByBomb.shift();
			this._deleteBlock(removable.ci, removable.ri);

			// Eliminar los bloques de alrededor
				this._downState(removable.ci-1, removable.ri, true);
				this._downState(removable.ci+1, removable.ri, true);
				this._downState(removable.ci, removable.ri-1, true);
				this._downState(removable.ci, removable.ri+1, true);

		}

		while(this.removablePositionsByNumber.length > 0) {

			var removable = this.removablePositionsByNumber.shift();
			this._deleteBlock(removable.ci, removable.ri);

			// Cambiamos el estado de los bloques de alrededor
				this._downState(removable.ci-1, removable.ri);
				this._downState(removable.ci+1, removable.ri);
				this._downState(removable.ci, removable.ri-1);
				this._downState(removable.ci, removable.ri+1);

		}

	};

	/**
	 * Elimina todos los bloques que deban ser eliminados, bien debido a su valor numérico o bien
	 * por ser un bloque de tipo bomba. Este método ejecuta 2 fases:
	 *
	 * <ol>
	 *   <li>Se buscan los bloques que se deben eliminar.</li>
	 *   <li>Elimina estos bloques, ejecutando la acción correspondiente en sus bloques adyacentes.</li>
	 * </ol>
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 */
	Grid.prototype.deleteBlocks = function() {
		this._findRemovableBlocks();
		this._deleteRemovableBlocks();
	};

	/**
	 * Recoloca los bloques, moviendo hacia abajo aquellos que se encuentren encima de un hueco.
	 *
	 * Este método actualiza el valor de las variables <code>rowCounts</code> y <code>columnCounts</code>.
	 */
	Grid.prototype.relocateBlocks = function() {

		for(var ci=0; ci<this.width; ++ci) {

			var column = this.blocks[ci];

			var gapRI = undefined;
			var blockRI = undefined;

			while(true) {

				gapRI = column.indexOf(null, gapRI);

				if(gapRI === -1) break;

				blockRI = BS.indexOfPredicate(column, notNullPredicate, blockRI ? blockRI : gapRI);

				if(blockRI === -1) break;

				var block = column[blockRI];

				column[gapRI] = block;
				column[blockRI] = null;

				++this.rowCounts[gapRI];
				--this.rowCounts[blockRI];

				this.lastRelocatedBlocks.push({
					id: block.id,
					ci: ci,
					ori: blockRI,
					nri: gapRI
				});

			}

		}

	};

	/**
	 * Devuelve la lista con los últimos bloques eliminados y vacía la misma.
	 *
	 * @returns {Array} La lista <code>this.lastDeletedBlocks</code> antes de ser vaciada.
	 */
	Grid.prototype.flushLastDeletedBlocks = function() {
		var tmp = this.lastDeletedBlocks;
		this.lastDeletedBlocks = [];
		return tmp;
	};

	/**
	 * Devuelve los valores del mapa con los últimos bloques cuyo estado ha cambiado y vacía el mismo.
	 *
	 * @returns {Object} La lista de valores del mapa <code>this.lastChangedBlocks</code> antes de ser vaciado.
	 */
	Grid.prototype.flushLastChangedBlocks = function() {
		var tmp = [];
		for(var i in this.lastChangedBlocks) {
			tmp.push(this.lastChangedBlocks[i]);
		}
		this.lastChangedBlocks = {};
		return tmp;
	};

	/**
	 * Devuelve la lista de los últimos bloques recolocados y vacía la misma.
	 *
	 * @returns {Array} La lista <code>this.lastRelocatedBlocks</code> antes de ser vaciada.
	 */
	Grid.prototype.flushLastRelocatedBlocks = function() {
		var tmp = this.lastRelocatedBlocks;
		this.lastRelocatedBlocks = [];
		return tmp;
	};

	/**
	 * Devuelve una cadena de texto que representa el estado actual de este <code>Grid</code>.
	 *
	 * @returns {String} Representando textual del <code>Grid</code>.
	 */
	Grid.prototype.toString = function() {

		var out = '';

		for(var ri=this.height-1; ri>=0; --ri) {

			out += '|';

			for(var ci=0; ci<this.width; ++ci) {

				var block = this.blocks[ci][ri];

				if(block) {
					if(block.value === 0) {
						out += '*';
					} else if(block.state === 1) {
						out += 'x';
					} else if(block.state === 2) {
						out += 'X';
					} else {
						out += block.value;
					}
				} else {
					out += '_';
				}

				out += '|';

			}

			out += '\n';

		}

		return out;

	};

})();
