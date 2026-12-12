# Brighton eCampus — Version 1
Brighton International School · Exhibition prototype

## Hardware
Arduino UNO + RC522: SDA/SS D10, SCK D13, MOSI D11, MISO D12, RST D9, IRQ unused, VCC 3.3V, GND GND. Use suitable level shifting on 5V UNO outputs to the RC522 (including SS, SCK, MOSI and RST). Buzzer positive D8, negative GND for a low-current passive piezo; use a suitable transistor driver for higher current. For active buzzer replace tone calls with appropriate HIGH/LOW timing. Install MFRC522 library in Arduino IDE; SPI is built in. Open arduino/brighton_ecampus_rfid/brighton_ecampus_rfid.ino, choose UNO and correct COM port, upload. Serial Monitor 9600: tap cards and record RFID:XX-XX-XX-XX lines. Close Serial Monitor before browser connection. No card writing required.

## Configure and launch
1. Edit js/data.js: fictional names, unique RFID UIDs matching serial output; retain uppercase hyphen-separated format. Eight fictional students, ten books and eight menu items are provided. Replace example UIDs with your physical card UIDs. Use fictional names for the exhibition.
2. Open a terminal in the extracted brighton-ecampus folder. Run `python -m http.server 8000 --bind 127.0.0.1` (or `py -m http.server 8000 --bind 127.0.0.1` on Windows). Open http://localhost:8000 in Chrome or Edge. This static file server is not an application backend. No dependencies or internet needed.
3. If you previously opened the site before editing seed data, go to Wallet → Reset Demo Data to reload the seed (deletes demo records).
4. Click Connect RFID Reader and choose the UNO COM port. Close other serial apps first. Each separate page needs its own serial connection: reconnect after navigation. Remove card before the next tap. Manual demo mode is explicitly labelled and works without hardware.
5. Attendance: tap once, tap again after a moment to verify duplicate rejection. Library: choose Issue, scan, choose book, confirm; choose Return and scan again. Canteen: scan, set quantities, confirm payment. Wallet: select student, inspect transactions, recharge. Dashboard shows computed values.

## Decisions and limits
14-day suggested book loan; integer rupee demo recharge 1–10000; item quantity 0–99. Operator recharge is a confirmation control, not real authentication. One computer, one browser origin, one active tab; localStorage is not a shared database or secure financial system. Card UID is not secure authentication. Hardware/driver behaviour must be verified on the actual UNO. On serial errors, close Serial Monitor, check Device Manager COM port, unplug/reconnect, and retry. No school ERP or payment gateway. Reset restores seed data. The sketch beeps on UID detection, not payment/attendance approval.
