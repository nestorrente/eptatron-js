'use strict';

/**
 * BasicsJS v1.3.1
 */

/* global NaN */

(function() {

	window.BasicsJS = window.BS = {};

	Object.defineProperty(BasicsJS, 'undefined', {
		value: void 0
	});

	function getType(obj) {
		return Object.prototype.toString.call(obj);
	}

	/* Number */

		Object.defineProperty(BasicsJS, 'isBetween', {
			value: function(number, min, max) {
				return number >= min && number <= max;
			}
		});

		Object.defineProperty(BasicsJS, 'enclose', {
			value: function(number, min, max) {
				return Math.max(Math.min(number, max), min);
			}
		});

		Object.defineProperty(BasicsJS, 'pad', {
			value: function(number, length, radix) {

				var str = number.toString(radix ? radix : 10);

				while(str.length < length) {
					str = '0' + str;
				}

				return str;

			}
		});

	/* String */

		Object.defineProperty(BasicsJS, 'startsWith', {
			value: function(string, prefix) {
				return string.indexOf(prefix) === 0;
			}
		});

		Object.defineProperty(BasicsJS, 'endsWith', {
			value: function(string, suffix) {
				return string.lastIndexOf(suffix) === string.length-suffix.length;
			}
		});

	/* Array */

		// Implementation for old browsers
		if (!Array.isArray) {
			Object.defineProperty(Array, 'isArray', {
				value: function(arr) {
					return getType(arr) === '[object Array]';
				}
			});
		}

		Object.defineProperty(BasicsJS, 'remove', {
			value: function(array, index) {
				return array.splice(index, 1)[0];
			}
		});

		Object.defineProperty(BasicsJS, 'indexOfPredicate', {
			value: function(array, predicate, start) {
				if(typeof predicate === 'function') {
					start = (
						typeof start === 'number'
						? (
							start < 0
							? Math.mod(start, array.length)
							: start
						)
						: 0
					);

					for(var i=start; i<array.length; ++i) {
						if(predicate(array[i])) return i;
					}
				}

				return -1;
			}
		});

		Object.defineProperty(BasicsJS, 'lastIndexOfPredicate', {
			value: function(array, predicate, start) {
				if(typeof predicate === 'function') {
					start = (
						typeof start === 'number'
						? (
							start < 0
							? Math.mod(start, array.length)
							: start
						)
						: (array.length-1)
					);

					for(var i=start; i>=0; --i) {
						if(predicate(array[i])) return i;
					}
				}

				return -1;
			}
		});

		Object.defineProperty(BasicsJS, 'arrayEquals', {
			value: function(array1, array2, strict) {

				if(!Array.isArray(array1) || !Array.isArray(array2) || array1.length !== array2.length) return false;

				// Realizar la comparación de strict fuera del bucle aumenta el rendimiento

				if(strict) {

					for(var i=0; i<array1.length; i++) {
						if(array1[i] !== array2[i]) {
							return false;
						}
					}

				} else {

					for(var i=0; i<array1.length; i++) {
						if(array1[i] != array2[i]) {
							return false;
						}
					}

				}

				return true;

			}
		});

		Object.defineProperty(BasicsJS, 'sum', {
			value: function(array) {

				if(!Array.isArray(array)) return NaN;

				var total = 0;

				for(var i=0; i<array.length; i++) {
					total += array[i];
				}

				return total;

			}
		});

		Object.defineProperty(BasicsJS, 'mean', {
			value: function(arr) {
				return BasicsJS.sum(arr)/arr.length;
			}
		});

	/* Math */

		Object.defineProperty(BasicsJS, 'mod', {
			value: function(number, mod) {
				return (number%mod+mod)%mod;
			}
		});

		Object.defineProperty(BasicsJS, 'rand', {
			value: function(first, second) {
				switch(arguments.length) {
					case 1:
						return Math.floor(Math.random()*first); // 0 => rand(n) < n
					default:
						return Math.floor(Math.random()*(second-first+1))+first; // n => rand(n, m) <= m
				}
			}
		});

	/* Object */

		// copies properties from (obj1, obj2, ...) into a new object (and returns it)
		Object.defineProperty(BasicsJS, 'merge', {
			value: function(/* obj1, obj2, ... */) {

				var result = {};

				for(var i=0; i<arguments.length; i++) {
					for(var prop in arguments[i]) {
						result[prop] = arguments[i][prop];
					}
				}

				return result;

			}
		});

		// copies properties from (obj2, ...) into obj1 (and returns obj1 for chaining)
		Object.defineProperty(BasicsJS, 'add', {
			value: function(obj1/*, obj2, ... */) {

			// if obj1 is not an object (is null or undefined), we can't write any properties into it
			if(BasicsJS.isObject(obj1)) {

				for(var i=1; i<arguments.length; i++) {
					for(var prop in arguments[i]) {
						obj1[prop] = arguments[i][prop];
					}
				}

			}

			return obj1;

			}
		});

	/* Types check */

		Object.defineProperty(BasicsJS, 'isNumber', {
			value: function(obj, allowNaN) {
				if(!allowNaN && isNaN(obj)) return false;
				return typeof obj.valueOf() === 'number';
			}
		});

		Object.defineProperty(BasicsJS, 'isInt', {
			value: function(obj) {
				return BasicsJS.isNumber(obj) && parseInt(obj.valueOf()) === obj.valueOf();
			}
		});

		Object.defineProperty(BasicsJS, 'isNaN', {
			value: function(obj) {
				return isNaN(obj);
			}
		});

		Object.defineProperty(BasicsJS, 'isString', {
			value: function(obj) {
				return typeof obj.valueOf() === 'string';
			}
		});

		Object.defineProperty(BasicsJS, 'isBoolean', {
			value: function(obj) {
				return typeof obj.valueOf() === 'boolean';
			}
		});

		Object.defineProperty(BasicsJS, 'isArray', {
			value: function(obj) {
				return Array.isArray(obj);
			}
		});

		Object.defineProperty(BasicsJS, 'isNull', {
			value: function(obj) {
				return obj === null;
			}
		});

		Object.defineProperty(BasicsJS, 'isUndefined', {
			value: function(obj) {
				return obj === BasicsJS.undefined;
			}
		});

		Object.defineProperty(BasicsJS, 'isFunction', {
			value: function(obj) {
				return typeof obj === 'function';
			}
		});

		// Object with value, not null or undefined. In no-strict mode, accepts primitive types as objects.
		Object.defineProperty(BasicsJS, 'isObject', {
			value: function(obj, strict) {
				if(BasicsJS.isNull(obj)) return false;
				return strict ? typeof obj === 'object' : !BasicsJS.isUndefined(obj);
			}
		});

		// Unexpected result when inheritance is used
		Object.defineProperty(BasicsJS, 'isOfType', {
			value: function(obj, constructor) {
				if(typeof constructor !== 'function') return false;

				return getType(obj) === getType(constructor.prototype);
			}
		});

		// Unexpected result when inheritance is used
		Object.defineProperty(BasicsJS, 'isSameType', {
			value: function(obj1, obj2) {
				return getType(obj1) === getType(obj2); // 2 objects
			}
		});

	/* Other functions */

		// Executes "callback" if and only if it's a function
		Object.defineProperty(BasicsJS, 'exec', {
			value: function(callback, thisArg, params) {
				if(typeof callback === 'function') {
					return callback.apply(thisArg, params);
				}
			}
		});

})();
