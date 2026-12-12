'use strict';

/* EptatronJS custom shape for oCanvas library */

/* global oCanvas */

oCanvas.registerDisplayObject('roundedSquare', function(settings, core) {
	return oCanvas.extend({
		core: core,
		shapeType: 'rectangular',
		draw: function () {
			var canvas = this.core.canvas,
				origin = this.getOrigin(),
				x = this.abs_x - origin.x,
				y = this.abs_y - origin.y;

			var corner = 0.1;
			var cornerInv = 1-corner;

			var edge = 0.3;
			var edgeInv = 1-edge;

			canvas.beginPath();

			canvas.moveTo(x+this.width*corner, y+this.height*corner);
			canvas.bezierCurveTo(x, y+this.height*edge, x, y+this.height*edgeInv, x+this.width*corner, y+this.height*cornerInv);
			canvas.bezierCurveTo(x+this.width*edge, y+this.height, x+this.width*edgeInv, y+this.height, x+this.width*cornerInv, y+this.height*cornerInv);
			canvas.bezierCurveTo(x+this.width, y+this.height*edgeInv, x+this.width, y+this.height*edge, x+this.width*cornerInv, y+this.height*corner);
			canvas.bezierCurveTo(x+this.width*edgeInv, y, x+this.width*edge, y, x+this.width*corner, y+this.height*corner);

			if (this.fill) {
				canvas.fillStyle = this.fill;
				canvas.fill();
			}

			if (this.strokeWidth > 0) {
				canvas.strokeStyle = this.strokeColor;
				canvas.lineWidth = this.strokeWidth;
				canvas.stroke();
			}

			canvas.closePath();

			// Do clip
			if(this.clipChildren) {
				canvas.clip();
			}

			return this;
		}
	}, settings);
});
