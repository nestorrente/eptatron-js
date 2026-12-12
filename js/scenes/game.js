'use strict';

/* EptatronJS View Control */

/* global BS, Config, Lang */

(function() {

	var BLOCK_COLORS = ['#DA4446','#F2A448','#FCCB6A','#77BF98','#0C77B2','#3A538A','#A2537B'],
		SPECIAL_BLOCK_COLOR = '#000000',
		BLOCK_SIZE = 124,
		GRID_ROWS = 7,
		GRID_COLUMNS = 7,
		GRID_WIDTH = GRID_COLUMNS*BLOCK_SIZE,
		GRID_HEIGHT = GRID_ROWS*BLOCK_SIZE,
		GRID_MASK_HEIGHT = GRID_HEIGHT + BLOCK_SIZE;

	function getBlockDisplayProperties(value, state) {
		if(value === 0) {
			return {
				textText: 'C',
				textFill: 'white',
				textFamily: 'EptatronJS',
				squareFill: SPECIAL_BLOCK_COLOR
			};
		} else if(state > 1) {
			return {
				textText: 'A',
				textFill: 'white',
				textFamily: 'EptatronJS',
				squareFill: SPECIAL_BLOCK_COLOR
			};
		} else if(state === 1) {
			return {
				textText: 'B',
				textFill: 'white',
				textFamily: 'EptatronJS',
				squareFill: SPECIAL_BLOCK_COLOR
			};
		} else {
			return {
				textText: value,
				textFill: 'black',
				textFamily: Config.textFamily,
				squareFill: BLOCK_COLORS[value-1]
			};
		}
	}

	function getBlockPositionX(columnIndex) {
		return (columnIndex + 0.05)*BLOCK_SIZE;
	}

	function getBlockPositionY(rowIndex) {
		return (GRID_COLUMNS-rowIndex-1 + 0.05)*BLOCK_SIZE;
	}

	window.GUI.GameScene = function(canvas) {

		/* Scene name initialization */

			this.name = 'game';

		/* Canvas initialization */

			this.canvas = canvas;

		/* Header initialization */

			var commonLabelsProperties = {
				y: 125,
				origin: { x: 'center', y: 'bottom' },
				size: 50,
				fill: '#F87144',
				family: Config.textFamily,
				align: 'center'
			};

			var commonValuesProperties = {
				y: 185,
				origin: { x: 'center', y: 'bottom' },
				size: 50,
				fill: '#EDB2B0',
				family: Config.textFamily,
				align: 'center'
			};

			this.movesLabel = this.canvas.display.text(BS.merge(commonLabelsProperties, {
				x: 175,
				text: __('moves')
			}));

				this.movesValue = this.canvas.display.text(BS.merge(commonValuesProperties, {
					x: 175,
					text: 0
				}));

			this.scoreLabel = this.canvas.display.text(BS.merge(commonLabelsProperties, {
				x: 450,
				text: __('score')
			}));

				this.scoreValue = this.canvas.display.text(BS.merge(commonValuesProperties, {
					x: 450,
					text: 0
				}));

			this.recordLabel = this.canvas.display.text(BS.merge(commonLabelsProperties, {
				x: 725,
				text: __('record')
			}));

				this.recordValue = this.canvas.display.text(BS.merge(commonValuesProperties, {
					x: 725,
					text: 0
				}));

		/* Next block initialization */

			this.nextLabel = this.canvas.display.text({
				x: 50,
				y: 385,
				origin: { x: 'left', y: 'bottom' },
				size: 50,
				fill: '#F87144',
				family: Config.textFamily,
				align: 'center',
				text: __('next'),
				opacity: 0
			});

			this.nextBlock = this._createBlock(0, 0);
			this.nextBlock.x = 185;
			this.nextBlock.y = 300;
			this.nextBlock.opacity = 0;

		/* Grid initialization */

			var gridMaskMarginX = (this.canvas.width - GRID_WIDTH) / 2;
			var gridMaskMarginY = (this.canvas.height - GRID_MASK_HEIGHT) - 200; // quedan 250 por debajo y 258 por encima

			this.gridMask = this.canvas.display.rectangle({
				x: gridMaskMarginX,
				y: gridMaskMarginY,
				width: GRID_WIDTH,
				height: GRID_MASK_HEIGHT,
				fill: 'transparent',
				clipChildren: true
			});

			this.grid = this.canvas.display.rectangle({
				x: 0,
				y: BLOCK_SIZE,
				width: GRID_WIDTH,
				height: GRID_HEIGHT,
				fill: '#333A44'
			});

			this.gridMask.addChild(this.grid);

			for(var i=BLOCK_SIZE; i<GRID_WIDTH; i+=BLOCK_SIZE) {
				this.grid.addChild(this.canvas.display.line({
					start: { x: i, y: 0 },
					end: { x: i, y: GRID_HEIGHT },
					stroke: '4px #444B55'
				}));
			}

			for(var i=BLOCK_SIZE; i<GRID_HEIGHT; i+=BLOCK_SIZE) {
				this.grid.addChild(this.canvas.display.line({
					start: { x: 0, y: i },
					end: { x: GRID_WIDTH, y: i },
					stroke: '4px #444B55'
				}));
			}

		/* id=>Block map initialization */

			this.blocks = {};

		/* oCanvas Scene initialization */

			var _this = this;

			this.scene = this.canvas.scenes.create(this.name, function() {

				this.add(_this.movesLabel);
				this.add(_this.movesValue);

				this.add(_this.scoreLabel);
				this.add(_this.scoreValue);

				this.add(_this.recordLabel);
				this.add(_this.recordValue);

				this.add(_this.nextLabel);
				this.add(_this.nextBlock);

				this.add(_this.gridMask);

			});

	};

	/**
	 * Crea la representación gráfica de un bloque.
	 *
	 * @param {Number} value Valor del bloque.
	 * @param {Number} state Estado del bloque.
	 * @param {Number} columnIndex [Opcional] Índice de la fila del escenario en la cual se encuentra el bloque. Si no se le pasa ningún valor, el bloque se posiciona en el origen.
	 * @param {Number} rowIndex [Opcional] Índice de la columna del escenario en la cual se encuentra el bloque. Si no se le pasa ningún valor, el bloque se posiciona en el origen.
	 * @return {oCanvas.Display.RoundedSquare} Representación gráfica del bloque.
	 */
	GUI.GameScene.prototype._createBlock = function(value, state, columnIndex, rowIndex) {

		var displayProperties = getBlockDisplayProperties(value, state);

		var text = this.canvas.display.text({
			x: 0.45*BLOCK_SIZE,
			y: 0.45*BLOCK_SIZE,
			origin: { x: 'center', y: 'center' },
			size: 0.45*BLOCK_SIZE,
			text: displayProperties.textText,
			fill: displayProperties.textFill,
			family: displayProperties.textFamily,
			align: 'center',
			height: BLOCK_SIZE,
			width: BLOCK_SIZE,
			lineHeight: BLOCK_SIZE
		});

		var square = this.canvas.display.roundedSquare({
			x: BS.isUndefined(columnIndex) ? 0 : getBlockPositionX(columnIndex),
			y: BS.isUndefined(rowIndex) ? 0 : getBlockPositionY(rowIndex),
			width: 0.90*BLOCK_SIZE,
			height: 0.90*BLOCK_SIZE,
			fill: displayProperties.squareFill
		});

		square.addChild(text);

		return square;

	};

	/**
	 * Inserta un nuevo bloque en una columna del tablero.
	 *
	 * @param {Number} id Identificador del bloque.
	 * @param {Number} value Valor del bloque.
	 * @param {Number} state Estado del bloque.
	 * @param {Number} columnIndex Índice de la fila del escenario en la cual se encuentra el bloque.
	 * @param {Number} rowIndex Índice de la columna del escenario en la cual se encuentra el bloque.
	 */
	GUI.GameScene.prototype.addBlock = function(id, value, state, columnIndex, rowIndex) {

		var square = this._createBlock(value, state, columnIndex, rowIndex);

		this.grid.addChild(square);

		this.blocks[id] = square;

	};

	/**
	 * Inserta un nuevo bloque en una columna del tablero.
	 *
	 * @param {Number} id Identificador del bloque.
	 * @param {Number} value Valor del bloque.
	 * @param {Number} state Estado del bloque.
	 * @param {Number} columnIndex Índice de la fila del escenario en la cual se encuentra el bloque.
	 * @param {Number} rowIndex Índice de la columna del escenario en la cual se encuentra el bloque.
	 * @param {Function} callback Función que se debe ejecutar una vez terminada la adición del bloque.
	 */
	GUI.GameScene.prototype.pushBlock = function(id, value, state, columnIndex, rowIndex, callback) {

		var square = this._createBlock(value, state, columnIndex, GRID_ROWS);

		this.grid.addChild(square);

		this.blocks[id] = square;

		this._relocateBlock(id, columnIndex, rowIndex, false, function() {
			BS.exec(callback);
		});

	};

	/**
	 * Inserta un nuevo bloque en una columna del tablero por la parte de abajo (y mueve hacia arriba los bloques de dicha columna).
	 *
	 * @param {Number} id Identificador del bloque.
	 * @param {Number} value Valor del bloque.
	 * @param {Number} state Estado del bloque.
	 * @param {Number} columnIndex Índice de la fila del escenario en la cual se encuentra el bloque.
	 * @param {Number} columnBlocksIDs IDs de los bloques de la columna tras haber realizado la inserción (se utilizará para saber qué bloques se deben mover hacia arriba).
	 * @param {Function} callback Función que se debe ejecutar una vez terminada la adición del bloque.
	 */
	GUI.GameScene.prototype.unshiftBlock = function(id, value, state, columnIndex, columnBlocksIDs, callback) {

		var square = this._createBlock(value, state, columnIndex, -1);

		this.grid.addChild(square);

		this.blocks[id] = square;

		var remaining = columnBlocksIDs.length;

		if(remaining === 0) { // nunca debería ser 0, porque incluye el nuevo bloque
			BS.exec(callback);
			return;
		}

		for(var i=0; i<columnBlocksIDs.length; ++i) {
			this._relocateBlock(columnBlocksIDs[i], columnIndex, i, true, function() {
				if(--remaining === 0) {
					BS.exec(callback);
				}
			});
		}

	};

	GUI.GameScene.prototype._updateBlock = function(id, value, state) {

		var block = this.blocks[id];

		if(block) {

			var displayProperties = getBlockDisplayProperties(value, state);

			block.children[0].text = displayProperties.textText;
			block.children[0].fill = displayProperties.textFill;
			block.children[0].family = displayProperties.textFamily;
			block.fill = displayProperties.squareFill;
			block.redraw();

		}

	};

	GUI.GameScene.prototype.updateBlocks = function(lastChangedBlocks) {
		if(lastChangedBlocks.length > 0) {
			for(var i=0; i<lastChangedBlocks.length; ++i) {
				this._updateBlock(lastChangedBlocks[i].id, lastChangedBlocks[i].value, lastChangedBlocks[i].state);
			}
		}
	};

	/**
	 * Actualiza la apariencia de <code>this.nextBlock</code>.
	 *
	 * @param {type} value Nuevo valor del bloque.
	 * @param {type} state Nuevo estado del bloque.
	 */
	GUI.GameScene.prototype.updateNextBlock = function(value, state) {

		var displayProperties = getBlockDisplayProperties(value, state);

		this.nextBlock.children[0].text = displayProperties.textText;
		this.nextBlock.children[0].fill = displayProperties.textFill;
		this.nextBlock.children[0].family = displayProperties.textFamily;
		this.nextBlock.fill = displayProperties.squareFill;
		this.nextBlock.redraw();

	};

	GUI.GameScene.prototype._deleteBlock = function(id, callback) {

		var block = this.blocks[id];

		if(!block) {
			BS.exec(callback);
			return;
		}

		delete this.blocks[id];

		var color = block.fill;

		block.fill = 'transparent';
		block.removeChild(block.children[0]);

		var ellipse = this.canvas.display.ellipse({
			x: 0.45*BLOCK_SIZE,
			y: 0.45*BLOCK_SIZE,
			radius: 15,
			strokeWidth: 20,
			strokeColor: color
		});

		block.addChild(ellipse);

		var _this = this;

		ellipse.animate({
			radius: 50,
			strokeWidth: 12
		}, {
			duration: 100,
			easing: 'ease-out'
		}).animate({
			strokeWidth: 0
		}, {
			duration: 200,
			easing: 'ease-out',
			callback: function() {
				_this.grid.removeChild(block);
				BS.exec(callback);
			}
		});

	};

	GUI.GameScene.prototype.deleteBlocks = function(lastDeletedBlocks, callback) {

		var remaining = lastDeletedBlocks.length;

		if(remaining === 0) {
			BS.exec(callback);
			return;
		}

		for(var i=0; i<lastDeletedBlocks.length; ++i) {
			this._deleteBlock(lastDeletedBlocks[i].id, function() {
				if(--remaining === 0) {
					BS.exec(callback);
				}
			});
		}

	};

	GUI.GameScene.prototype._relocateBlock = function(id, columnIndex, newRowIndex, reverse, callback) {

		var block = this.blocks[id];

		if(!block) {
			BS.exec(callback);
			return;
		}

		block.animate({
			x: getBlockPositionX(columnIndex),
			y: getBlockPositionY(newRowIndex)
		}, {
			duration: 300,
			easing: reverse ? 'ease-out-back' : 'ease-out-bounce',
			callback: callback
		});

	};

	GUI.GameScene.prototype.relocateBlocks = function(lastRelocatedBlocks, callback) {

		var remaining = lastRelocatedBlocks.length;

		if(remaining === 0) {
			BS.exec(callback);
			return;
		}

		for(var i=0; i<lastRelocatedBlocks.length; ++i) {
			this._relocateBlock(lastRelocatedBlocks[i].id, lastRelocatedBlocks[i].ci, lastRelocatedBlocks[i].nri, false, function() {
				if(--remaining === 0) {
					BS.exec(callback);
				}
			});
		}

	};

	GUI.GameScene.prototype.activateGrid = function(callback) {

		// El controlador le dirá a la vista cuándo debe activarse o desactivarse
		// la rejilla, pero será la propia vista quien gestione la colocación de la
		// zona sombreada (y nextBlock). Cuando se haga click, sí se lanzará una
		// notificación hacia el controlador, enviándole el índice de columna, para
		// que éste tome las medidas pertinentes (en este caso, hacer un push de un
		// nuevo bloque).

		// ¿Por qué la vista gestiona la zona sombreada? Por lo mismo que un JList de
		// Java o un <select> de HTML saben cómo funcionan ellos mismos y sólo envían
		// hacia fuera los eventos que implican cambios más allá de la visualización.

		if(typeof callback !== 'function') {
			throw new TypeError('Argument callback must be a Function');
		}

		this.nextLabel.opacity = 1;
		this.nextLabel.redraw();

		this.nextBlock.opacity = 1;
		this.nextBlock.redraw();

		this.grid.unbind('click tap').bind('click tap', function(event) {

			var relativeX = event.x - this.abs_x;
			var columnIndex = parseInt(relativeX * GRID_COLUMNS / GRID_WIDTH);

			callback(columnIndex);

		});

	};

	GUI.GameScene.prototype.deactivateGrid = function() {

		this.nextLabel.opacity = 0;
		this.nextLabel.redraw();

		this.nextBlock.opacity = 0;
		this.nextBlock.redraw();

		this.grid.unbind('click tap');

	};

	GUI.GameScene.prototype.updateMoves = function(value) {
		this.movesValue.text = value;
		this.movesValue.redraw();
	};

	GUI.GameScene.prototype.updateScore = function(value) {
		this.scoreValue.text = value;
		this.scoreValue.redraw();
	};

	GUI.GameScene.prototype.updateRecord = function(value) {
		this.recordValue.text = value;
		this.recordValue.redraw();
	};

})();
