// public/loader.js
(function() {

    var VERSION = '1.0.0';

    var script = document.createElement('script');
    script.src = 'https://your-cdn.com/widget.' + VERSION + '.es.js';
    script.async = true;
    script.type = 'module';

    var entry = document.getElementsByTagName('script')[0];
    entry.parentNode.insertBefore(script, entry);
})();
