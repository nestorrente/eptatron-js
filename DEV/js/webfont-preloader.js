(function() {

	function ajax(uri, method, success, error) {

		var xmlhttp = new XMLHttpRequest();

		xmlhttp.onreadystatechange = function() {
			if (xmlhttp.readyState === XMLHttpRequest.DONE) {
				if (xmlhttp.status === 200) {
					success(xmlhttp.responseText);
				} else {
					error(xmlhttp.status);
				}
			}
		};

		xmlhttp.open(String(method).toUpperCase(), uri, true);

		xmlhttp.send();

	}

	function loadFonts(fonts, callback) {
		console.log(fonts);
		if(fonts.length === 0) {
			callback();
		} else {
			var next = function(data) {
//				console.log(data);
				loadFonts(fonts, callback);
			};
			ajax(fonts.shift(), 'GET', next, next);
		}
	}

	window.WebfontPreloader = function WebfontPreloader(fonts, callback) {
		loadFonts(fonts.slice(), callback);
	};

})();
