'use strict';

/* EptatronJS Controller */

/*
 * TODO:
 * - Permitir añadir bloques por debajo (model, gui).
 * - Sistema de puntuación (model?, gui).
 * - Nuevos bloques colocados según usuario (gui).
 * - Varios turnos.
 * - Comprobaciones de GAME OVER.
 */

(function() {

	window.addEventListener('load', function() {

		var grid = new Grid(7, 7);
		var gui = new GUI();
		gui.loadScene('game');

		var movesLeft = 10;
		gui.scenes.game.updateMoves(movesLeft);

		var nextBlock = uninitializedBlock();

		function uninitializedBlock() {
			return {
				value: undefined,
				state: undefined
			};
		}

		function pushBlock(value, state, columnIndex, callback) {

			var block = new Block(value, state);

			var rowIndex = grid.pushBlock(block, columnIndex);

			if(rowIndex !== -1) gui.scenes.game.pushBlock(block.id, block.value, block.state, columnIndex, rowIndex, callback);

		}

		function addBlock(value, state, columnIndex) {

			var block = new Block(value, state);

			var rowIndex = grid.pushBlock(block, columnIndex);

			if(rowIndex !== -1) gui.scenes.game.addBlock(block.id, block.value, block.state, columnIndex, rowIndex);

		}

		function unshiftBlock(value, state, columnIndex, callback) {

			var block = new Block(value, state);

			var ids = grid.unshiftBlock(block, columnIndex);

			if(ids !== null) gui.scenes.game.unshiftBlock(block.id, block.value, block.state, columnIndex, ids, callback);

		}

		function gridClick(columnIndex) {

			pushBlock(nextBlock.value, nextBlock.state, columnIndex, function() {
				setTimeout(playLap, 100);
			});

			gui.scenes.game.deactivateGrid();

		}

		function setUpNextBlock() {

			var previousBlock = nextBlock;
			nextBlock = uninitializedBlock();

			/*
			 * No se puede repetir el bloque anterior en ningún caso:
			 * - Si el bloque era un bloque bomba (valor = 0), no puede salir otro bloque bomba.
			 * - Si el bloque era un bloque bloqueado (estado > 0), no puede salir otro bloqueado ahora, aunque sea de diferente valor.
			 */

			var rand = Math.random();

			if(previousBlock.value !== 0 && rand < 0.04) {

				/*
				 * Bloque bomba.
				 *
				 * Requisito: sólo puede salir si el anterior no era una bomba.
				 *
				 * NOTA: es necesario comprobar "value !== 0" y no "value > 0",
				 * puesto que TAMBIÉN queremos que entre con el valor "undefined".
				 */

				nextBlock.value = 0;

				nextBlock.state = 0;

			} else { // bloque numérico

				nextBlock.value = BS.rand(1, 7);

				if(previousBlock.state !== 2 && rand < 0.12) {

					/*
					 * Bloque bloqueado.
					 *
					 * Requisito: sólo puede salir si el anterior no estaba bloqueado.
					 *
					 * NOTA: es necesario comprobar "state !== 2" y no "state === 0",
					 * puesto que TAMBIÉN queremos que entre con el valor "undefined".
					 */

					nextBlock.state = 2;

				} else {

					/*
					 * Bloque desbloqueado.
					 *
					 * Requisito: no puede tener el mismo valor que el bloque anterior si éste estaba desbloqueado.
					 *
					 * NOTA: es necesario comprobar "state === 0" y no "state !== 2",
					 * puesto que NO queremos que entre con el valor "undefined".
					 */

					nextBlock.state = 0;

					// Si el anterior estaba desbloqueado, cambiar el valor de éste [mientras / en caso de que] sea igual al anterior
					if(previousBlock.state === 0) {
						while(nextBlock.value === previousBlock.value) {
							console.log('era igual');
							nextBlock.value = BS.rand(1, 7);
						}
					}

				}

			}



		}

		function setUpNextLap() {

				setUpNextBlock();

//				if(!skipCountdown) {
//					if(movesLeft === 1) {
//						movesLeft = 10;
//						setTimeout(function() {
//							playLap(true);
//						}, 200);
//					} else {
//						--movesLeft;
//						gui.scenes.game.updateNextBlock(nextBlock.value, nextBlock.state);
//						gui.scenes.game.activateGrid(gridClick);
//					}
//
//					gui.scenes.game.updateMoves(movesLeft);
//				}

			gui.scenes.game.updateNextBlock(nextBlock.value, nextBlock.state);
			gui.scenes.game.activateGrid(gridClick);

		}

		function playLap(skipCountdown) {

			grid.deleteBlocks();

			var deleted = grid.flushLastDeletedBlocks();

			if(deleted.length > 0) {

				gui.scenes.game.updateBlocks(grid.flushLastChangedBlocks());

				gui.scenes.game.deleteBlocks(deleted, function() {

					grid.relocateBlocks();

					var relocated = grid.flushLastRelocatedBlocks();

					if(relocated.length > 0) {
						gui.scenes.game.relocateBlocks(relocated, playLap);
					} else {
						setTimeout(playLap, 200);
					}

				});

			} else {
				setUpNextLap();
			}

		}

		/* START DEBUG */

			addBlock(4, 0, 0);
			addBlock(1, 0, 0);
			addBlock(2, 0, 0);
			addBlock(4, 0, 0);
			pushBlock(5, 0, 0, function() {
				unshiftBlock(BS.rand(1, 7), 2, 0, setUpNextLap);
			});
//			setUpNextLap();

			window.grid = grid;
			window.gui = gui;
			window.playLap = playLap;

//			addBlock(3, 2, 0);
//			addBlock(2, 1, 0);
//			addBlock(0, 0, 0);
//			addBlock(2, 0, 1);
//			addBlock(4, 0, 1);
//			addBlock(1, 2, 1);
//			addBlock(3, 0, 2);
//			addBlock(2, 0, 2);
//			addBlock(1, 1, 2);
//			addBlock(3, 0, 3);
//			addBlock(2, 0, 5);
//			addBlock(7, 0, 5);
//			addBlock(6, 0, 5);
//			addBlock(5, 0, 5);
//			addBlock(4, 0, 5);
//			addBlock(3, 0, 5);
//			pushBlock(1, 2, 5, playLap);

		/* END DEBUG */

	});

})();
