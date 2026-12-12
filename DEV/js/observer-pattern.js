'use strict';

/* Create observable properties inside objects */

(function() {

	window.Observer = {};

	Observer.makeObservable = function(obj, props, callback) {

		var descriptors = {};

		if(!BS.isArray(props)) props = [props];

		for(var i=0; i<props.length; ++i) {

			var name = String(props[i]);

			descriptors[name] = (function(val) {
				return {
					enumerable: true,
					get: function() { return val; },
					set: function(value) { var old = val; val = value; callback(old, value); }
				};
			})(obj[name]);

		}

		Object.defineProperties(obj, descriptors);

	};

	/* debug */
//		window.pepe = { a: 5 };
//
//		Observer.makeObservable(window.pepe, ['a', 'b'], function(o, n) {
//			console.log('old: ' + o, 'new: ' + n);
//		});

})();
