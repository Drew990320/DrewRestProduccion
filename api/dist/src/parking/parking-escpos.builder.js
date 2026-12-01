"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildParkingEntradaEscPos = buildParkingEntradaEscPos;
exports.buildParkingCobroEscPos = buildParkingCobroEscPos;
const escpos_utils_1 = require("../pedidos/escpos-utils");
const ticket_layout_1 = require("../pedidos/ticket-layout");
async function buildParkingEntradaEscPos(ticket, charWidthOrOpts = escpos_utils_1.DEFAULT_ESC_POS_WIDTH) {
    const opts = (0, escpos_utils_1.resolveEscPosTicketOpts)(charWidthOrOpts);
    const printer = (0, escpos_utils_1.createEscPosPrinter)(opts.charWidth);
    const marca = (0, ticket_layout_1.fechaHoraTicket)(ticket.entrada_en);
    const [fecha, hora] = marca.split(' ');
    await (0, escpos_utils_1.applyEscPosTicketStart)(printer, opts);
    await (0, ticket_layout_1.encabezadoTicket)(printer, opts, {
        titulo: 'PARQUEADERO',
        subtitulos: [ticket.restaurante, 'Tiquete de entrada'],
    });
    await (0, ticket_layout_1.separador)(printer, opts);
    await printer.alignCenter();
    await printer.bold(true);
    await (0, ticket_layout_1.textoTitulo)(printer, opts, ticket.placa);
    await printer.bold(false);
    await printer.println(ticket.tipo);
    await printer.alignLeft();
    await printer.newLine();
    await (0, ticket_layout_1.bloqueDatos)(printer, opts, [
        ['Ticket', `#${ticket.id_ticket}`],
        ['Fecha', fecha || marca],
        ['Hora', hora || ''],
        ['Tarifa', ticket.tarifa],
        ['Cobro', ticket.cobro],
    ]);
    await (0, ticket_layout_1.separador)(printer, opts);
    await printer.alignCenter();
    await printer.bold(true);
    await printer.println('Presente este tiquete al salir.');
    await printer.bold(false);
    await printer.println('El valor se liquida con el tiempo');
    await printer.println('desde la hora de entrada.');
    await printer.alignLeft();
    await (0, escpos_utils_1.applyEscPosTicketEnd)(printer, opts);
    return (0, escpos_utils_1.bufferFromPrinter)(printer);
}
async function buildParkingCobroEscPos(ticket, charWidthOrOpts = escpos_utils_1.DEFAULT_ESC_POS_WIDTH) {
    const opts = (0, escpos_utils_1.resolveEscPosTicketOpts)(charWidthOrOpts);
    const printer = (0, escpos_utils_1.createEscPosPrinter)(opts.charWidth);
    await (0, escpos_utils_1.applyEscPosTicketStart)(printer, opts);
    await (0, ticket_layout_1.encabezadoTicket)(printer, opts, {
        titulo: 'PARQUEADERO',
        subtitulos: [ticket.restaurante, 'Comprobante de cobro'],
        marcas: ticket.reimpresion ? ['REIMPRESIÓN'] : [],
    });
    await (0, ticket_layout_1.separador)(printer, opts);
    await printer.alignCenter();
    await printer.bold(true);
    await (0, ticket_layout_1.textoTitulo)(printer, opts, ticket.placa);
    await printer.bold(false);
    await printer.alignLeft();
    await printer.newLine();
    await (0, ticket_layout_1.bloqueDatos)(printer, opts, [
        ticket.id_ticket != null && ['Ticket', `#${ticket.id_ticket}`],
        ticket.id_suscripcion != null && ['Plan', `#${ticket.id_suscripcion}`],
        ['Fecha', (0, ticket_layout_1.fechaHoraTicket)(ticket.cobrado_en)],
        ['Método', ticket.metodo],
        ['Valor', ticket.monto],
    ]);
    await (0, escpos_utils_1.applyEscPosTicketEnd)(printer, opts);
    return (0, escpos_utils_1.bufferFromPrinter)(printer);
}
//# sourceMappingURL=parking-escpos.builder.js.map