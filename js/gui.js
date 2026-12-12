'use strict';

/* EptatronJS View Control */

/* global oCanvas */

(function() {

	function addScene(gui, scene) {
		gui.scenes[scene.name] = scene;
	}

	window.GUI = function() {

		/* Canvas initialization */

			this.canvas = oCanvas.create({
				canvas: '#stage',
				background: '#333',
				fps: 60
			});

		/* Scenes data initialization */

			this.scenes = {};
			addScene(this, new GUI.GameScene(this.canvas));

	};

	GUI.prototype.loadScene = function(name) {
		this.canvas.scenes.load(name);
	};

	GUI.prototype.unloadScene = function(name) {
		this.canvas.scenes.unload(name);
	};

})();
