function ajaxLoader() {}

ajaxLoader.prototype = {

    ajaxStart: function() {
        if (!elementExists('#ajaxLoader')) {
            $('body').prepend('<div id="ajaxLoader" class="container-fluid full"><div class="loading"><div class="bounce1"></div><div class="bounce2"></div><div class="bounce3"></div></div></div>');
        }
    },
    ajaxStop: function() {
        $('#ajaxLoader').remove();
    }
}

var ajaxLoader = new ajaxLoader();