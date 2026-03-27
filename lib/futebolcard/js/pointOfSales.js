function pointOfSales() {}

pointOfSales.prototype = {

    loadPos: function(element) {
        console.log(element);

        var teamId = $(element).val();
        $.ajax({
            url: '/institutional/get-team-point-of-sales?id=' + teamId,
            method: 'get',
            dataType: 'json',
            error: function(json) {
                var modal = new Modal({
                    title: json.title,
                    body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                    buttonOK: false,
                });
                modal.show();
            },
            success: function(json) {
                $('#point-of-sales-list').html(json.salesList);
                $('#pos-map').html(json.map);
            },
        });

    },

    changeMap: function(element) {
        $('#pos-map').html($(element).parents('.panel').find('.pos-map').html());
    }

}

var pointOfSales = new pointOfSales();