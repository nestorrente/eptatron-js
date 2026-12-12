'use strict';

/* global Config */

window.Lang = {};

Object.defineProperties(Lang, {
	langs: {
		value: {}
	},
	get: {
		value: function(key, lang) {
			if(!lang) lang = Config.defaultLang;

			if(!this.langs.hasOwnProperty(lang)) {
				console.warn('Unknown language: ' + lang);
				return key;
			}

			return this.langs[lang][key];
		}
	}
});

window.__ = function() {
	return Lang.get.apply(Lang, arguments);
};
