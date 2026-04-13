const SERVICE_UUID = "e7810a71-73ae-499d-8c15-faa9aef0c3f2";
const CHARACTERISTIC_UUID = "bef8d6c9-9c21-4c9e-b632-bd58c1009f9f";

let gattServer = null;
let channel = null;

//
// Translated code from https://github.com/kjy00302/niimprint
//

const InfoEnum = Object.freeze({
    DENSITY: 1,
    PRINTSPEED: 2,
    LABELTYPE: 3,
    LANGUAGETYPE: 6,
    AUTOSHUTDOWNTIME: 7,
    DEVICETYPE: 8,
    SOFTVERSION: 9,
    BATTERY: 10,
    DEVICESERIAL: 11,
    HARDVERSION: 12
});

const RequestCodeEnum = Object.freeze({
    GET_INFO: 64,
    GET_RFID: 26,
    HEARTBEAT: 220,
    SET_LABEL_TYPE: 35,
    SET_LABEL_DENSITY: 33,
    START_PRINT: 1,
    END_PRINT: 243,
    START_PAGE_PRINT: 3,
    END_PAGE_PRINT: 227,
    ALLOW_PRINT_CLEAR: 32,
    SET_DIMENSION: 19,
    SET_QUANTITY: 21,
    GET_PRINT_STATUS: 163
});

function sleep(ms) {
    const wakeUpTime = Date.now() + ms;
    while (Date.now() < wakeUpTime) {}
}

function bufToString (buf) {
    return new TextDecoder().decode(buf);
}

function bufToHex(buf) {
    let arr = [];

    if (buf instanceof DataView) {
        for (let i = 0; i < buf.byteLength; i++) {
            arr.push(buf.getUint8(i));
        }
    } else if (buf instanceof Uint8Array) {
        arr = Array.from(buf);
    }

    return arr.map(
        (i) => i.toString(16).padStart(2, "0").toUpperCase()
    ).join(" ");
}


function countBitsOfBytes(data) {
    let n = 0;
    for (let i = 0; i < data.length; i++) {
        n += data[i].toString(2).split('1').length - 1;
    }
    return n;
}


class NiimbotPacket {
    constructor(type, data) {
        this.type = type;
        this.data = data;
    }

    static fromBytes(pkt) {
        if (pkt[0] !== 0x55 || pkt[1] !== 0x55) {
            throw new Error("Invalid packet start");
        }
        if (pkt[pkt.length - 2] !== 0xaa || pkt[pkt.length - 1] !== 0xaa) {
            throw new Error("Invalid packet end");
        }

        const type = pkt[2];
        const len = pkt[3];
        const data = pkt.slice(4, 4 + len);

        let checksum = type ^ len;
        for (let i = 0; i < data.length; i++) {
            checksum ^= data[i];
        }
        if (checksum !== pkt[pkt.length - 3]) {
            throw new Error("Invalid checksum");
        }

        return new NiimbotPacket(type, data);
    }

    toBytes() {
        let checksum = this.type ^ this.data.length;
        for (let i = 0; i < this.data.length; i++) {
            checksum ^= this.data[i];
        }
        const pkt = new Uint8Array(7 + this.data.length);
        pkt[0] = 0x55;
        pkt[1] = 0x55;
        pkt[2] = this.type;
        pkt[3] = this.data.length;
        pkt.set(this.data, 4);
        pkt[4 + this.data.length] = checksum;
        pkt[5 + this.data.length] = 0xaa;
        pkt[6 + this.data.length] = 0xaa;

        return pkt;
    }

    toString() {
        return `<NiimbotPacket type=${this.type} data=${Array.from(this.data)}>`;
    }
}

class NiimbotD110 {

    constructor(_onPacket, _onDisconnect, _logger) {
        this.channel = null;
        this.gattServer = null;
        this.onPacket = _onPacket;
        this.onDisconnect = _onDisconnect;
        this.logger = _logger;
    }

    isConnected() {
        return this.channel != null;
    }

    disconnect = () => {
        if (this.gattServer !== null) {
            this.gattServer.disconnect();
            this.gattServer = null;
            this.channel = null;
        }
    };

    responder() {
        return new Promise((resolve) => {
            const handler = (event) => {
                this.channel.removeEventListener('characteristicvaluechanged', handler);
                const value = event.target.value;
                const responseValue = new Uint8Array(value.buffer);
                resolve(responseValue);
            };
            this.channel.addEventListener('characteristicvaluechanged', handler);
        });
    }

    connect = async () => {
        const options = {
            filters: [
                { namePrefix: "B" },
                { namePrefix: "D" },
                { services: [SERVICE_UUID] }
            ]
        };
        const device = await navigator.bluetooth.requestDevice(options);

        if (device.gatt === undefined) {
            throw new Error("Packet response command is not defined");
        }

        const disconnectListener = () => {
            this.gattServer = null;
            this.channel = null;
            device.removeEventListener('gattserverdisconnected', disconnectListener);
            this.onDisconnect();
        }

        device.addEventListener('gattserverdisconnected', disconnectListener);

        const _gattServer = await device.gatt.connect();

        const service = await _gattServer.getPrimaryService(SERVICE_UUID);

        const _channel = await service.getCharacteristic(CHARACTERISTIC_UUID);
        const _channel2 = await service.getCharacteristic(CHARACTERISTIC_UUID);

        _channel.addEventListener('characteristicvaluechanged', (event) => {
            this.onPacket(event.target.value);
        });

        await _channel.startNotifications();

        this.gattServer = _gattServer;
        this.channel = _channel;
        this.channelRead = _channel2;
    };

    sendRaw(bytes) {
        if (this.channel != null) {
            this.channel.writeValueWithoutResponse(bytes);
        }
    }

    async transceive(reqcode, data, respoffset=1) {
        if (this.channel != null) {
            const respcode = respoffset + reqcode;
            const packet = new NiimbotPacket(reqcode, data);

            const inp = packet.toBytes();
            this.channel.writeValueWithResponse(inp);
            for(var i=0; i<6; i++) {
                const resp = await this.responder();
                const respPacket = NiimbotPacket.fromBytes(resp);
                switch(respPacket.type) {
                    case respcode:
                        return respPacket;
                    case 219:
                        throw new Error('Value Error');
                    case 0:
                        throw Error('Not Implemented');
                    default:
                        this.logger(`!! Not expected response ${respPacket.type} (${respcode} expected, reqcode = ${reqcode})`);
                        continue;
                }
            }
        }
        else {
            throw new Error('Printer not connected!!');
        }
        throw new Error('Printer Response Error!!');
    }

    async getRfid() {
        const packet = await this.transceive(RequestCodeEnum.GET_RFID, [0x01]);
        const data = packet.data;

        if (data[0] == 0) {
            return null;
        }

        const uuid = data.slice(0, 8);
        var idx = 8;

        const barcode_len = data[idx];
        idx ++;
        const barcode = data.slice(idx, idx + barcode_len);

        idx += barcode_len;
        const serial_len = data[idx];
        idx ++;
        const serial = data.slice(idx, idx + serial_len);

        idx += serial_len;
        const total_len = (data[idx] << 8 ) + data[idx + 1];
        const used_len = (data[idx + 2] << 8 ) + data[idx + 3];
        const type_ = data[idx + 4];

        return {
            'uuid': uuid,
            'barcode': barcode,
            'serial': serial,
            'used_len': used_len,
            'total_len': total_len,
            'type': type_
        };
    }

    async heartbeat() {
        const packet = await this.transceive(RequestCodeEnum.HEARTBEAT, [0x01]);
        let closingstate = null;
        let powerlevel = null;
        let paperstate = null;
        let rfidreadstate = null;

        switch(packet.data.length) {
            case 20:
                paperstate = packet.data[18];
                rfidreadstate = packet.data[19];
            case 13:
                closingstate = packet.data[9];
                powerlevel = packet.data[10];
                paperstate = packet.data[11];
                rfidreadstate = packet.data[12];
            case 19:
                closingstate = packet.data[15];
                powerlevel = packet.data[16];
                paperstate = packet.data[17];
                rfidreadstate = packet.data[18];
            case 10:
                closingstate = packet.data[8];
                powerlevel = packet.data[9];
                rfidreadstate = packet.data[8];
            case 9:
                closingstate = packet.data[8];
        }

        return {
            'closingstate': closingstate,
            'powerlevel': powerlevel,
            'paperstate': paperstate,
            'rfidreadstate': rfidreadstate
        }
    }

    async setLabelType(n) {
        if (n <= n <= 3) {
            const packet = await this.transceive(RequestCodeEnum.SET_LABEL_TYPE, [n], 16);
            return Boolean(packet.data[0]);
        }
    }

    async setLabelDensity(n) {
        if (n <= n <= 3) {
            const packet = await this.transceive(RequestCodeEnum.SET_LABEL_DENSITY, [n], 16);
            return Boolean(packet.data[0]);
        }
    }

    async startPrint() {
        const packet = await this.transceive(RequestCodeEnum.START_PRINT, [1]);
        return Boolean(packet.data[0]);
    }

    async endPrint() {
        const packet = await this.transceive(RequestCodeEnum.END_PRINT, [1]);
        return Boolean(packet.data[0]);
    }

    async startPagePrint() {
        const packet = await this.transceive(RequestCodeEnum.START_PAGE_PRINT, [1]);
        return Boolean(packet.data[0]);
    }

    async endPagePrint() {
        const packet = await this.transceive(RequestCodeEnum.END_PAGE_PRINT, [1]);
        return Boolean(packet.data[0]);
    }

    async allowPrintClear() {
        const packet = await this.transceive(RequestCodeEnum.ALLOW_PRINT_CLEAR, [1], 16);
        return Boolean(packet.data[0]);
    }

    async setDimension(w, h) {
        const data = new Uint8Array(4);
        data[0] = (w >> 8) & 0xff;
        data[1] = w & 0xff;
        data[2] = (h >> 8) & 0xff;
        data[3] = h & 0xff;
        const packet = await this.transceive(RequestCodeEnum.SET_DIMENSION, data);
        return Boolean(packet.data[0]);
    }

    async setQuantity(n) {
        const data = new Uint8Array(2);
        data[0] = (n >> 8) & 0xff;
        data[1] = n & 0xff;
        const packet = await this.transceive(RequestCodeEnum.SET_QUANTITY, data);
        return Boolean(packet.data[0]);
    }

    async getPrintStatus() {
        const packet = await this.transceive(RequestCodeEnum.GET_PRINT_STATUS, [1], 16);
        const page = (packet.data[0] << 8) + packet.data[1];
        const progress1 = packet.data[2];
        const progress2 = packet.data[3];
        return {
            'page': page,
            'progress1': progress1,
            'progress2': progress2
        };
    }

    static naiveEncoder(imgData, width, height) {
        function createHeader(x, counts) {
            const header = new Uint8Array(6);
            header[0] = (x >> 8) & 0xFF; // High byte of x
            header[1] = x & 0xFF; // Low byte of x
            header[2] = counts[0];
            header[3] = counts[1];
            header[4] = counts[2];
            header[5] = 1; // Fixed value 1
            return header;
        }

        function* generatePackets() {
            for (let x = 0; x < height; x++) {
                const lineData = imgData.slice(x * 12, (x + 1) * 12);
                const counts = [];
                for (let i = 0; i < 3; i++) {
                    counts.push(countBitsOfBytes(lineData.slice(i * 4, (i + 1) * 4)));
                }

                const header = createHeader(x, counts);
                const pkt = new NiimbotPacket(0x85, new Uint8Array([...header, ...lineData]));
                yield pkt;
            }
        }

        return generatePackets();
    }

    // D110: tape-width = 96px (15mm)
    static encodeTextImage(text, width, height, fontSize=40) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Fill the canvas with white color
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);


        if (canvas.width < canvas.height) {
            // Rotate the canvas 90 degrees
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(Math.PI / 2);
            ctx.translate(-canvas.height / 2, -canvas.width / 2);
        }

        // Set text properties
        ctx.fillStyle = 'black';
        ctx.font = `${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (text == '') {
            text = new Date(Date.now()).toLocaleDateString();
        }
        // Draw the text in the center of the canvas
        if (canvas.width > canvas.height) {
            ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        }
        else {
            ctx.fillText(text, canvas.height / 2, canvas.width / 2);
        }

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Convert image data to binary (0 or 1) data
        const binaryData = new Uint8Array(imageData.width * imageData.height / 8);
        for (let i = 0; i < data.length; i += 4) {
            const grayscale = (data[i] + data[i + 1] + data[i + 2]) / 3;
            const index = Math.floor(i / 32);
            const bit = 7 - ((i / 4) % 8);
            if (grayscale < 128) {
                binaryData[index] |= (1 << bit);
            }
        }

        // Use naiveEncoder to get the encoded packets
        return NiimbotD110.naiveEncoder(binaryData, canvas.width, canvas.height);
    }

    async printText(label) {

        //const rfid = await this.getRfid();
        //this.logger(JSON.stringify(rfid));

        const quantity = 1;

        this.logger('** setLabelType');
        await this.setLabelType(1);
        this.logger('** setLabelDensity');
        await this.setLabelDensity(2);
        this.logger('** startPrint');
        await this.startPrint();
        this.logger('** allowPrintClear');
        await this.allowPrintClear();
        this.logger('** startPagePrint');
        await this.startPagePrint();
        this.logger('** setDimension');
        await this.setDimension(232, 96);
        this.logger('** setQuantity');
        await this.setQuantity(quantity);

        var packets = NiimbotD110.encodeTextImage(label, 96, 232);
        
        this.logger('** sending image data');
        for(const p of packets) {
            //this.logger(`>> ${bufToHex(p.toBytes())}`);
            await this.sendRaw(p.toBytes());
            sleep(10);
        }

        this.logger('** endPagePrint');
        await this.endPagePrint();

        var stat = await this.getPrintStatus();
        var counter = 0;
        while(stat.page != quantity && counter < 50) {
            sleep(100);
            stat = await this.getPrintStatus();
            counter++;
        }
        await this.endPrint();
    }

}