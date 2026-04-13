(() => {
    const connectButton = document.querySelector('.connect');
    const disconnectButton = document.querySelector('.disconnect');
    const logArea = document.querySelector('.logger');
    const sendHexButton = document.querySelector('.send-hex');
    const hexInput = document.querySelector('.hex-command');
    const printTextButton = document.querySelector('.print-text');
    const textInput = document.querySelector('.text-to-print');

    const updateControls = (connected) => {
        if (connected) {
            connectButton.setAttribute("disabled", "");
            disconnectButton.removeAttribute("disabled");
            hexInput.removeAttribute("disabled");
            sendHexButton.removeAttribute("disabled");
            textInput.removeAttribute("disabled");
            printTextButton.removeAttribute("disabled");
        } else {
            disconnectButton.setAttribute("disabled", "");
            connectButton.removeAttribute("disabled");
            hexInput.setAttribute("disabled", "");
            sendHexButton.setAttribute("disabled", "");
            textInput.setAttribute("disabled", "");
            printTextButton.setAttribute("disabled", "");
        }
    }

    const logger = (text) => {
        console.log(text);
        logArea.innerText += text + "\n";
        logArea.scrollTop = logArea.scrollHeight;
    };

    const onDisconnect = () => {
        updateControls(false);
        logger("Disconnected");
    };

    const onPacket = (dw) => {
        logger(`<< ${bufToHex(dw)}`);
        //logger(`<S ${bufToString(dw)}`);
    };


    myPrinter = new NiimbotD110(onPacket, onDisconnect, logger);

    connectButton.onclick = async () => {
        connectButton.setAttribute("disabled", "");

        try {
            await myPrinter.connect();
            logger("Connected");
        } catch (e) {
            alert(e);
        }
        updateControls(myPrinter.isConnected());
    };

    disconnectButton.onclick = async () => {
        myPrinter.disconnect();
    };

    const bufToHex = (buf) => {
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

    const sendHex = async () => {
        if (!myPrinter.isConnected()) {
            return
        }

        const value = document.querySelector('.hex-command').value;

        if (!value) {
            return;
        }

        const match = value.match(/[\da-f]{2}/gi);

        if (!match) {
            return;
        }

        const bytes = new Uint8Array(match.map((h) => {
            return parseInt(h, 16)
        }));

        logger(`>> ${bufToHex(bytes)}`);
        await myPrinter.sendRaw(bytes);
    };

    hexInput.addEventListener("keypress", async (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            await sendHex();
        }
    });

    sendHexButton.onclick = async () => {
        await sendHex();
    };


    printTextButton.onclick = async () => {
        myPrinter.printText(textInput.value);
    };


})()