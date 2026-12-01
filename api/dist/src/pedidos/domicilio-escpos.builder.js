"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildDomicilioEscPos = buildDomicilioEscPos;
const escpos_utils_1 = require("./escpos-utils");
const ticket_layout_1 = require("./ticket-layout");
const INVERTIR_ON = Buffer.from([0x1d, 0x42, 0x01]);
const INVERTIR_OFF = Buffer.from([0x1d, 0x42, 0x00]);
async function franjaTitulo(printer, w, titulo) {
    await printer.alignCenter();
    await (0, escpos_utils_1.conLetraTitulo)(printer, w, async (cols) => {
        printer.add(INVERTIR_ON);
        for (const line of (0, escpos_utils_1.wrapEscPos)(titulo, cols)) {
            const hueco = Math.max(0, cols - line.length);
            const izq = Math.floor(hueco / 2);
            printer.println(`${' '.repeat(izq)}${line}${' '.repeat(hueco - izq)}`);
        }
        printer.add(INVERTIR_OFF);
    });
    await printer.alignLeft();
}
async function filaDato(printer, w, etiqueta, valor, lineasVacias = 1) {
    const prefijo = `${etiqueta} `;
    const anchoValor = Math.max(6, w - prefijo.length);
    const sangria = ' '.repeat(Math.min(prefijo.length, w - 1));
    await printer.alignLeft();
    await printer.bold(true);
    printer.print(prefijo);
    await printer.bold(false);
    if (!valor) {
        printer.println('_'.repeat(anchoValor));
        for (let i = 1; i < lineasVacias; i++) {
            printer.println(`${sangria}${'_'.repeat(anchoValor)}`);
        }
        return;
    }
    const lineas = (0, escpos_utils_1.wrapEscPos)(valor, anchoValor);
    printer.println(lineas[0] ?? '');
    for (const extra of lineas.slice(1)) {
        printer.println(`${sangria}${extra}`);
    }
}
async function buildDomicilioEscPos(ticket, charWidthOrOpts = escpos_utils_1.DEFAULT_ESC_POS_WIDTH) {
    const opts = (0, escpos_utils_1.resolveEscPosTicketOpts)(charWidthOrOpts);
    const printer = (0, escpos_utils_1.createEscPosPrinter)(opts.charWidth);
    const w = opts.charWidth;
    const usarBlanco = ticket.forzar_blanco;
    const nombre = usarBlanco ? '' : (ticket.cliente_nombre ?? '').trim();
    const tel = usarBlanco ? '' : (ticket.cliente_telefono ?? '').trim();
    const dir = usarBlanco ? '' : (ticket.cliente_direccion ?? '').trim();
    const textoLibre = usarBlanco ? '' : (ticket.texto_libre ?? '').trim();
    await (0, escpos_utils_1.applyEscPosTicketStart)(printer, opts);
    await franjaTitulo(printer, w, 'DATOS DEL DOMICILIO');
    await printer.newLine();
    await printer.bold(true);
    await printer.println(`Pedido #${ticket.id_pedido}`);
    await printer.bold(false);
    const meta = [(0, ticket_layout_1.fechaHoraTicket)(ticket.emitida_en), ticket.mesero?.trim()]
        .filter(Boolean)
        .join('  ·  ');
    if (meta) {
        for (const line of (0, escpos_utils_1.wrapEscPos)(meta, w))
            await printer.println(line);
    }
    await printer.newLine();
    if (textoLibre) {
        for (const raw of textoLibre.split(/\r?\n/)) {
            const line = raw.trimEnd();
            if (!line.trim()) {
                await printer.newLine();
                continue;
            }
            for (const wrapped of (0, escpos_utils_1.wrapEscPos)(line, w)) {
                await printer.println(wrapped);
            }
        }
    }
    else {
        await filaDato(printer, w, 'Cliente:', nombre);
        await printer.newLine();
        await filaDato(printer, w, 'Dirección:', dir, dir ? 1 : 2);
        await printer.newLine();
        await filaDato(printer, w, 'Teléfono:', tel);
    }
    await printer.newLine();
    await (0, escpos_utils_1.applyEscPosTicketEnd)(printer, opts);
    return (0, escpos_utils_1.bufferFromPrinter)(printer);
}
//# sourceMappingURL=domicilio-escpos.builder.js.map