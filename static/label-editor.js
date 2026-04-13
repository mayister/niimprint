(() => {
    // --- Constants ---
    const MM_PER_INCH = 25.4;

    // Barcode (EAN-13) → Cartridge info mapping
    // name: cartridge model name
    // w: tape width (mm), h: printable length (mm)
    // count: number of labels per cartridge
    // cable labels: cable=true, foldAt (mm), tailLen (mm), tailWidth (mm)
    const CARTRIDGE_DB = {
        // === D-series (D11/D110/D101) - Standard labels ===
        '6972842743558': { name: 'T12*22-260',           w: 12,   h: 22,  count: 260 },
        '6972842747594': { name: '12*30-210 WHITE-HW',   w: 12,   h: 30,  count: 210 },
        '6972842743572': { name: 'T12*40-160',           w: 12,   h: 40,  count: 160 },
        '6972842743589': { name: 'T15*30-210',           w: 15,   h: 30,  count: 210 },
        '6972842743596': { name: 'T15*50-130',           w: 15,   h: 50,  count: 130 },
        '6972842743725': { name: 'TT14*30-195',          w: 14,   h: 30,  count: 195 },
        '6972842743831': { name: 'TT14*40-160',          w: 14,   h: 40,  count: 160 },
        '6975746630696': { name: 'T14*28-220',           w: 14,   h: 28,  count: 220 },
        '6975746632522': { name: 'T25*50-130',           w: 25,   h: 50,  count: 130 },

        // === D-series - Cable labels (12.5mm, fold at center, half-width tail) ===
        '6972842747624': { name: 'T12.5*74+35-60',       w: 12.5, h: 74,  count: 60,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },
        '6972842743787': { name: 'T12.5*109-65 WHITE',   w: 12.5, h: 74,  count: 65,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },
        '6972842743794': { name: 'T12.5*74+35-65 BLUE',  w: 12.5, h: 74,  count: 65,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },
        '6972842743800': { name: 'T12.5*74+35-65 GREEN', w: 12.5, h: 74,  count: 65,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },
        '6972842743817': { name: 'T12.5*74+35-65 RED',   w: 12.5, h: 74,  count: 65,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },
        '6975746637701': { name: 'T12.5*74+35-65 YELLOW',w: 12.5, h: 74,  count: 65,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },
        '6971501227095': { name: 'T12.5*109-65 WHITE',   w: 12.5, h: 74,  count: 65,
                           cable: true, foldAt: 37, tailLen: 35, tailWidth: 6.25 },

        // === B-series (B1/B21/B3S) - Standard labels ===
        '6971501227941': { name: 'T50*30-230',           w: 50,   h: 30,  count: 230 },
        '6971501227910': { name: 'T50*15-460',           w: 50,   h: 15,  count: 460 },
        '6975746630979': { name: 'T30*15-460',           w: 30,   h: 15,  count: 460 },
        '6975746630467': { name: 'T50*50-150 ROUND',     w: 50,   h: 50,  count: 150 },
        '6975746634540': { name: 'T40*70-110',           w: 40,   h: 70,  count: 110 },
        '6971501227743': { name: 'T40*20-320',           w: 40,   h: 20,  count: 320 },
        '6971501227699': { name: 'T30*20-320',           w: 30,   h: 20,  count: 320 },
        '6975746633802': { name: 'T42*21-205',           w: 42,   h: 21,  count: 205 },
        '6971501227736': { name: 'T40*15-460',           w: 40,   h: 15,  count: 460 },
        '6975746633574': { name: 'T40*40-180',           w: 40,   h: 40,  count: 180 },
        '6971501220607': { name: 'T50*80-95',            w: 50,   h: 80,  count: 95  },
        '6975746638852': { name: 'T70*40-180',           w: 70,   h: 40,  count: 180 },
        '6971501221871': { name: 'T30*70-100 JEWELRY',   w: 30,   h: 70,  count: 100 },
        '6975746632805': { name: 'TT40*30-230 CLEAR',    w: 40,   h: 30,  count: 230 },
        '6975746634397': { name: 'TT50*50-150 CLEAR RND',w: 50,   h: 50,  count: 150 },
        '6975746634410': { name: 'TT40*60-125 CLEAR',    w: 40,   h: 60,  count: 125 },
        '6975746634373': { name: 'TT50*80-95 CLEAR',     w: 50,   h: 80,  count: 95  },
        '6975746630238': { name: 'TT40*20-320 CLEAR',    w: 40,   h: 20,  count: 320 },
        '6975746633734': { name: 'T31*31-210 CLEAR RND', w: 31,   h: 31,  count: 210 },

        // === B-series - Cable labels ===
        '6972842740700': { name: 'T25*76-200 CABLE WHITE',  w: 25, h: 76, count: 200, cable: true, foldAt: 38, tailLen: 38, tailWidth: 12.5 },
        '6975746630665': { name: 'T25*76-200 CABLE BLUE',   w: 25, h: 76, count: 200, cable: true, foldAt: 38, tailLen: 38, tailWidth: 12.5 },
        '6975746630658': { name: 'T25*76-200 CABLE GREEN',  w: 25, h: 76, count: 200, cable: true, foldAt: 38, tailLen: 38, tailWidth: 12.5 },
        '6975746630672': { name: 'T25*76-200 CABLE YELLOW', w: 25, h: 76, count: 200, cable: true, foldAt: 38, tailLen: 38, tailWidth: 12.5 },
        '6975746630641': { name: 'T25*76-200 CABLE RED',    w: 25, h: 76, count: 200, cable: true, foldAt: 38, tailLen: 38, tailWidth: 12.5 },
    };

    // --- State ---
    let printer = null;
    let elements = [];
    let selectedId = null;
    let dragState = null; // { id, startX, startY, elemStartX, elemStartY }
    let resizeState = null; // { id, handle, startX, startY, origW, origH, origX, origY }
    let currentCartridge = null; // CARTRIDGE_DB entry for current cartridge
    let nextId = 1;

    // Label dimensions in pixels (landscape: width=length, height=tape width)
    // Editor works in landscape orientation for natural horizontal text editing.
    // On print, the image is rotated to match the printer's scan direction.
    let labelWidthPx = 192;
    let labelHeightPx = 96;
    let canvasScale = 3; // display scale factor

    // --- DOM refs ---
    const canvas = document.getElementById('label-canvas');
    const ctx = canvas.getContext('2d');
    const previewCanvas = document.getElementById('preview-canvas');
    const previewCtx = previewCanvas.getContext('2d');

    const btnConnect = document.getElementById('btn-connect');
    const btnDisconnect = document.getElementById('btn-disconnect');
    const btnReadRfid = document.getElementById('btn-read-rfid');
    const btnAddText = document.getElementById('btn-add-text');
    const btnAddImage = document.getElementById('btn-add-image');
    const btnDeleteElement = document.getElementById('btn-delete-element');
    const btnClearAll = document.getElementById('btn-clear-all');
    const btnPreview = document.getElementById('btn-preview');
    const btnPrint = document.getElementById('btn-print');
    const imageUpload = document.getElementById('image-upload');
    const labelPreset = document.getElementById('label-preset');
    const printerDpi = document.getElementById('printer-dpi');
    const customSizeGroup = document.getElementById('custom-size-group');
    const customWidthMm = document.getElementById('custom-width-mm');
    const customHeightMm = document.getElementById('custom-height-mm');
    const labelPxInfo = document.getElementById('label-px-info');
    const connectionStatus = document.getElementById('connection-status');
    const cartridgeInfo = document.getElementById('cartridge-info');
    const propsContent = document.getElementById('props-content');
    const elementsList = document.getElementById('elements-list');
    const printLog = document.getElementById('print-log');

    // --- Utility ---
    function mmToPx(mm, dpi) {
        return Math.round(mm / MM_PER_INCH * dpi);
    }

    function generateId() {
        return nextId++;
    }

    // --- Label size ---
    function updateLabelSize() {
        const dpi = parseInt(printerDpi.value);
        const preset = labelPreset.value;

        // Preset format: "tapeWidth x length" in mm
        // Editor is landscape: canvas width = length, canvas height = tape width
        let tapeWidthMm, lengthMm;
        if (preset === 'custom') {
            customSizeGroup.style.display = '';
            customSizeGroup.style.setProperty('display', 'flex', 'important');
            tapeWidthMm = parseFloat(customWidthMm.value) || 15;
            lengthMm = parseFloat(customHeightMm.value) || 30;
        } else {
            customSizeGroup.style.setProperty('display', 'none', 'important');
            [tapeWidthMm, lengthMm] = preset.split('x').map(Number);
        }
        // Landscape: width = length direction, height = tape width
        labelWidthPx = mmToPx(lengthMm, dpi);
        labelHeightPx = mmToPx(tapeWidthMm, dpi);

        // Match preset to a cable label in CARTRIDGE_DB (if not already set by RFID)
        if (!currentCartridge || currentCartridge.w !== tapeWidthMm || currentCartridge.h !== lengthMm) {
            const match = Object.values(CARTRIDGE_DB).find(
                c => c.w === tapeWidthMm && c.h === lengthMm
            );
            currentCartridge = (match && match.cable) ? match : null;
        }

        labelPxInfo.textContent = `${labelWidthPx} x ${labelHeightPx} px (landscape)`;
        updateCanvasScale();
        render();
    }

    function updateCanvasScale() {
        const container = document.getElementById('canvas-container');
        const maxH = 300;
        // Landscape canvas: width is longer, so prioritize fitting width
        const scaleByWidth = Math.floor((container.clientWidth - 40) / labelWidthPx);
        const scaleByHeight = Math.floor(maxH / labelHeightPx);
        canvasScale = Math.max(1, Math.min(scaleByWidth, scaleByHeight, 5));
    }

    labelPreset.addEventListener('change', updateLabelSize);
    printerDpi.addEventListener('change', updateLabelSize);
    customWidthMm.addEventListener('input', updateLabelSize);
    customHeightMm.addEventListener('input', updateLabelSize);

    // --- Printer connection ---
    function logPrint(msg) {
        printLog.style.display = 'block';
        printLog.textContent += msg + '\n';
        printLog.scrollTop = printLog.scrollHeight;
    }

    const onPacket = (dw) => {
        // silent
    };

    const onDisconnect = () => {
        updateConnectionUI(false);
        connectionStatus.textContent = 'Disconnected';
        connectionStatus.className = 'badge bg-secondary';
    };

    printer = new NiimbotD110(onPacket, onDisconnect, logPrint);

    btnConnect.onclick = async () => {
        btnConnect.disabled = true;
        try {
            await printer.connect();
            updateConnectionUI(true);
            connectionStatus.textContent = 'Connected';
            connectionStatus.className = 'badge bg-success';
        } catch (e) {
            alert('Connection failed: ' + e.message);
            btnConnect.disabled = false;
        }
    };

    btnDisconnect.onclick = () => {
        printer.disconnect();
    };

    function updateConnectionUI(connected) {
        btnConnect.disabled = connected;
        btnDisconnect.disabled = !connected;
        btnReadRfid.disabled = !connected;
        btnPrint.disabled = !connected;
    }

    // --- RFID / Cartridge ---
    btnReadRfid.onclick = async () => {
        try {
            const rfid = await printer.getRfid();
            if (!rfid) {
                cartridgeInfo.textContent = 'No cartridge detected';
                return;
            }

            const barcodeStr = new TextDecoder().decode(rfid.barcode);
            const serialStr = new TextDecoder().decode(rfid.serial);
            const uuidHex = Array.from(rfid.uuid).map(b => b.toString(16).padStart(2, '0')).join('');
            const remaining = rfid.total_len - rfid.used_len;

            const cartridge = CARTRIDGE_DB[barcodeStr];
            currentCartridge = cartridge || null;

            if (cartridge) {
                let sizeBadge;
                if (cartridge.cable) {
                    sizeBadge =
                        `<span class="badge bg-dark me-1">${cartridge.w}x${cartridge.h}mm print</span>` +
                        `<span class="badge bg-dark me-1">+${cartridge.tailLen}mm tape (${cartridge.tailWidth}mm wide)</span>`;
                } else {
                    sizeBadge = `<span class="badge bg-dark me-1">${cartridge.w}x${cartridge.h}mm</span>`;
                }
                cartridgeInfo.innerHTML =
                    `<span class="badge bg-success me-1">${cartridge.name}</span>` +
                    sizeBadge +
                    `<span class="badge bg-dark">Remaining: ${remaining}/${rfid.total_len}</span>`;

                // Auto-select label size
                const presetVal = `${cartridge.w}x${cartridge.h}`;
                const option = labelPreset.querySelector(`option[value="${presetVal}"]`);
                if (option) {
                    labelPreset.value = presetVal;
                } else {
                    labelPreset.value = 'custom';
                    customWidthMm.value = cartridge.w;
                    customHeightMm.value = cartridge.h;
                }
                updateLabelSize();
                const tailInfo = cartridge.cable ? ` + ${cartridge.tailLen}mm tape` : '';
                logPrint(`Cartridge detected: ${cartridge.name} (${cartridge.w}x${cartridge.h}mm print${tailInfo})`);
            } else {
                cartridgeInfo.innerHTML =
                    `<span class="badge bg-warning text-dark me-1">Unknown: ${barcodeStr}</span>` +
                    `<span class="badge bg-dark me-1">Type: ${rfid.type}</span>` +
                    `<span class="badge bg-dark">Remaining: ${remaining}/${rfid.total_len}</span>`;
                logPrint(`Unknown cartridge barcode: ${barcodeStr}`);
                logPrint(`Please add this barcode to CARTRIDGE_DB with the correct label size.`);
            }

            logPrint(`RFID UUID: ${uuidHex}`);
            logPrint(`RFID Barcode: ${barcodeStr}, Serial: ${serialStr}`);
            logPrint(`RFID Type: ${rfid.type}, Total: ${rfid.total_len}, Used: ${rfid.used_len}`);
        } catch (e) {
            cartridgeInfo.textContent = 'Read failed: ' + e.message;
        }
    };

    // --- Element model ---
    function addTextElement(text = 'Text', fontSize = 20, x = 10, y = null) {
        const id = generateId();
        if (y === null) y = Math.round((labelHeightPx - fontSize) / 2);
        elements.push({
            id, type: 'text', text, x, y,
            fontSize, fontFamily: 'Arial', bold: false, italic: false,
            align: 'left', color: '#000000',
            maxWidth: 0 // 0 = no limit
        });
        selectedId = id;
        render();
        updatePropsPanel();
        updateElementsList();
        return id;
    }

    function addImageElement(imgData, naturalW, naturalH) {
        const id = generateId();
        // Fit into label
        let w = naturalW;
        let h = naturalH;
        const maxW = labelWidthPx - 4;
        const maxH = labelHeightPx - 4;
        if (w > maxW || h > maxH) {
            const scale = Math.min(maxW / w, maxH / h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
        }
        elements.push({
            id, type: 'image', imgData, x: 2, y: 2,
            width: w, height: h,
            naturalWidth: naturalW, naturalHeight: naturalH
        });
        selectedId = id;
        render();
        updatePropsPanel();
        updateElementsList();
        return id;
    }

    function getElement(id) {
        return elements.find(e => e.id === id);
    }

    function deleteElement(id) {
        elements = elements.filter(e => e.id !== id);
        if (selectedId === id) selectedId = null;
        render();
        updatePropsPanel();
        updateElementsList();
    }

    // --- Rendering ---
    function render() {
        // Extra width for cable label tail visualization
        let displayWidthPx = labelWidthPx;
        if (currentCartridge && currentCartridge.cable) {
            const dpi = parseInt(printerDpi.value);
            displayWidthPx += mmToPx(currentCartridge.tailLen, dpi);
        }

        canvas.width = displayWidthPx * canvasScale;
        canvas.height = labelHeightPx * canvasScale;
        canvas.style.width = (displayWidthPx * canvasScale) + 'px';
        canvas.style.height = (labelHeightPx * canvasScale) + 'px';

        ctx.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
        ctx.imageSmoothingEnabled = false;

        // White background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, labelWidthPx, labelHeightPx);

        // Cable label guides (behind elements)
        if (currentCartridge && currentCartridge.cable) {
            const dpi = parseInt(printerDpi.value);
            const foldPx = mmToPx(currentCartridge.foldAt, dpi);
            const tailLenPx = mmToPx(currentCartridge.tailLen, dpi);
            const tailWidthPx = mmToPx(currentCartridge.tailWidth, dpi);
            const tailYOffset = Math.round((labelHeightPx - tailWidthPx) / 2);

            // Tail area (grey, right side, half width, centered)
            ctx.fillStyle = '#e0e0e0';
            ctx.fillRect(labelWidthPx, tailYOffset, tailLenPx, tailWidthPx);

            // Tail outline
            ctx.strokeStyle = '#aaaaaa';
            ctx.lineWidth = 1 / canvasScale;
            ctx.setLineDash([]);
            ctx.strokeRect(labelWidthPx, tailYOffset, tailLenPx, tailWidthPx);

            // "TAPE" label on tail
            ctx.fillStyle = '#999999';
            ctx.font = `${Math.max(8, Math.round(tailWidthPx * 0.4))}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('TAPE', labelWidthPx + tailLenPx / 2, tailYOffset + tailWidthPx / 2);

            // Fold line (dashed, at center of print area)
            ctx.strokeStyle = '#ff6b6b';
            ctx.lineWidth = 1 / canvasScale;
            ctx.setLineDash([4 / canvasScale, 4 / canvasScale]);
            ctx.beginPath();
            ctx.moveTo(foldPx, 0);
            ctx.lineTo(foldPx, labelHeightPx);
            ctx.stroke();
            ctx.setLineDash([]);

            // Fold label
            ctx.fillStyle = '#ff6b6b';
            ctx.font = `${Math.max(7, Math.round(9))}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText('FOLD', foldPx, 1);
        }

        // Draw elements
        for (const el of elements) {
            if (el.type === 'text') {
                renderTextElement(ctx, el);
            } else if (el.type === 'image') {
                renderImageElement(ctx, el);
            }
        }

        // Selection indicator
        if (selectedId !== null) {
            const el = getElement(selectedId);
            if (el) {
                const bounds = getElementBounds(el);
                ctx.strokeStyle = '#0d6efd';
                ctx.lineWidth = 1 / canvasScale;
                ctx.setLineDash([3 / canvasScale, 3 / canvasScale]);
                ctx.strokeRect(bounds.x - 1, bounds.y - 1, bounds.w + 2, bounds.h + 2);
                ctx.setLineDash([]);

                // Resize handle (bottom-right)
                const handleSize = 6 / canvasScale;
                ctx.fillStyle = '#0d6efd';
                ctx.fillRect(
                    bounds.x + bounds.w - handleSize / 2,
                    bounds.y + bounds.h - handleSize / 2,
                    handleSize, handleSize
                );
            }
        }
    }

    function renderTextElement(context, el, scale = 1) {
        const style = `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}`;
        context.font = `${style}${el.fontSize * scale}px ${el.fontFamily}`;
        context.fillStyle = el.color;
        context.textBaseline = 'top';
        context.textAlign = el.align;

        let textX = el.x * scale;
        if (el.align === 'center') {
            textX = (el.x + (el.maxWidth || labelWidthPx - el.x) / 2) * scale;
        } else if (el.align === 'right') {
            textX = (el.x + (el.maxWidth || labelWidthPx - el.x)) * scale;
        }

        const lines = el.text.split('\n');
        let yOff = 0;
        for (const line of lines) {
            if (el.maxWidth > 0) {
                context.fillText(line, textX, (el.y + yOff) * scale, el.maxWidth * scale);
            } else {
                context.fillText(line, textX, (el.y + yOff) * scale);
            }
            yOff += el.fontSize * 1.2;
        }
    }

    function renderImageElement(context, el, scale = 1) {
        const img = new Image();
        img.src = el.imgData;
        // Draw synchronously since the image data is a data URL (already loaded)
        context.drawImage(img, el.x * scale, el.y * scale, el.width * scale, el.height * scale);
    }

    function getElementBounds(el) {
        if (el.type === 'text') {
            const style = `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}`;
            ctx.font = `${style}${el.fontSize}px ${el.fontFamily}`;
            const lines = el.text.split('\n');
            let maxW = 0;
            for (const line of lines) {
                const m = ctx.measureText(line);
                if (m.width > maxW) maxW = m.width;
            }
            if (el.maxWidth > 0 && maxW > el.maxWidth) maxW = el.maxWidth;
            const h = lines.length * el.fontSize * 1.2;
            return { x: el.x, y: el.y, w: Math.ceil(maxW), h: Math.ceil(h) };
        } else if (el.type === 'image') {
            return { x: el.x, y: el.y, w: el.width, h: el.height };
        }
        return { x: 0, y: 0, w: 0, h: 0 };
    }

    // --- Canvas interaction ---
    function canvasToLabel(e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: Math.round((e.clientX - rect.left) / canvasScale),
            y: Math.round((e.clientY - rect.top) / canvasScale)
        };
    }

    function hitTest(lx, ly) {
        // Test in reverse order (top-most first)
        for (let i = elements.length - 1; i >= 0; i--) {
            const el = elements[i];
            const b = getElementBounds(el);
            if (lx >= b.x - 2 && lx <= b.x + b.w + 2 && ly >= b.y - 2 && ly <= b.y + b.h + 2) {
                return el.id;
            }
        }
        return null;
    }

    function isOnResizeHandle(lx, ly) {
        if (selectedId === null) return false;
        const el = getElement(selectedId);
        if (!el) return false;
        const b = getElementBounds(el);
        const hs = 6 / canvasScale + 2;
        return (lx >= b.x + b.w - hs && lx <= b.x + b.w + hs &&
                ly >= b.y + b.h - hs && ly <= b.y + b.h + hs);
    }

    canvas.addEventListener('mousedown', (e) => {
        const pos = canvasToLabel(e);
        if (isOnResizeHandle(pos.x, pos.y)) {
            const el = getElement(selectedId);
            const b = getElementBounds(el);
            resizeState = {
                id: selectedId,
                startX: pos.x, startY: pos.y,
                origW: el.type === 'image' ? el.width : (el.maxWidth || b.w),
                origH: el.type === 'image' ? el.height : el.fontSize,
                origX: el.x, origY: el.y
            };
            return;
        }

        const hitId = hitTest(pos.x, pos.y);
        if (hitId !== null) {
            selectedId = hitId;
            const el = getElement(hitId);
            dragState = {
                id: hitId,
                startX: pos.x, startY: pos.y,
                elemStartX: el.x, elemStartY: el.y
            };
        } else {
            selectedId = null;
        }
        render();
        updatePropsPanel();
        updateElementsList();
    });

    canvas.addEventListener('mousemove', (e) => {
        const pos = canvasToLabel(e);
        if (dragState) {
            const el = getElement(dragState.id);
            if (el) {
                el.x = Math.max(0, dragState.elemStartX + (pos.x - dragState.startX));
                el.y = Math.max(0, dragState.elemStartY + (pos.y - dragState.startY));
                render();
            }
        } else if (resizeState) {
            const el = getElement(resizeState.id);
            if (el) {
                const dx = pos.x - resizeState.startX;
                const dy = pos.y - resizeState.startY;
                if (el.type === 'image') {
                    const newW = Math.max(4, resizeState.origW + dx);
                    const aspect = el.naturalHeight / el.naturalWidth;
                    el.width = newW;
                    el.height = Math.round(newW * aspect);
                } else if (el.type === 'text') {
                    el.fontSize = Math.max(6, Math.round(resizeState.origH + dy * 0.5));
                }
                render();
            }
        } else {
            // Update cursor
            if (isOnResizeHandle(pos.x, pos.y)) {
                canvas.style.cursor = 'nwse-resize';
            } else if (hitTest(pos.x, pos.y)) {
                canvas.style.cursor = 'move';
            } else {
                canvas.style.cursor = 'crosshair';
            }
        }
    });

    canvas.addEventListener('mouseup', () => {
        if (dragState || resizeState) {
            updatePropsPanel();
        }
        dragState = null;
        resizeState = null;
    });

    canvas.addEventListener('mouseleave', () => {
        dragState = null;
        resizeState = null;
    });

    // Double-click to edit text
    canvas.addEventListener('dblclick', (e) => {
        const pos = canvasToLabel(e);
        const hitId = hitTest(pos.x, pos.y);
        if (hitId) {
            const el = getElement(hitId);
            if (el && el.type === 'text') {
                selectedId = hitId;
                render();
                updatePropsPanel();
                updateElementsList();
                // Focus the text input in properties
                setTimeout(() => {
                    const ta = document.getElementById('prop-text');
                    if (ta) ta.focus();
                }, 50);
            }
        }
    });

    // --- Toolbar ---
    btnAddText.onclick = () => addTextElement();
    btnAddImage.onclick = () => imageUpload.click();
    btnDeleteElement.onclick = () => {
        if (selectedId !== null) deleteElement(selectedId);
    };
    btnClearAll.onclick = () => {
        if (elements.length === 0) return;
        if (confirm('Clear all elements?')) {
            elements = [];
            selectedId = null;
            render();
            updatePropsPanel();
            updateElementsList();
        }
    };

    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                addImageElement(ev.target.result, img.naturalWidth, img.naturalHeight);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
        imageUpload.value = '';
    });

    // --- Properties panel ---
    function updatePropsPanel() {
        btnDeleteElement.disabled = (selectedId === null);

        if (selectedId === null) {
            propsContent.innerHTML = '<p class="text-muted small mb-0">Select an element to edit its properties</p>';
            return;
        }

        const el = getElement(selectedId);
        if (!el) return;

        if (el.type === 'text') {
            propsContent.innerHTML = `
                <div class="prop-row">
                    <label>Text</label>
                    <textarea id="prop-text" class="form-control form-control-sm" rows="2">${escapeHtml(el.text)}</textarea>
                </div>
                <div class="prop-row">
                    <label>Font</label>
                    <select id="prop-font" class="form-select form-select-sm">
                        <option ${el.fontFamily === 'Arial' ? 'selected' : ''}>Arial</option>
                        <option ${el.fontFamily === 'Helvetica' ? 'selected' : ''}>Helvetica</option>
                        <option ${el.fontFamily === 'Verdana' ? 'selected' : ''}>Verdana</option>
                        <option ${el.fontFamily === 'Georgia' ? 'selected' : ''}>Georgia</option>
                        <option ${el.fontFamily === 'Times New Roman' ? 'selected' : ''}>Times New Roman</option>
                        <option ${el.fontFamily === 'Courier New' ? 'selected' : ''}>Courier New</option>
                        <option value="Malgun Gothic" ${el.fontFamily === 'Malgun Gothic' ? 'selected' : ''}>맑은 고딕</option>
                        <option value="Gulim" ${el.fontFamily === 'Gulim' ? 'selected' : ''}>굴림</option>
                        <option value="Batang" ${el.fontFamily === 'Batang' ? 'selected' : ''}>바탕</option>
                        <option value="Dotum" ${el.fontFamily === 'Dotum' ? 'selected' : ''}>돋움</option>
                    </select>
                </div>
                <div class="prop-row">
                    <label>Size</label>
                    <input id="prop-size" type="number" class="form-control form-control-sm" value="${el.fontSize}" min="6" max="200" style="width:70px">
                    <button id="prop-bold" class="btn btn-sm ${el.bold ? 'btn-light' : 'btn-outline-light'}" style="font-weight:bold">B</button>
                    <button id="prop-italic" class="btn btn-sm ${el.italic ? 'btn-light' : 'btn-outline-light'}" style="font-style:italic">I</button>
                </div>
                <div class="prop-row">
                    <label>Align</label>
                    <div class="btn-group btn-group-sm">
                        <button class="btn ${el.align === 'left' ? 'btn-light' : 'btn-outline-light'} prop-align" data-align="left">L</button>
                        <button class="btn ${el.align === 'center' ? 'btn-light' : 'btn-outline-light'} prop-align" data-align="center">C</button>
                        <button class="btn ${el.align === 'right' ? 'btn-light' : 'btn-outline-light'} prop-align" data-align="right">R</button>
                    </div>
                </div>
                <div class="prop-row">
                    <label>X</label>
                    <input id="prop-x" type="number" class="form-control form-control-sm" value="${el.x}" style="width:70px">
                    <label>Y</label>
                    <input id="prop-y" type="number" class="form-control form-control-sm" value="${el.y}" style="width:70px">
                </div>
            `;

            // Wire up events
            document.getElementById('prop-text').addEventListener('input', (e) => {
                el.text = e.target.value;
                render();
            });
            document.getElementById('prop-font').addEventListener('change', (e) => {
                el.fontFamily = e.target.value;
                render();
            });
            document.getElementById('prop-size').addEventListener('input', (e) => {
                el.fontSize = Math.max(6, parseInt(e.target.value) || 20);
                render();
            });
            document.getElementById('prop-bold').addEventListener('click', () => {
                el.bold = !el.bold;
                updatePropsPanel();
                render();
            });
            document.getElementById('prop-italic').addEventListener('click', () => {
                el.italic = !el.italic;
                updatePropsPanel();
                render();
            });
            document.querySelectorAll('.prop-align').forEach(btn => {
                btn.addEventListener('click', () => {
                    el.align = btn.dataset.align;
                    updatePropsPanel();
                    render();
                });
            });
            document.getElementById('prop-x').addEventListener('input', (e) => {
                el.x = parseInt(e.target.value) || 0;
                render();
            });
            document.getElementById('prop-y').addEventListener('input', (e) => {
                el.y = parseInt(e.target.value) || 0;
                render();
            });

        } else if (el.type === 'image') {
            propsContent.innerHTML = `
                <div class="prop-row">
                    <label>Width</label>
                    <input id="prop-w" type="number" class="form-control form-control-sm" value="${el.width}" min="1" style="width:70px">
                    <label>Height</label>
                    <input id="prop-h" type="number" class="form-control form-control-sm" value="${el.height}" min="1" style="width:70px">
                </div>
                <div class="prop-row">
                    <label>X</label>
                    <input id="prop-x" type="number" class="form-control form-control-sm" value="${el.x}" style="width:70px">
                    <label>Y</label>
                    <input id="prop-y" type="number" class="form-control form-control-sm" value="${el.y}" style="width:70px">
                </div>
                <div class="prop-row">
                    <label>Fit</label>
                    <button id="prop-fit-width" class="btn btn-outline-light btn-sm">Fit Width</button>
                    <button id="prop-fit-height" class="btn btn-outline-light btn-sm">Fit Height</button>
                    <button id="prop-fit-fill" class="btn btn-outline-light btn-sm">Fill</button>
                </div>
                <div class="prop-row">
                    <label class="small text-muted">Original: ${el.naturalWidth} x ${el.naturalHeight} px</label>
                </div>
            `;

            const lockAspect = (fromW) => {
                const aspect = el.naturalHeight / el.naturalWidth;
                if (fromW) {
                    el.height = Math.round(el.width * aspect);
                    const hInput = document.getElementById('prop-h');
                    if (hInput) hInput.value = el.height;
                } else {
                    el.width = Math.round(el.height / aspect);
                    const wInput = document.getElementById('prop-w');
                    if (wInput) wInput.value = el.width;
                }
            };

            document.getElementById('prop-w').addEventListener('input', (e) => {
                el.width = Math.max(1, parseInt(e.target.value) || 1);
                lockAspect(true);
                render();
            });
            document.getElementById('prop-h').addEventListener('input', (e) => {
                el.height = Math.max(1, parseInt(e.target.value) || 1);
                lockAspect(false);
                render();
            });
            document.getElementById('prop-x').addEventListener('input', (e) => {
                el.x = parseInt(e.target.value) || 0;
                render();
            });
            document.getElementById('prop-y').addEventListener('input', (e) => {
                el.y = parseInt(e.target.value) || 0;
                render();
            });
            document.getElementById('prop-fit-width').addEventListener('click', () => {
                el.width = labelWidthPx;
                lockAspect(true);
                el.x = 0;
                updatePropsPanel();
                render();
            });
            document.getElementById('prop-fit-height').addEventListener('click', () => {
                el.height = labelHeightPx;
                lockAspect(false);
                el.y = 0;
                updatePropsPanel();
                render();
            });
            document.getElementById('prop-fit-fill').addEventListener('click', () => {
                const aspect = el.naturalWidth / el.naturalHeight;
                const labelAspect = labelWidthPx / labelHeightPx;
                if (aspect > labelAspect) {
                    el.width = labelWidthPx;
                    el.height = Math.round(labelWidthPx / aspect);
                } else {
                    el.height = labelHeightPx;
                    el.width = Math.round(labelHeightPx * aspect);
                }
                el.x = Math.round((labelWidthPx - el.width) / 2);
                el.y = Math.round((labelHeightPx - el.height) / 2);
                updatePropsPanel();
                render();
            });
        }
    }

    function escapeHtml(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // --- Elements list ---
    function updateElementsList() {
        if (elements.length === 0) {
            elementsList.innerHTML = '<p class="text-muted mb-0 small">No elements</p>';
            return;
        }
        elementsList.innerHTML = elements.map(el => {
            const label = el.type === 'text'
                ? `T: "${el.text.length > 15 ? el.text.substring(0, 15) + '...' : el.text}"`
                : `IMG: ${el.width}x${el.height}`;
            const cls = el.id === selectedId ? 'element-item selected' : 'element-item';
            return `<div class="${cls}" data-id="${el.id}">${label}</div>`;
        }).join('');

        elementsList.querySelectorAll('.element-item').forEach(item => {
            item.addEventListener('click', () => {
                selectedId = parseInt(item.dataset.id);
                render();
                updatePropsPanel();
                updateElementsList();
            });
        });
    }

    // --- Preview (1-bit) ---
    function generatePrintCanvas() {
        // Render at actual pixel size (no scale) onto an offscreen canvas
        const offCanvas = document.createElement('canvas');
        offCanvas.width = labelWidthPx;
        offCanvas.height = labelHeightPx;
        const offCtx = offCanvas.getContext('2d');
        offCtx.imageSmoothingEnabled = false;

        // White background
        offCtx.fillStyle = '#ffffff';
        offCtx.fillRect(0, 0, labelWidthPx, labelHeightPx);

        // Draw all elements at 1:1
        for (const el of elements) {
            if (el.type === 'text') {
                renderTextElement(offCtx, el, 1);
            } else if (el.type === 'image') {
                renderImageElement(offCtx, el, 1);
            }
        }

        return offCanvas;
    }

    function canvasTo1Bit(srcCanvas) {
        const w = srcCanvas.width;
        const h = srcCanvas.height;
        const srcCtx = srcCanvas.getContext('2d');
        const imageData = srcCtx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const binaryData = new Uint8Array(w * h / 8);
        for (let i = 0; i < data.length; i += 4) {
            const grayscale = (data[i] + data[i + 1] + data[i + 2]) / 3;
            const pixelIndex = i / 4;
            const byteIndex = Math.floor(pixelIndex / 8);
            const bit = 7 - (pixelIndex % 8);
            if (grayscale < 128) {
                binaryData[byteIndex] |= (1 << bit);
            }
        }
        return { binaryData, width: w, height: h };
    }

    btnPreview.onclick = () => {
        const offCanvas = generatePrintCanvas();
        const { binaryData, width, height } = canvasTo1Bit(offCanvas);

        // Render 1-bit preview
        previewCanvas.width = width;
        previewCanvas.height = height;
        const pCtx = previewCtx;
        const imgData = pCtx.createImageData(width, height);
        for (let i = 0; i < width * height; i++) {
            const byteIndex = Math.floor(i / 8);
            const bit = 7 - (i % 8);
            const isBlack = (binaryData[byteIndex] >> bit) & 1;
            const offset = i * 4;
            const v = isBlack ? 0 : 255;
            imgData.data[offset] = v;
            imgData.data[offset + 1] = v;
            imgData.data[offset + 2] = v;
            imgData.data[offset + 3] = 255;
        }
        pCtx.putImageData(imgData, 0, 0);

        // Scale the preview canvas for visibility
        const maxPreviewWidth = 300;
        const scale = Math.min(maxPreviewWidth / width, 3);
        previewCanvas.style.width = Math.round(width * scale) + 'px';
        previewCanvas.style.height = Math.round(height * scale) + 'px';
    };

    // --- Printing ---
    function generalEncoder(binaryData, widthPx, heightPx) {
        // Generalized encoder that supports arbitrary width
        // Width must be multiple of 8
        const bytesPerLine = Math.ceil(widthPx / 8);

        function createHeader(x, lineData) {
            // Split line into 3 groups for bit counting
            const groupSize = Math.ceil(bytesPerLine / 3);
            const counts = [];
            for (let i = 0; i < 3; i++) {
                const start = i * groupSize;
                const end = Math.min(start + groupSize, bytesPerLine);
                const slice = lineData.slice(start, end);
                counts.push(countBitsOfBytes(slice));
            }
            const header = new Uint8Array(6);
            header[0] = (x >> 8) & 0xFF;
            header[1] = x & 0xFF;
            header[2] = counts[0];
            header[3] = counts[1];
            header[4] = counts[2];
            header[5] = 1;
            return header;
        }

        function* generatePackets() {
            for (let y = 0; y < heightPx; y++) {
                const lineData = binaryData.slice(y * bytesPerLine, (y + 1) * bytesPerLine);
                const header = createHeader(y, lineData);
                const pkt = new NiimbotPacket(0x85, new Uint8Array([...header, ...lineData]));
                yield pkt;
            }
        }

        return generatePackets();
    }

    btnPrint.onclick = async () => {
        if (!printer.isConnected()) {
            alert('Printer not connected');
            return;
        }

        btnPrint.disabled = true;
        printLog.textContent = '';
        printLog.style.display = 'block';

        try {
            const quantity = parseInt(document.getElementById('print-quantity').value) || 1;
            const density = parseInt(document.getElementById('print-density').value) || 2;

            // Generate the print image (landscape: W=length, H=tapeWidth)
            const offCanvas = generatePrintCanvas();

            // Printer scans vertically: each line = tape width (labelHeightPx)
            // Print direction = label length (labelWidthPx)
            // Rotate -90°: editor landscape → printer portrait
            // Rotated canvas: width = tapeWidth (labelHeightPx), height = length (labelWidthPx)
            const rotatedCanvas = document.createElement('canvas');
            rotatedCanvas.width = labelHeightPx;  // tape width
            rotatedCanvas.height = labelWidthPx;   // length
            const rCtx = rotatedCanvas.getContext('2d');
            rCtx.translate(0, labelWidthPx);
            rCtx.rotate(-Math.PI / 2);
            rCtx.drawImage(offCanvas, 0, 0);

            const { binaryData } = canvasTo1Bit(rotatedCanvas);

            const printWidth = labelWidthPx;   // length (print direction)
            const printHeight = labelHeightPx; // tape width (print head)

            logPrint('** setLabelType');
            await printer.setLabelType(1);
            logPrint('** setLabelDensity: ' + density);
            await printer.setLabelDensity(density);
            logPrint('** startPrint');
            await printer.startPrint();
            logPrint('** allowPrintClear');
            await printer.allowPrintClear();
            logPrint('** startPagePrint');
            await printer.startPagePrint();
            logPrint(`** setDimension: ${printWidth} x ${printHeight}`);
            await printer.setDimension(printWidth, printHeight);
            logPrint('** setQuantity: ' + quantity);
            await printer.setQuantity(quantity);

            logPrint('** sending image data...');
            const packets = generalEncoder(binaryData, printHeight, printWidth);
            let lineCount = 0;
            for (const p of packets) {
                await printer.sendRaw(p.toBytes());
                sleep(10);
                lineCount++;
            }
            logPrint(`** sent ${lineCount} lines`);

            logPrint('** endPagePrint');
            await printer.endPagePrint();

            let stat = await printer.getPrintStatus();
            let counter = 0;
            while (stat.page !== quantity && counter < 50) {
                sleep(100);
                stat = await printer.getPrintStatus();
                counter++;
            }

            logPrint('** endPrint');
            await printer.endPrint();
            logPrint('** Done!');
        } catch (e) {
            logPrint('ERROR: ' + e.message);
        }

        btnPrint.disabled = false;
    };

    // --- Keyboard shortcuts ---
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (selectedId !== null) {
                deleteElement(selectedId);
            }
        }
        if (selectedId !== null) {
            const el = getElement(selectedId);
            if (!el) return;
            const step = e.shiftKey ? 5 : 1;
            switch (e.key) {
                case 'ArrowLeft': el.x = Math.max(0, el.x - step); render(); updatePropsPanel(); e.preventDefault(); break;
                case 'ArrowRight': el.x += step; render(); updatePropsPanel(); e.preventDefault(); break;
                case 'ArrowUp': el.y = Math.max(0, el.y - step); render(); updatePropsPanel(); e.preventDefault(); break;
                case 'ArrowDown': el.y += step; render(); updatePropsPanel(); e.preventDefault(); break;
            }
        }
    });

    // --- Init ---
    updateLabelSize();
    updateElementsList();

})();
