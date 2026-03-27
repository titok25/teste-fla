function shoppingCart() {}

shoppingCart.prototype = {

    removeTicket: function(proCodigo, carCodigo, message) {

        const element = document.getElementById(proCodigo);
        const itemData = element.getAttribute('data-ticket-item');

        var thisObject = this;
        var modal = new Modal({
            title: translate["shopping-cart-js-delete-confirmation"],
            body: '<div class="alert alert-danger" role="alert">' + message + '</div>',
            confirm: function() {
                ajaxLoader.ajaxStart();
                $.ajax({
                    url: '/shopping-cart/remove-ticket-shopping-cart',
                    method: 'post',
                    data: {
                        pro_codigo: proCodigo,
                        car_codigo: carCodigo
                    },
                    dataType: 'json',
                    error: function(json) {
                        ajaxLoader.ajaxStop();
                        var modal = new Modal({
                            title: json.title,
                            body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                            buttonOK: false,
                            cancelText: 'OK'
                        });
                        modal.show();
                    },
                    success: function(json) {
                        ajaxLoader.ajaxStop();
                        modal.hide();
                        if (!json.status) {
                            var modalError = new Modal({
                                title: json.title,
                                body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                                buttonOK: false,
                            });
                            modalError.show();
                        } else {

                            gtmActions.removeFromCart([JSON.parse(itemData)]);

                            $('#' + proCodigo).remove();
                            if ($('#resume-' + proCodigo).length > 0) {
                                $('#resume-' + proCodigo).remove();
                            }
                            $('#shoppingCartItems').text(json.total_cart);
                            $('#shoppingCartItemsMobile').text(json.total_cart);
                            thisObject.changeTotalBoxValues(json);

                            setTimeout(function() {
                                window.location.reload();
                            }, 500);
                        }

                    },
                });

            },
        });
        modal.show();
    },

    removeAllTickets: function(message) {
        var thisObject = this;
        var modal = new Modal({
            title: translate["shopping-cart-js-delete-confirmation"],
            body: '<div class="alert alert-danger" role="alert">' + message + '</div>',
            confirm: function() {
                ajaxLoader.ajaxStart();
                $.ajax({
                    url: '/shopping-cart/discard-shopping-cart',
                    method: 'post',
                    dataType: 'json',
                    error: function(json) {
                        ajaxLoader.ajaxStop();
                        var modal = new Modal({
                            title: json.title,
                            body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                            buttonOK: false,
                            cancelText: 'OK'
                        });
                        modal.show();
                    },
                    success: function(json) {
                        ajaxLoader.ajaxStop();
                        modal.hide();
                        if (!json.status) {
                            var modalError = new Modal({
                                title: json.title,
                                body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                                buttonOK: false,
                            });
                            modalError.show();
                        } else {
                            window.location.reload();
                        }

                    },
                });

            },
        });
        modal.show();
    },

    insertDiscount: function(proCodigo, carCodigo, dscCodigo, eveCodigo, rg, dob, nome, cupHash, cupCodigo, email) {
        var thisObject = this;

        ajaxLoader.ajaxStart();
        $.ajax({
            url: '/shopping-cart/insert-discount',
            data: {
                pro_codigo: proCodigo,
                car_codigo: carCodigo,
                dsc_codigo: dscCodigo,
                eve_codigo: eveCodigo,
                rg: rg,
                dob: dob,
                nome: nome,
                cup_hash: cupHash,
                cup_codigo: cupCodigo,
                email: email
            },
            method: 'post',
            dataType: 'json',
            success: function(json) {

                ajaxLoader.ajaxStop();
                var directOkUrl = null;
                if (json && typeof json.buttons === 'string') {
                    try {
                        json.buttons = JSON.parse(json.buttons);
                    } catch (e) {}
                }
                if (json && json.buttons) {
                    directOkUrl = json.buttons.okUrl || json.buttons.ok_url || null;
                    if (!directOkUrl && json.buttons.ok) {
                        directOkUrl = json.buttons.ok.url || json.buttons.ok.okUrl || json.buttons.ok.ok_url || null;
                    }
                }
                if (!directOkUrl && json) {
                    directOkUrl = json.okUrl || json.ok_url || json.url || null;
                }

                var discountKey = String(dscCodigo || '').charAt(0);
                var modalSelector = null;
                if (discountKey === 'L') {
                    modalSelector = '#modal';
                } else if (discountKey === 'M') {
                    modalSelector = '#modal-multiclubes';
                } else if (discountKey === 'C') {
                    modalSelector = '#modalCupom';
                }

                var modalConfigured = modalSelector && $(modalSelector).attr('data-facial-modal');
                if (modalConfigured && directOkUrl && typeof facialUi !== 'undefined' && facialUi.showFlow) {
                    var facialOptions = {
                        name: nome,
                        documentValue: rg,
                        dob: dob,
                        email: email,
                        modalSelector: modalSelector,
                        forceEnabled: true
                    };
                    var directPayload = {
                        title: json.title || 'Biometria Facial',
                        message: json.message || json.terms || json.body,
                        terms: json.terms,
                        body: json.body,
                        shortMessage: json.shortMessage,
                        buttons: {
                            okUrl: directOkUrl
                        }
                    };
                    facialUi.showFlow(directPayload, facialOptions);
                    return;
                }
                if (json.status) {
                    if (cupCodigo != undefined) {
                        location.reload();
                        return;
                    }
                    thisObject.changeTotalBoxValues(json);
                    thisObject.changeTicketvalues(json, proCodigo);
                    if (nome != null) {
                        $('#' + proCodigo + ' #halfTicketName').text(nome);
                        $('#' + proCodigo + ' #halfTicketName').css('display', 'block');
                    } else {
                        $('#' + proCodigo + ' #halfTicketName').text('');
                        $('#' + proCodigo + ' #halfTicketName').css('display', 'none');
                    }

                    if (json.coupon) {
                        location.reload();
                    }

                    if (json.message != undefined || json.terms || json.body) {
                        window.lastInsertDiscountJson = json;
                        var facialOptions = {
                            name: nome,
                            documentValue: rg,
                            dob: dob,
                            email: email
                        };
                        if (modalSelector) {
                            facialOptions.modalSelector = modalSelector;
                            if (modalSelector && $(modalSelector).attr('data-facial-modal')) {
                                facialOptions.forceEnabled = true;
                            }
                        }

                        var modalConfigured = facialOptions.modalSelector && $(facialOptions.modalSelector).attr('data-facial-modal');
                        var directOkUrl = json && json.buttons ? (json.buttons.okUrl || json.buttons.ok_url || null) : null;
                        if (modalConfigured && directOkUrl && typeof facialUi !== 'undefined' && facialUi.showFlow) {
                            var directPayload = {
                                title: json.title || 'Biometria Facial',
                                message: json.message || json.terms || json.body,
                                terms: json.terms,
                                body: json.body,
                                shortMessage: json.shortMessage,
                                buttons: {
                                    okUrl: directOkUrl
                                }
                            };
                            if (facialUi.showFlow(directPayload, facialOptions)) {
                                return;
                            }
                        }

                        var facialPayload = json;
                        var okUrl = null;
                        if (facialPayload && typeof facialPayload.buttons === 'string') {
                            try {
                                facialPayload.buttons = JSON.parse(facialPayload.buttons);
                            } catch (e) {
                                var okUrlMatch = facialPayload.buttons.match(/"okUrl"\s*:\s*"([^"]+)"/);
                                if (!okUrlMatch) {
                                    okUrlMatch = facialPayload.buttons.match(/"ok_url"\s*:\s*"([^"]+)"/);
                                }
                                if (okUrlMatch && okUrlMatch[1]) {
                                    okUrl = okUrlMatch[1];
                                }
                                facialPayload.buttons = null;
                            }
                        }
                        if (facialPayload && facialPayload.buttons) {
                            okUrl = okUrl || facialPayload.buttons.okUrl || facialPayload.buttons.ok_url || null;
                            if (!okUrl && facialPayload.buttons.ok) {
                                okUrl = facialPayload.buttons.ok.url || facialPayload.buttons.ok.okUrl || facialPayload.buttons.ok.ok_url || null;
                            }
                        }
                        if (!okUrl && facialPayload) {
                            okUrl = facialPayload.okUrl || facialPayload.ok_url || facialPayload.url || null;
                        }
                        var hasContent = facialPayload && (facialPayload.message || facialPayload.terms || facialPayload.body);
                        var modalConfigured = facialOptions.modalSelector && $(facialOptions.modalSelector).attr('data-facial-modal');

                        if (modalConfigured && hasContent && okUrl && typeof facialUi !== 'undefined' && facialUi.showFlow) {
                            var normalizedPayload = {
                                title: facialPayload.title || 'Biometria Facial',
                                message: facialPayload.message || facialPayload.terms || facialPayload.body,
                                terms: facialPayload.terms,
                                body: facialPayload.body,
                                shortMessage: facialPayload.shortMessage,
                                buttons: {
                                    okUrl: okUrl
                                }
                            };
                            if (facialUi.showFlow(normalizedPayload, facialOptions)) {
                                return;
                            }
                        }

                        if (shoppingCart.showFacialFlow(json, facialOptions)) {
                            return;
                        }

                        var modalParams = {
                            title: json.title,
                            body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                            buttonOK: false,
                            cancelText: 'OK',
                            dismissButton: false
                        };

                        if (json.buttons != undefined) {
                            if (json.buttons.ok != undefined) {
                                modalParams.buttonOK = true;
                                modalParams.okText = json.buttons.ok;
                                modalParams.confirm = 'self.close';
                                if (typeof json.buttons.okUrl === 'string') {
                                    modalParams.confirm = function() {
                                        window.location.href = json.buttons.okUrl
                                    };
                                }
                            }
                            if (json.buttons.cancel != undefined) {
                                modalParams.cancelText = json.buttons.cancel;
                                modalParams.cancel = function() {
                                    $(".premmia-inteira option").each(function() {
                                        if ($(this).val() === '0') {
                                            $('#ticketDiscount' + proCodigo).val('0');
                                            $('#ticketDiscount' + proCodigo).change();
                                        } else if ($(this).val() === 'T-2') {
                                            $('#ticketDiscount' + proCodigo).val('T-2');
                                            $('#ticketDiscount' + proCodigo).change();
                                        }
                                    });
                                };
                            }
                            if (typeof json.buttons.cancelUrl === 'string') {
                                modalParams.cancel = function() {
                                    window.location.href = json.buttons.cancelUrl
                                };
                            }
                        }
                        var modal = new Modal(modalParams);
                        modal.show();
                    }
                } else {
                    var modalParams = {
                        title: json.title,
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                        cancelText: 'OK',
                        dismissButton: false,
                        cancel: function() {
                            $('#ticketDiscount' + proCodigo).val(json.current_discount);
                        }
                    };

                    if (json.reload) {
                        modalParams.cancel = function() {
                            window.location.reload();
                        };
                    }

                    if (json.buttons != undefined) {
                        if (json.buttons.ok != undefined) {
                            modalParams.buttonOK = true;
                            modalParams.okText = json.buttons.ok;
                            modalParams.confirm = function() {
                                window.location.href = json.buttons.okUrl
                            };
                        }
                        if (json.buttons.cancel != undefined) {
                            modalParams.cancelText = json.buttons.cancel;
                            modalParams.cancel = function() {
                                window.open(json.buttons.cancelUrl, '_blank');
                                $('#ticketDiscount' + proCodigo).val('T-2');
                                $('#ticketDiscount' + proCodigo).change();
                            };
                            if (typeof json.buttons.cancelUrl === 'string') {
                                modalParams.cancel = function() {
                                    window.location.href = json.buttons.cancelUrl
                                };
                            }
                        }
                    }

                    var modal = new Modal(modalParams);

                    modal.show();
                }
            }
        });
    },

    applyDiscount: function(productId, cartId, eventId, callback, ing_codigo) {
        var thisObject = this;
        var discountId = $("#ticketDiscount" + productId).val();

        var selectedOption = $("#ticketDiscount" + productId).find("option:selected");
        var emailRequired = selectedOption.data('email-required');
        console.log(emailRequired);
        if (emailRequired) {
            if ($("#modal").find(".email").children().length === 0) {
                $("#modal").find(".email").html(`
                <div class="form-floating">
                    <input type="email" class="form-control" id="user_email" data-email-required="true" placeholder="${translations.registerEmail}" required>
                    <label for="user_email">${translations.registerEmail}</label>
                </div>
            `);
            }
        } else {
            $("#modal").find(".email").html('');
        }

        if (discountId == 0) {
            // $('#modal').css('display', 'block');
            // $('.modal-backdrop').css('display', 'block');
            // $('#form-half-ticket').trigger("reset");
            //
            // $('#modal').attr("data-pro", productId);
            // $('#modal').attr("data-car", cartId);
            // $('#modal').attr("data-eve", eventId);
            // $('#modal').attr("data-dsc", discountId);
            // $('#modal').modal('show');
        } else if (discountId.charAt(0) == 'L') {
            $('#modal').css('display', 'block');
            $('.modal-backdrop').css('display', 'block');
            $('#form-half-ticket').trigger("reset");

            $('#modal').attr("data-pro", productId);
            $('#modal').attr("data-car", cartId);
            $('#modal').attr("data-eve", eventId);
            $('#modal').attr("data-dsc", discountId);
            if (callback) {
                callback(discountId, ing_codigo);
            } else {
                $('#modal').modal('show');
            }

            if (email) {
                $('#modal').find('.email').html(`
                    <div class="form-floating">
                        <input type="email" class="form-control" id="user_email" placeholder="<?= $this->translate('register-email') ?>">
                        <label for="user_email"><?= $this->translate('register-email') ?></label>
                    </div>
                `);
            }
        } else if (discountId.charAt(0) == 'M') {
            $('#modal-multiclubes').css('display', 'block');
            $('.modal-backdrop').css('display', 'block');
            $('#form-multiclubes').trigger("reset");

            $('#modal-multiclubes').attr("data-pro", productId);
            $('#modal-multiclubes').attr("data-car", cartId);
            $('#modal-multiclubes').attr("data-eve", eventId);
            $('#modal-multiclubes').attr("data-dsc", discountId);

            $('#modal-multiclubes').modal('show');
        } else if (discountId.charAt(0) == 'C') {
            $('#modalCupom').css('display', 'block');
            $('.modal-backdrop').css('display', 'block');
            $('#form-cupom').trigger("reset");

            $('#modalCupom').attr("data-pro", productId);
            $('#modalCupom').attr("data-car", cartId);
            $('#modalCupom').attr("data-eve", eventId);
            $('#modalCupom').attr("data-dsc", discountId);

            $('#modalCupom').modal('show');
        } else {
            thisObject.insertDiscount(productId, cartId, discountId, eventId);

            // fiz isso para quando tiver a troca de ingresso para meia novamente, fazer um reload na pagina para atualizar o preço
            setTimeout(function() {
                window.location.reload();
            }, 1000);
        }
    },

    changeTotalBoxValues: function(jsonData) {


        const feeTaxValue = parseFloat(jsonData.fee_tax.replace(",", "."));
        const totalValue = parseFloat(jsonData.total.replace(",", "."));
        const subTotal = parseFloat(jsonData.subtotal.replace(",", "."));
        const subTotalFormatado = subTotal.toLocaleString('pt-br', {
            minimumFractionDigits: 2
        })
        const total = jsonData.total;
        const totalFormatado = 'R$ ' + total.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

        $('.subtotal').html(jsonData.subtotal);
        $('.discount').html(jsonData.discount);
        $('.order_tax').html(jsonData.order_tax);
        $('.fee_tax').html(jsonData.fee_tax);
        $('.total').html(totalFormatado);

    },

    changeTicketvalues: function(jsonData, proCodigo) {
        const price = parseFloat(jsonData.product_price.replace(',', '.'));
        const convenienceFee = parseFloat(jsonData.product_convenience_fee.replace(',', '.'));

        let product_price = price - convenienceFee;

        product_price = product_price.toLocaleString('pt-BR', {
            minimumFractionDigits: 2
        });

        $('#total_' + proCodigo).html(product_price);

        $('#discount_' + proCodigo).html(jsonData.product_discount);
        $('#convenience_fee_' + proCodigo).html(jsonData.product_convenience_fee);
        $('#total_' + proCodigo).html(product_price);
    },

    pay: function(cartId, totalShoppingCart) {
        let controll = true;
        $(".premmia-inteira option:selected").each(function() {
            if ($(this).val() == 0 || $(this).val() == null) {
                $(this).parent().css('border', '1px solid #b94a48').css('background-color', '#fee');
                controll = false;
            }
        });

        $(".premmia-inteira").each(function() {
            if ($(this).val() == null) {
                $(this).parent().css('border', '1px solid #b94a48').css('background-color', '#fee');
                $(this).val('0');
                controll = false;
            }
        });

        if (controll) {
            window.location.href = '/policy';
        } else {
            var modal = new Modal({
                title: 'Erro',
                body: '<div class="alert alert-danger" role="alert">' + translate["shopping-cart-js-order-generate-inteira"] + '</div>',
                buttonOK: false,
                cancelText: 'OK',
            });
            modal.show();
        }

    },

    btnCancel: function() {
        $(".premmia-inteira option").each(function() {
            if ($(this).val() === '0') {
                $('#ticketDiscount' + $('#modal').attr('data-pro')).val('0');
            } else if ($(this).val() === 'T-2') {
                $('#ticketDiscount' + $('#modal').attr('data-pro')).val('T-2');
            }
        });
    },

    btnCancelPremmia: function() {
        $("td.td_select select").val('0');

    },

    orderGenerate: function(carCodigo, totalShoppingCart) {

        const element = document.getElementById("shopping-cart");
        const value = document.getElementById("total");
        const itemData = element.getAttribute('data-cart');

        ajaxLoader.ajaxStart();
        $.ajax({
            url: '/shopping-cart/order-generate',
            data: {
                car_codigo: carCodigo,
                total_shoppingcart: totalShoppingCart
            },
            method: 'post',
            dataType: 'json',
            error: function() {
                ajaxLoader.ajaxStop();
                var modal = new Modal({
                    title: 'Erro',
                    body: '<div class="alert alert-danger" role="alert">' + translate["shopping-cart-js-order-generate-error"] + '</div>',
                    buttonOK: false,
                    cancelText: 'OK',
                });
                modal.show();
            },
            success: function(json) {
                if (json.status) {

                    gtmActions.beginCheckout(JSON.parse(itemData), value.innerText.replace("R$ ", "").replace(".", "").replace(",", "."));

                    setTimeout(function() {
                        window.location.replace(json.url);
                    }, 500);

                } else {
                    ajaxLoader.ajaxStop();
                    var modal = new Modal({
                        title: json.title,
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                        cancelText: translate["session-timeout-js-close"],
                        cancel: function() {
                            window.scrollTo(0, 0);
                            setTimeout(function() {
                                window.location.reload();
                            }, 1000);
                        }
                    });
                    modal.show();
                }

            }
        });
    },

    sendToInsurance: function() {
        var isValid = true;
        $('.premmia-inteira').each(function(n, obj) {
            if ($(obj).val() == '0') {
                var modal = new Modal({
                    title: 'Erro',
                    body: '<div class="alert alert-danger" role="alert">Selecione o tipo de desconto do(s) ingresso(s)</div>',
                    buttonOK: false,
                    cancelText: 'OK',
                });
                modal.show();

                isValid = false;
            }
        });

        if (isValid) {

            $.ajax({
                url: '/shopping-cart/validate-shopping-cart-documents',
                method: 'post',
                dataType: 'json',
                error: function() {
                    ajaxLoader.ajaxStop();
                    var modal = new Modal({
                        title: 'Erro',
                        body: '<div class="alert alert-danger" role="alert">' + translate["shopping-cart-js-order-generate-error"] + '</div>',
                        buttonOK: false,
                        cancelText: 'OK',
                    });
                    modal.show();
                },
                success: function(json) {
                    if (json.status) {
                        window.location.replace('/ticket-insurance');
                    } else {
                        ajaxLoader.ajaxStop();
                        var modal = new Modal({
                            title: json.title,
                            body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                            buttonOK: false,
                            cancelText: 'OK',
                            cancel: function() {

                            }
                        });
                        modal.show();
                    }

                }
            });
        }
    },

    insuranceGenerate: function(carCodigo, totalShoppingCart) {
        let ingressos = [];
        let ingressosSeguro = document.querySelectorAll('[data-seguro-ingresso]');

        ingressosSeguro.forEach(ingresso => {
            if (ingresso.checked) ingressos.push(ingresso.getAttribute('data-seguro-ingresso'))
        })

        ajaxLoader.ajaxStart();

        var thisObject = this;

        $.ajax({
            url: '/ticket-insurance/ticket-insurance',
            data: {
                ingressos_seguro: ingressos,
                cart: carCodigo
            },
            method: 'post',
            dataType: 'json',
            error: function() {
                ajaxLoader.ajaxStop();
                var modal = new Modal({
                    title: 'Erro',
                    body: '<div class="alert alert-danger" role="alert">' + 'Erro ao gerar seguro ingresso' + '</div>',
                    buttonOK: false,
                    cancelText: 'OK',
                });
                modal.show();
            },
            success: function(json) {
                console.log(json)
                if (json.status) {
                    thisObject.orderGenerate(carCodigo, totalShoppingCart);
                } else {
                    ajaxLoader.ajaxStop();
                    var modal = new Modal({
                        title: json.title,
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                        cancelText: 'OK',
                        cancel: function() {
                            location.reload();
                        }
                    });
                    modal.show();
                }

            }
        });
    },

    insuranceSendName: function() {
        let ingressos = [];
        let ingressosSeguro = document.querySelectorAll('[data-insurance-name]');

        ingressosSeguro.forEach(ingresso => (ingressos.push({
            [ingresso.getAttribute('name')]: ingresso.value
        })))

        ajaxLoader.ajaxStart();

        $.ajax({
            url: '/ticket-insurance/add-insurance-name',
            data: {
                ingressos_seguro_nomes: ingressos
            },
            method: 'post',
            dataType: 'json',
            error: function() {
                ajaxLoader.ajaxStop();
                var modal = new Modal({
                    title: 'Erro',
                    body: '<div class="alert alert-danger" role="alert">' + 'Erro ao salvar nome ao seguro' + '</div>',
                    buttonOK: false,
                    cancelText: 'OK',
                });
                modal.show();
            },
            success: function(json) {
                if (json.status) {
                    window.location.reload();
                } else {
                    ajaxLoader.ajaxStop();
                    var modal = new Modal({
                        title: json.title,
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                        cancelText: 'OK',
                        cancel: function() {
                            location.reload();
                        }
                    });
                    modal.show();
                }

            }
        });
    },

    halfTicketTypeTicket: function(member = null) {
        var thisObject = this;

        var nome = $('#user_nome').val().trim();
        var rg = $('#user_rg').val().trim();
        var dob = $('#user_dob').val().trim();
        var email = $('#user_email').val() ? .trim(); // opcional

        let mensagens = [];

        if (!nome) mensagens.push("O nome é obrigatório.");
        if (!rg) mensagens.push("O CPF ou Passaporte é obrigatório.");
        if (!dob) mensagens.push("A data de nascimento é obrigatória.");

        var emailRequired = $("#user_email").data('email-required');
        if (emailRequired && !email) {
            mensagens.push("Email é obrigatório.");
        }

        if (!member) {
            if (mensagens.length > 0) {
                var modal = new Modal({
                    title: 'Erro de preenchimento',
                    body: '<div class="alert alert-danger" role="alert">' + mensagens.join("<br>") + '</div>',
                    buttonOK: false,
                    cancelText: 'OK',
                });
                modal.show();
                return;
            }
        }

        // Se passou na validação, fecha modal e chama a função
        $('#modal').modal('hide');
        thisObject.insertDiscount(
            $('#modal').attr('data-pro'),
            $('#modal').data('car'),
            $('#modal').attr('data-dsc'),
            $('#modal').data('eve'),
            rg,
            dob,
            nome,
            null,
            $('#modal').attr('data-cup'),
            email
        );
    },


    couponTicket: function() {
        var thisObject = this;
        $('#modalCupom').modal('hide');
        thisObject.insertDiscount($('#modalCupom').attr('data-pro'), $('#modalCupom').data('car'), $('#modalCupom').data('dsc'), $('#modalCupom').data('eve'), null, null, null, $('#cup_hash').val());
    },

    applyCoupon: function(eveCodigo) {
        var thisObject = this;
        var cupHash = $('#cupHash').val();

        ajaxLoader.ajaxStart();
        $.ajax({
            url: '/shopping-cart/apply-coupon',
            data: {
                cup_hash: cupHash,
                eve_codigo: eveCodigo
            },
            dataType: 'json',
            method: 'post',
            success: function(json) {
                ajaxLoader.ajaxStop();
                if (json.status) {
                    location.reload();
                } else {
                    if (json.show_document_modal) {
                        $('#modal').css('display', 'block');
                        $('.modal-backdrop').css('display', 'block');
                        $('#form-half-ticket').trigger("reset");

                        $('#modal').attr("data-pro", json.product_id);
                        $('#modal').attr("data-car", json.cart_id);
                        $('#modal').attr("data-eve", eveCodigo);
                        $('#modal').attr("data-dsc", 'L-' + json.discount_id);
                        $('#modal').attr("data-cup", json.coupon_id);
                        $('#modal').find('.titulo-interna').text('CADASTRO');
                        $('#modal').modal('show');
                    } else {
                        var modal = new Modal({
                            title: json.title,
                            body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                            buttonOK: false,
                        });
                        modal.show()
                    }
                }
            }
        });
    },

    multiclubesTypeTicket: function() {
        $('#modal-multiclubes').modal('hide');
        this.insertDiscount($('#modal-multiclubes').attr('data-pro'), $('#modal-multiclubes').data('car'), $('#modal-multiclubes').data('dsc'), $('#modal-multiclubes').data('eve'), $('#title_code').val());
    },

    removeCoupon: function(proCodigo, carCodigo, cupCodigo) {
        ajaxLoader.ajaxStart();
        $.ajax({
            url: '/shopping-cart/remove-coupon',
            data: {
                pro_codigo: proCodigo,
                car_codigo: carCodigo,
                cup_codigo: cupCodigo
            },
            dataType: 'json',
            method: 'post',
            success: function(json) {
                ajaxLoader.ajaxStop();
                if (json.status) {
                    location.reload();
                } else {
                    var modal = new Modal({
                        title: json.title,
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                    });
                    modal.show();
                }
            }
        });
    },

    expireCart: function() {
        ajaxLoader.ajaxStart();

        setTimeout(function() {
            $.ajax({
                url: '/shopping-cart/expire-cart',
                dataType: 'json',
                method: 'post',
                success: function(json) {
                    ajaxLoader.ajaxStop();
                    if (json.status) {
                        window.location.href = json.url;
                    } else {
                        window.location.reload();
                    }

                }
            });
        }, 3000);
    },


    ticketAddDocument: function(callback) {
        if (!$('#modal-documento-ingresso').find('#ticket-document-check').prop('checked')) {
            var modal = new Modal({
                title: "Ops!!",
                body: '<div class="alert alert-danger" role="alert">Você precisa confirmar que os dados são verdadeiros.</div>',
                buttonOK: false,
            });
            modal.show();
            return;
        }

        ajaxLoader.ajaxStart();

        var ticketId = $('#modal-documento-ingresso').find('#ticket-document-ticket-id').val();
        var rawName = $('#modal-documento-ingresso').find('#ticket-document-name').val();
        var rawDocument = $('#modal-documento-ingresso').find('#ticket-document-document').val();
        var email = $('#modal-documento-ingresso').find('#ticket-document-email').val();
        var phone = $('#modal-documento-ingresso').find('#ticket-document-phone').val();
        var dob = $('#modal-documento-ingresso').find('#ticket-document-dob').val();

        var isFcBiometry = window.facialServiceClass === 'FcBiometry';
        // Nexo: is_foreigner e language
        var isForeigner = isFcBiometry && $('input[name="ticket-is-foreigner"]:checked').val() === '1' ? 1 : 0;
        var language = isFcBiometry ? ($('#ticket-document-language').val() || (isForeigner ? 'en' : 'pt')) : null;

        var name = this.normalizeName(rawName);
        var nameLetters = this.countNameLetters(name);
        if (name.length < 2 || nameLetters < 2) {
            ajaxLoader.ajaxStop();
            var nameModal = new Modal({
                title: 'Ops!',
                body: '<div class="alert alert-warning" role="alert">Informe um nome valido com pelo menos 2 letras.</div>',
                buttonOK: false,
                cancelText: 'OK'
            });
            nameModal.show();
            return;
        }

        var document = this.normalizeDocument(rawDocument, isForeigner);
        if (!isForeigner) {
            $('#modal-documento-ingresso').find('#ticket-document-document').val(document);
        }
        $('#modal-documento-ingresso').find('#ticket-document-name').val(name);

        // fluxo para copa fla
        var uniformSize = $('#modal-documento-ingresso').find('#ticket_tamanho_uniforme').val();
        var studentClub = $('#modal-documento-ingresso').find('#ticket_aluno_flamengo').val();
        var unit = $('#modal-documento-ingresso').find('#ticket_unidade').val();
        var position = $('#modal-documento-ingresso').find('#ticket_posicao').val();

        $.ajax({
            url: '/shopping-cart/ticket-add-document',
            data: {
                ticketId: ticketId,
                name: name,
                document: document,
                email: email,
                phone: phone,
                dob: dob,
                is_foreigner: isForeigner,
                language: language,
                uniformSize: uniformSize,
                studentClub: studentClub,
                unit: unit,
                position: position
            },
            dataType: 'json',
            method: 'post',
            success: function(json) {
                ajaxLoader.ajaxStop();
                if (json.status) {
                    if (isFcBiometry) {
                        var facialElements = shoppingCart.getFacialElements($('#modal-documento-ingresso'));
                        if (facialElements.btnAddDocument.length) {
                            facialElements.btnAddDocument.hide();
                        }
                    }
                    $('#ticket-' + ticketId + '-document-name').text(name);

                    $('#ticket-' + ticketId + '-document-name').attr('onclick',
                        "$('#modal-documento-ingresso').find('#ticket-document-ticket-id').val(" + ticketId + ");" +

                        "$('#modal-documento-ingresso').find('#ticket-document-name').val('" + name + "');" +
                        "$('#modal-documento-ingresso').find('#ticket-document-document').val('" + document + "');" +
                        "$('#modal-documento-ingresso').find('#ticket-document-email').val('" + email + "');" +
                        "$('#modal-documento-ingresso').find('#ticket-document-phone').val('" + phone + "');" +
                        "$('#modal-documento-ingresso').find('#ticket-document-dob').val('" + dob + "');" +

                        "$('#modal-documento-ingresso').modal()"
                    );

                    if (isFcBiometry && typeof facialUi !== 'undefined' && facialUi.showFlow) {
                        if (facialUi.showFlow(json, {
                                dob: dob,
                                modalSelector: '#modal-documento-ingresso',
                                forceEnabled: true
                            })) {
                            return;
                        }
                    }

                    $('#modal-documento-ingresso').modal('hide');
                    if (callback) {
                        callback(json);
                    }

                    if (json.message && json.title) {
                        var modalParams = {
                            title: json.title,
                            body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                            buttonOK: true,
                            dismissButton: false
                        };

                        if (json.buttons !== undefined) {
                            if (json.buttons.ok !== undefined) {
                                modalParams.okText = json.buttons.ok;
                            }
                            if (typeof json.buttons.okUrl === 'string') {
                                modalParams.confirm = function() {
                                    window.location.href = json.buttons.okUrl;
                                };
                            }
                            if (json.buttons.cancel !== undefined) {
                                modalParams.cancelText = json.buttons.cancel;
                            }
                            if (typeof json.buttons.cancelUrl === 'string') {
                                modalParams.cancel = function() {
                                    window.location.href = json.buttons.cancelUrl;
                                };
                            }
                        }

                        var legacyModal = new Modal(modalParams);
                        legacyModal.show();
                        return;
                    }

                    window.location.reload();
                } else {

                    var modal = new Modal({
                        title: "Ops!!",
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                    });

                    modal.show();
                }
            }
        });

    },

    checkPendingDocument: function(options) {
        if (window.facialServiceClass !== 'FcBiometry') {
            return;
        }
        if (this._pendingDocumentPolling) {
            return;
        }
        this._pendingDocumentPolling = true;
        this._pendingDocumentMaxAttempts = (options && options.maxAttempts) || 30;
        this._pendingDocumentInterval = (options && options.interval) || 10000;
        if (typeof this._pendingDocumentAttempts !== 'number') {
            this._pendingDocumentAttempts = 0;
        }

        function poll() {
            $.ajax({
                url: '/shopping-cart/check-pending-document',
                dataType: 'json',
                method: 'get',
                success: function(json) {
                    if (json && json.status && json.updated) {
                        shoppingCart._pendingDocumentPolling = false;
                        if (shoppingCart._facialConfirmInterval) {
                            clearInterval(shoppingCart._facialConfirmInterval);
                            shoppingCart._facialConfirmInterval = null;
                        }
                        window.location.href = '/shopping-cart';
                        return;
                    }
                    if (json && json.pending) {
                        shoppingCart._pendingDocumentAttempts++;
                        if (shoppingCart._pendingDocumentAttempts >= shoppingCart._pendingDocumentMaxAttempts) {
                            shoppingCart.showFacialConfirmModal();
                        }
                        if (!shoppingCart._facialConfirmModalOpen) {
                            setTimeout(poll, shoppingCart._pendingDocumentInterval);
                        }
                        return;
                    }
                    shoppingCart._pendingDocumentPolling = false;
                    if (shoppingCart._facialConfirmInterval) {
                        clearInterval(shoppingCart._facialConfirmInterval);
                        shoppingCart._facialConfirmInterval = null;
                    }
                },
                error: function() {
                    shoppingCart._pendingDocumentAttempts++;
                    if (shoppingCart._pendingDocumentAttempts >= shoppingCart._pendingDocumentMaxAttempts) {
                        shoppingCart.showFacialConfirmModal();
                    }
                    if (!shoppingCart._facialConfirmModalOpen) {
                        setTimeout(poll, shoppingCart._pendingDocumentInterval);
                    }
                }
            });
        }

        poll();
    },

    checkPendingDocumentOnce: function() {
        if (window.facialServiceClass !== 'FcBiometry') {
            return;
        }
        $.ajax({
            url: '/shopping-cart/check-pending-document',
            dataType: 'json',
            method: 'get',
            success: function(json) {
                if (json && json.status && json.updated) {
                    if (shoppingCart._facialConfirmModal) {
                        shoppingCart._facialConfirmModal.hide();
                        shoppingCart._facialConfirmModal = null;
                        shoppingCart._facialConfirmModalOpen = false;
                    }
                    window.location.href = '/shopping-cart';
                    return;
                }

                if (shoppingCart._facialConfirmModal) {
                    shoppingCart._facialConfirmModal.hide();
                    shoppingCart._facialConfirmModal = null;
                    shoppingCart._facialConfirmModalOpen = false;
                }
                $('.modal#alert-modal').modal('hide');

                shoppingCart._pendingDocumentPaused = true;
                var modal = new Modal({
                    title: 'Biometria Facial',
                    body: '<div class="alert alert-warning" role="alert">Ainda não encontramos o cadastro facial concluído. Tente novamente em instantes.</div>',
                    buttonOK: true,
                    buttonCancel: false,
                    dismissButton: false,
                    dataKeyboard: false,
                    cancelText: 'OK',
                    okText: 'OK',
                    confirm: function() {
                        shoppingCart._pendingDocumentPaused = false;
                        modal.hide();
                        shoppingCart.checkPendingDocument();
                    }
                });
                modal.show();
                if (modal.modalWrapper && modal.modalWrapper.length) {
                    modal.modalWrapper.css('z-index', 2005);
                }
                $('.modal-backdrop').last().css({
                    'z-index': 2000,
                    'opacity': 0.5
                });
            },
            error: function() {
                if (shoppingCart._facialConfirmModal) {
                    shoppingCart._facialConfirmModal.hide();
                    shoppingCart._facialConfirmModal = null;
                    shoppingCart._facialConfirmModalOpen = false;
                }
                $('.modal#alert-modal').modal('hide');

                shoppingCart._pendingDocumentPaused = true;
                var modal = new Modal({
                    title: 'Biometria Facial',
                    body: '<div class="alert alert-danger" role="alert">Não foi possível validar agora. Tente novamente em instantes.</div>',
                    buttonOK: true,
                    buttonCancel: false,
                    dismissButton: false,
                    dataKeyboard: false,
                    cancelText: 'OK',
                    okText: 'OK',
                    confirm: function() {
                        shoppingCart._pendingDocumentPaused = false;
                        shoppingCart.checkPendingDocument();
                    }
                });
                modal.show();
            }
        });
    },

    showFacialConfirmModal: function() {
        if (window.facialServiceClass !== 'FcBiometry') {
            return;
        }
        if (!this._facialTermsAccepted && this._facialFlowStarted === false) {
            return;
        }
        if (this._pendingDocumentPaused) {
            return;
        }
        if (this._facialConfirmModalOpen) {
            return;
        }

        this._pendingDocumentAttempts = 0;

        var elements = this.getFacialElements();

        var confirmModal = new Modal({
            title: 'Biometria Facial',
            body: '<div class="alert alert-info" role="alert">Terminou o cadastro da facial? Clique abaixo para verificar.</div>',
            okText: 'Sim, já cadastrei',
            cancelText: 'Não',
            confirm: function() {
                shoppingCart._pendingDocumentPolling = false;
                shoppingCart.checkPendingDocumentOnce();
            },
            cancel: function() {
                if (elements.termsSection.length) {
                    elements.termsSection.show();
                }
                shoppingCart._pendingDocumentPolling = false;
                shoppingCart._pendingDocumentAttempts = 0;
                setTimeout(function() {
                    shoppingCart.checkPendingDocument();
                }, 10000);
            }
        });
        confirmModal.show();
        this._facialConfirmModal = confirmModal;
        this._facialConfirmModalOpen = true;

        if (confirmModal.modalWrapper && confirmModal.modalWrapper.length) {
            confirmModal.modalWrapper.css('z-index', 2005);
            confirmModal.modalWrapper.on('hidden.bs.modal', function() {
                shoppingCart._facialConfirmModalOpen = false;
            });
        }
        $('.modal-backdrop').last().css({
            'z-index': 2000,
            'opacity': 0.5
        });
    },

    responsibleCupFla: function() {
        var nome = $('#user_nome_responsible').val().trim();
        var rg = $('#user_rg_responsible').val().trim();
        var dob = $('#user_dob_responsible').val().trim();
        var email = $('#user_email_responsible').val().trim();
        var endereco = $('#user_endereco_responsible').val().trim();
        var telefone = $('#user_telefone_responsible').val().trim();
        var socio = $('#user_socio_flamengo').val();

        let mensagens = [];

        if (!nome) mensagens.push("O nome é obrigatório.");
        if (!rg) mensagens.push("O CPF ou Passaporte é obrigatório.");
        if (!dob) mensagens.push("A data de nascimento é obrigatória.");
        if (!email) mensagens.push("O email é obrigatório.");
        if (!endereco) mensagens.push("O endereço é obrigatório.");
        if (!telefone) mensagens.push("O telefone é obrigatório.");
        if (!socio) mensagens.push("Selecione a opção de sócio.");

        if (mensagens.length > 0) {
            var modal = new Modal({
                title: 'Ops!',
                body: '<div class="alert alert-danger" role="alert">' + mensagens.join("<br>") + '</div>',
                buttonOK: false,
                cancelText: 'OK',
            });
            modal.show();
            return;
        }

        $.ajax({
            url: '/shopping-cart/add-responsible-cup',
            data: {
                nome,
                rg,
                dob,
                email,
                endereco,
                telefone,
                socio
            },
            dataType: 'json',
            method: 'post',
            success: function(json) {
                ajaxLoader.ajaxStop();
                if (!json.status) {
                    var modalParams = {
                        title: 'Ops!',
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                        cancelText: 'OK',
                        dismissButton: false
                    };
                    var modal = new Modal(modalParams);
                    modal.show();
                } else {
                    $('#modal').modal('hide');
                    window.location.reload();
                }
            }
        });
    },

    modalInformation: function() {
        let mensagens = [];
        let dataObj = {};

        $('#form-modal-information').find('input, select').each(function() {
            var $field = $(this);
            var fieldId = $field.attr('id');
            var fieldValue = ($field.val() || '').trim();
            var isObrigatorio = $field.data('obrigatorio');

            dataObj[fieldId] = fieldValue;

            if (isObrigatorio && !fieldValue) {
                var label = $("label[for='" + fieldId + "']").text();
                mensagens.push(`O campo "${label}" é obrigatório.`);
            }
        });

        if (mensagens.length > 0) {
            var modal = new Modal({
                title: 'Ops!',
                body: '<div class="alert alert-danger" role="alert">' + mensagens.join("<br>") + '</div>',
                buttonOK: false,
                cancelText: 'OK',
            });
            modal.show();
            return;
        }

        console.log(dataObj);

        $.ajax({
            url: '/shopping-cart/add-ticket-information',
            data: dataObj,
            dataType: 'json',
            method: 'post',
            success: function(json) {
                ajaxLoader.ajaxStop();
                if (!json.status) {
                    var modalParams = {
                        title: 'Ops!',
                        body: '<div class="alert alert-danger" role="alert">' + json.message + '</div>',
                        buttonOK: false,
                        cancelText: 'OK',
                        dismissButton: false
                    };
                    var modal = new Modal(modalParams);
                    modal.show();
                } else {
                    $('#modal-informacao').modal('hide');
                    window.location.reload();
                }
            }
        });
    },

    getFacialModal: function(options) {
        if (typeof facialUi !== 'undefined' && facialUi.getModal) {
            return facialUi.getModal(options);
        }
        if (options && options.modal) {
            return $(options.modal);
        }
        if (options && options.modalSelector) {
            return $(options.modalSelector);
        }
        return $('#modal-documento-ingresso');
    },

    getFacialElements: function(modal) {
        if (typeof facialUi !== 'undefined' && facialUi.getElements) {
            return facialUi.getElements(modal);
        }
        var container = (modal && modal.length) ? modal : this.getFacialModal();
        return {
            nameInput: container.find('[data-facial-field="name"]'),
            documentInput: container.find('[data-facial-field="document"]'),
            dobInput: container.find('[data-facial-field="dob"]'),
            emailInput: container.find('[data-facial-field="email"]'),
            phoneInput: container.find('[data-facial-field="phone"]'),
            termsAcceptance: container.find('[data-facial-element="terms-acceptance"]'),
            termsHint: container.find('[data-facial-element="terms-hint"]'),
            termsCheckbox: container.find('[data-facial-element="terms-checkbox"]'),
            termsSection: container.find('[data-facial-element="terms-section"]'),
            termsMessage: container.find('[data-facial-element="terms-message"]'),
            qrcode: container.find('[data-facial-element="qrcode"]'),
            linkInput: container.find('[data-facial-element="link-input"]'),
            btnCopyLink: container.find('[data-facial-element="btn-copy-link"]'),
            copySuccess: container.find('[data-facial-element="copy-success"]'),
            btnAddDocument: container.find('[data-facial-element="btn-add-document"]'),
            btnGoToFacial: container.find('[data-facial-element="btn-go-to-facial"]'),
            assignToMe: container.find('[data-facial-element="assign-to-me"]'),
            isForeignerNo: container.find('[data-facial-element="foreigner-no"]'),
            isForeignerYes: container.find('[data-facial-element="foreigner-yes"]'),
            languageWrapper: container.find('[data-facial-element="language-wrapper"]'),
            languageSelect: container.find('[data-facial-element="language-select"]'),
            guardianTerms: container.find('[data-facial-element="guardian-terms"]'),
            guardianCheckbox: container.find('[data-facial-element="guardian-checkbox"]')
        };
    },

    showFacialFlow: function(json, options) {
        if (typeof facialUi !== 'undefined' && facialUi.showFlow) {
            return facialUi.showFlow(json, options);
        }
        return false;
    },

    assignToMe: function(options) {
        if (window.facialServiceClass !== 'FcBiometry') {
            return;
        }
        var modal = this.getFacialModal(options);
        if (window.facialUi && typeof facialUi.autoWireModal === 'function') {
            facialUi.autoWireModal(modal, options);
        }
        var elements = this.getFacialElements(modal);
        if (!elements.nameInput.length && modal.attr('data-facial-autowire') === 'half-ticket') {
            elements.nameInput = modal.find('#user_nome');
            elements.documentInput = modal.find('#user_rg');
            elements.dobInput = modal.find('#user_dob');
        }
        var userName = modal.data('user-name');
        var userCpf = modal.data('user-cpf');
        var userDob = modal.data('user-dob');
        var userEmail = modal.data('user-email');
        var userPhone = modal.data('user-phone');

        if (!userName || !userCpf || !userDob) {
            var modalAlert = new Modal({
                title: 'Ops!',
                body: '<div class="alert alert-warning" role="alert">Seus dados de perfil estão incompletos. Por favor, complete seu perfil antes de usar esta opção.</div>',
                buttonOK: false,
                cancelText: 'OK',
            });
            modalAlert.show();
            return;
        }

        var normalizedName = this.normalizeName(userName);
        var normalizedCpf = this.normalizeDocument(userCpf, false);

        var isDocumentUsedElsewhere = this.checkIfDocumentIsUsedInCart(normalizedCpf);
        if (isDocumentUsedElsewhere) {
            var modalAlert = new Modal({
                title: 'Ops!',
                body: '<div class="alert" role="alert">Este documento já está atribuído a outro ingresso no carrinho.</div>',
                buttonOK: false,
                cancelText: 'OK',
            });
            modalAlert.show();
            return;
        }

        elements.nameInput.val(normalizedName);
        elements.documentInput.val(normalizedCpf);
        elements.emailInput.val(userEmail);
        elements.phoneInput.val(userPhone);

        var formattedDob = this.formatDateToBrFormat(userDob);
        elements.dobInput.val(formattedDob);

        if (modal.attr('data-facial-autowire') === 'half-ticket') {
            modal.find('#user_nome').val(normalizedName);
            modal.find('#user_rg').val(normalizedCpf);
            modal.find('#user_dob').val(formattedDob);
        }

        // Determina a nacionalidade do usuário logado
        var userIsForeigner = parseInt(modal.data('user-is-foreigner')) === 1;

        if (elements.isForeignerNo.length && elements.isForeignerYes.length) {
            if (userIsForeigner) {
                elements.isForeignerNo.prop('checked', false);
                elements.isForeignerYes.prop('checked', true);
            } else {
                elements.isForeignerNo.prop('checked', true);
                elements.isForeignerYes.prop('checked', false);
            }
        }

        if (elements.languageWrapper.length) {
            if (userIsForeigner) {
                elements.languageWrapper.show();
            } else {
                elements.languageWrapper.hide();
            }
        }

        modal.data('user-has-ticket', '1');

        var currentTicketId = $('#ticket-document-ticket-id').val();
        if (typeof usedDocumentsInCart !== 'undefined') {
            usedDocumentsInCart[currentTicketId] = normalizedCpf;
        }

        if (elements.assignToMe.length) {
            elements.assignToMe.hide();
        }

        var toastAlert = new Modal({
            title: 'Sucesso!',
            body: '<div class="alert alert-success" role="alert">Dados preenchidos com sucesso! Clique em "Adicionar dados" para continuar.</div>',
            buttonOK: false,
            cancelText: 'OK',
        });
        toastAlert.show();
    },

    updateAssignToMeButtonVisibility: function(options) {
        if (window.facialServiceClass !== 'FcBiometry') {
            return;
        }
        var modal = this.getFacialModal(options);
        var elements = this.getFacialElements(modal);
        var userCpf = modal.data('user-cpf');
        var hasUserTicket = modal.data('user-has-ticket') === '1' || modal.data('user-has-ticket') === 1;
        var link = elements.assignToMe;

        if (!userCpf) {
            link.hide();
            return;
        }

        if (hasUserTicket) {
            link.hide();
        } else {
            link.show();
        }
    },

    checkIfDocumentIsUsedInCart: function(document) {
        // Verifica se o documento já está sendo usado em outro ticket
        if (typeof usedDocumentsInCart !== 'undefined' && usedDocumentsInCart) {
            for (var ticketId in usedDocumentsInCart) {
                if (usedDocumentsInCart[ticketId] === document) {
                    return true;
                }
            }
        }
        return false;
    },

    formatDateToBrFormat: function(dateString) {
        if (!dateString) return '';

        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
            return dateString;
        }

        if (/^\d{4}-\d{2}-\d{2}/.test(dateString)) {
            var datePart = dateString.split(' ')[0];
            var parts = datePart.split('-');
            return parts[2] + '/' + parts[1] + '/' + parts[0];
        }

        return dateString;
    },

    normalizeName: function(name) {
        return (name || '').replace(/\s+/g, ' ').trim();
    },

    countNameLetters: function(name) {
        return (name || '').replace(/[^A-Za-z]/g, '').length;
    },

    isValidCpf: function(cpfDigits) {
        var cpf = String(cpfDigits || '').replace(/\D/g, '');

        if (cpf.length !== 11) {
            return false;
        }

        if (/^(\d)\1{10}$/.test(cpf)) {
            return false;
        }

        var sum = 0;
        var remainder;
        var index;

        for (index = 0; index < 9; index++) {
            sum += parseInt(cpf.charAt(index), 10) * (10 - index);
        }
        remainder = (sum * 10) % 11;
        if (remainder === 10) {
            remainder = 0;
        }
        if (remainder !== parseInt(cpf.charAt(9), 10)) {
            return false;
        }

        sum = 0;
        for (index = 0; index < 10; index++) {
            sum += parseInt(cpf.charAt(index), 10) * (11 - index);
        }
        remainder = (sum * 10) % 11;
        if (remainder === 10) {
            remainder = 0;
        }

        return remainder === parseInt(cpf.charAt(10), 10);
    },

    normalizeDocument: function(documentValue, isForeigner) {
        var value = String(documentValue || '').trim();
        if (isForeigner) {
            return value;
        }

        var digitsOnly = value.replace(/\D/g, '');
        if (this.isValidCpf(digitsOnly)) {
            return digitsOnly;
        }

        return value;
    }
};

var shoppingCart = new shoppingCart();

$(function() {
    if (window.location.search.indexOf('modal=true') !== -1) {
        shoppingCart.checkPendingDocument();
    }
});