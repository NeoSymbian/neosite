// SPDX-License-Identifier: Apache-2.0
// The roadmap's story view: phases, parts and the stages a visitor sees. Their state, date and doc come from
// NeoSymbian/docs (assets/docs-data.js, written by tools/sync-docs.py): each stage names the docs stages it stands for
// in `from`, and resolve() derives the rest. Only history that no docs stage tracks any more has a fixed `state`.
// tests/roadmap.test.js checks the references, the phase order and that states agree with dependencies.
import { BOARD, DOCS_DATE } from './docs-data.js';

export const AS_OF = DOCS_DATE;
export const STATES = ['done', 'progress', 'blocked', 'planned'];
export const STATE_LABEL = { done: 'Done', progress: 'In progress', blocked: 'Blocked', planned: 'Planned' };
export const WHERE_LABEL = { phone: 'On the phone', installed: 'Installed', qemu: 'QEMU', host: 'Host tests' };
// the docs board's own states, and the site state (pill colour) each one is drawn with
export const DOCS_STATE_LABEL = { done: 'Done', active: 'Active', open: 'Open', parked: 'Parked', dropped: 'Dropped' };
export const DOCS_STATE_PILL = { done: 'done', active: 'progress', open: 'planned', parked: 'blocked', dropped: 'planned' };

const DOCS = 'https://github.com/NeoSymbian/docs/blob/main/';

// In order. A stage's phase is never earlier than the phase of anything it depends on.
export const PHASES = [
  { n: 1, title: 'Kernel bring-up', text: 'The 2010 kernel boots on 64-bit ARM, first on QEMU, then on the phone.' },
  { n: 2, title: 'Tools and debugging', text: 'Drive, log and test the phone and the emulator without touching them.' },
  { n: 3, title: 'Phone platform and storage', text: 'Buses, power, keys, touch, the screen and a real file system on the phone.' },
  { n: 4, title: 'Rust user side and UI', text: 'Rust on the 2010 user side, and the new touch UI in place of the window server.' },
  { n: 5, title: 'Calls and connectivity', text: 'The modem, phone calls with audio, and Wi-Fi to the internet.' },
  { n: 6, title: 'Daily phone', text: 'Messages, data, power and the apps that make it usable every day.' },
  { n: 7, title: 'Release readiness', text: 'Tests, data safety and security before anything is called a release.' },
];

export const PARTS = [
  { id: 'kernel', title: 'Kernel', text: 'The 2010 EKA2 kernel, ported to 64-bit ARM with 32-bit pointers, on all 8 cores.', doc: DOCS + 'kernel/README.md' },
  { id: 'tools', title: 'Tools and debugging', text: 'The USB console, the emulator and the test runners that keep the work honest.', doc: DOCS + 'developer-tools/README.md' },
  { id: 'hardware', title: 'Hardware and drivers', text: 'Drivers for the Pixel\'s Snapdragon 670, written in C++ inside the kernel, and Rust services above them.', doc: DOCS + 'hardware/README.md' },
  { id: 'storage', title: 'Storage', text: 'Symbian\'s own FAT32 on the phone\'s flash, a verified system drive and A/B update slots.', doc: DOCS + 'storage/filesystem.md' },
  { id: 'rust', title: 'User side', text: 'The 2010 user side rebuilt as one ARMv8 flavour, and Rust programs and servers beside it.', doc: DOCS + 'user-side/README.md' },
  { id: 'shell', title: 'UI shell', text: 'neoui, the Rust touch UI that replaces the old window server: home, navigation, top panel, Settings.', doc: DOCS + 'neoui-shell/README.md' },
  { id: 'smooth', title: 'Smooth UI', text: 'Input, frame pacing, compositing and CPU clocks for a fluid UI.', doc: DOCS + 'neoui-shell/smooth-ui.md' },
  { id: 'telephony', title: 'Telephony', text: 'The Pixel\'s modem, driven from Rust: calls, audio and messages, then data.', doc: DOCS + 'hardware/modem.md' },
  { id: 'wifi', title: 'Wireless', text: 'Wi-Fi on the WCN3990 with a Rust IP stack and the 2010 socket API; Bluetooth and location next.', doc: DOCS + 'hardware/wifi.md' },
  { id: 'apps', title: 'Apps', text: 'The everyday apps, written in Rust: a Servo-based browser, Files, Clock and Calendar, the store.', doc: DOCS + 'apps/README.md' },
  { id: 'legacy', title: 'Classic apps', text: 'Unchanged S60 apps from old .sis packages, running inside the new UI.', doc: DOCS + 'user-side/legacy.md' },
  { id: 'devices', title: 'Second phone', text: 'The OnePlus 6T (Snapdragon 845): the same system on a second chip, with a new UFS storage driver.', doc: DOCS + 'hardware/devices/fajita.md' },
  { id: 'release', title: 'Release readiness', text: 'Neo EPOC: reproducible builds, data safety and a 64-bit kernel before a supported release.', doc: DOCS + 'kernel/modernization.md' },
];

// 'P0'..'Pn' as ids
const ids = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + (a + i));

// from: docs stage ids ('C7'), or 'doc:ID' where an id is used by more than one doc (S1, D2, A1, Later).
// state/date/doc only on history no docs stage tracks. where: phone = shown on the phone (RAM boot), installed = in
// the phone's installed system, qemu, host.
export const STAGES = [
  // Phase 1: kernel bring-up
  { id: 'nkernsa', title: 'Nanokernel boots on QEMU', part: 'kernel', phase: 1, state: 'done', date: '', doc: 'history/roadmap-log-2026-11.md', where: 'qemu',
    note: 'The SMP nanokernel and its test suite on QEMU, the port\'s first milestone.', after: [] },
  { id: 'M1', title: 'Nanokernel test suite clean on the phone', part: 'kernel', phase: 1, from: ['M1'], where: 'phone',
    note: 'The whole nkernsa suite passes on the Pixel with 0 failures.', after: ['nkernsa'] },
  { id: 'M2', title: 'Full kernel on QEMU and the phone', part: 'kernel', phase: 1, from: ['M2'], where: 'phone',
    note: 'All 8 cores, kernel threads, timers, and user mode at EL0 with the dropped ARM instructions emulated.', after: ['M1'] },
  { id: 'M3', title: 'The 2010 user side boots', part: 'kernel', phase: 1, from: ['M3'], where: 'phone',
    note: 'The file server, estart and the shell prompt on the phone screen.', after: ['M2'] },

  // Phase 2: tools and debugging
  { id: 'H0', title: 'USB console and kernel monitor', part: 'tools', phase: 2, state: 'done', date: '2026-11-07', doc: 'history/roadmap-log-2026-11.md', where: 'phone',
    note: 'Logs, screenshots, taps and fastboot over USB, so tests boot, report and return on their own.', after: ['M2'] },
  { id: 'DA0–DA5', title: 'Shell, file transfer and CI access', part: 'tools', phase: 2, from: ids('DA', 0, 5), where: 'phone',
    note: 'fshell over USB and serial, checked push and pull, a USB debugging switch.', after: ['H0'] },
  { id: 'DA6', title: 'Debug access on an installed boot', part: 'tools', phase: 2, from: ['DA6'], where: 'installed',
    note: 'Parked: on a normal boot the Pixel\'s USB link never reaches the computer.', after: ['DA0–DA5'] },
  { id: 'virt', title: 'CI on QEMU virt with our own kernel', part: 'tools', phase: 2, from: ['US6a', 'US6b'], where: 'qemu',
    note: 'GitHub CI boots our AArch64 kernel and the full ROM on QEMU virt, runs the Rust tests and drives the UI by script.', after: ['M3'] },

  // Phase 3: phone platform and storage
  { id: 'H1', title: 'Platform base: power votes, buses, firmware calls', part: 'hardware', phase: 3, state: 'done', date: '', doc: 'history/roadmap-log-2026-11.md', where: 'phone',
    note: 'RPMh power votes, SPMI to the PMICs, I2C and TrustZone calls, the things the bootloader leaves off.', after: ['M3'] },
  { id: 'H4', title: 'Keys and touchscreen', part: 'hardware', phase: 3, state: 'done', date: '2026-11-06', doc: 'history/roadmap-log-2026-11.md', where: 'phone',
    note: 'Power and volume keys over SPMI, Synaptics touch over I2C.', after: ['H1'] },
  { id: 'H3a', title: 'Power off, restart and the clock', part: 'hardware', phase: 3, from: ['H3a'], where: 'installed',
    note: 'Power-off and restart from the UI, and the real-time clock.', after: ['H1'] },
  { id: 'Display', title: 'Screen brightness, screen off and wake', part: 'hardware', phase: 3, state: 'done', date: '2026-11-11', doc: 'hardware/README.md', where: 'phone',
    note: 'Brightness and blanking through the OLED panel, a screen timeout and the power key.', after: ['H4'] },
  { id: 'TSENS', title: 'Temperature sensors and battery readings', part: 'hardware', phase: 3, state: 'done', date: '2026-11-11', doc: 'hardware/battery.md', where: 'phone',
    note: 'All 21 thermal sensors, and the battery level read from the fuel gauge.', after: ['H1'] },
  { id: 'FS1', title: 'FAT32 with long file names', part: 'storage', phase: 3, from: ['FS1'], where: 'phone',
    note: 'Symbian\'s own FAT32 file system, built from the 2010 source.', after: ['M3'] },
  { id: 'FS2', title: 'Fast eMMC', part: 'storage', phase: 3, from: ['FS2'], where: 'phone',
    note: 'DDR52 transfers, about 70 MB/s reads.', after: ['FS1', 'H1'] },
  { id: 'FS3', title: 'C: and E: on the phone\'s storage', part: 'storage', phase: 3, from: ['FS3'], where: 'phone',
    note: 'C: is the 8 GB system drive, E: about 42 GB of mass memory; files survive a reset.', after: ['FS2'] },
  { id: 'FS4', title: 'Z: read from flash', part: 'storage', phase: 3, from: ['FS4'], where: 'installed',
    note: 'The system drive is a read-only image in the phone\'s flash.', after: ['FS3'] },
  { id: 'FS5', title: 'Integrity checks and A/B slots', part: 'storage', phase: 3, from: ['FS5'], where: 'installed',
    note: 'Every block checked against SHA-256; a bad update falls back to the previous slot on its own.', after: ['FS4'] },
  { id: 'OP0–OP6', title: 'OnePlus 6T: boot, console, input, clocks', part: 'devices', phase: 3, from: ids('OP', 0, 6), where: 'phone',
    note: 'The kernel and neoui on the Snapdragon 845: the bootloader\'s gaps closed, the USB console, keys, touch, CPU clocks and temperatures.', after: ['H4'] },
  { id: 'U1–U6', title: 'OnePlus 6T: a UFS storage driver', part: 'devices', phase: 3, from: ids('U', 1, 6), where: 'phone',
    note: 'Our own UFS bring-up: two lanes at HS-G3, interrupts and a request queue, about 400 MB/s, recovery from faults.', after: ['OP0–OP6'] },
  { id: 'OP7–OP9', title: 'OnePlus 6T: C: drive, panel and battery', part: 'devices', phase: 3, from: ids('OP', 7, 9), where: 'phone',
    note: 'C: on a spare UFS partition, brightness and wake, the fuel gauge and charging.', after: ['U1–U6', 'FS3'] },

  // Phase 4: user side and UI
  { id: 'R0–R3', title: 'Rust programs and IPC servers', part: 'rust', phase: 4, from: ids('R', 0, 3), where: 'qemu',
    note: 'Rust-only EXEs with a heap, timers, threads and files; a Rust server for unchanged C++ clients.', after: [] },
  { id: 'US0–US5', title: 'The 2010 user side as ARMv8', part: 'rust', phase: 4, from: [...ids('US', 0, 5), 'ARMv8 profile'], where: 'phone',
    note: 'All 2010 C++ code and the Rust code rebuilt as one ARMv8-A 32-bit flavour, safe on 8 cores; old S60 binaries still run.', after: ['R0–R3', 'M3'] },
  { id: 'R4–R6', title: 'The UI server replaces the window server', part: 'shell', phase: 4, from: ['R4', 'R5', 'R6', 'R6b', 'R6c'], where: 'qemu',
    note: 'neoui draws straight to the frame buffer, and apps run as separate processes.', after: ['R0–R3'] },
  { id: 'R7', title: 'neoui on the Pixel', part: 'shell', phase: 4, from: ['R7'], where: 'phone',
    note: 'The Rust UI runs in place of the shell on the phone and takes taps.', after: ['R4–R6', 'H4', 'M3'] },
  { id: 'R8–R10', title: 'Files, Terminal and the app switcher', part: 'shell', phase: 4, from: ids('R', 8, 10), where: 'phone',
    note: 'Apps keep running in the background; the Terminal runs the 2010 text programs.', after: ['R7'] },
  { id: 'S1–S4', title: 'Input, compositing, CPU clocks and NEON', part: 'smooth', phase: 4, from: ['neoui-shell/smooth-ui.md:S1', 'neoui-shell/smooth-ui.md:S2', 'neoui-shell/smooth-ui.md:S3', 'neoui-shell/smooth-ui.md:S4'], where: 'installed',
    note: 'No lost taps, frames paced at 60 fps, dragging up from 8 to 37–62 frames a second, NEON in the drawing code.', after: ['R7'] },
  { id: 'Part 1', title: 'Settings store', part: 'shell', phase: 4, state: 'done', date: '2026-11-09', doc: 'neoui-shell/settings-store.md', where: 'qemu',
    note: 'One typed, saved, watchable store for the shell and every app.', after: ['R7'] },
  { id: 'R6d', title: 'System keyboard in English, Armenian and Russian', part: 'shell', phase: 4, from: ['R6d'], where: 'installed',
    note: 'Any text field raises it; a globe key switches the layout.', after: ['Part 1'] },
  { id: 'Kit', title: 'UI v2: the design kit and navigation', part: 'shell', phase: 4, from: ['neoui-shell/kit.md:A1', 'A2–A3', 'neoui-shell/kit.md:A5', 'MV1', 'MV2', 'G1', 'P', 'NV1–NV12', 'G2', 'G3', 'G4', 'G5'], where: 'phone',
    note: 'One component kit for every app, edge gestures, and the home strip; Terminal and Classic apps moved to their own repos.', after: ['R7'] },
  { id: 'Home', title: 'Home pages, dock and widgets', part: 'shell', phase: 4, from: ['Part 3', 'Part 4'], where: 'phone',
    note: 'Pages you pin apps to, a dock, an edit mode, and widgets from a catalogue.', after: ['Kit'] },
  { id: 'TP0–TP10', title: 'Top panel, lock screen and control centre', part: 'shell', phase: 4, from: [...ids('TP', 0, 10), 'TP2c', 'TP8b', 'POWER'], where: 'phone',
    note: 'A status bar with a live island, notification cards and history, media controls, a control centre with tiles, a lock screen with a PIN, a full-screen power menu.', after: ['Kit'] },
  { id: 'SE0–SE7', title: 'The Settings app', part: 'shell', phase: 4, from: [...ids('SE', 0, 7), 'SE2c-2', 'LG0', 'LG1', 'LG2', 'LG3', 'V0', 'V1', 'V2', 'V3'], where: 'phone',
    note: 'Settings as its own app (NEOSET): search, Wi-Fi, sound profiles, battery, storage, languages, SIM PIN; erasing C: is still to come.', after: ['Kit', 'Part 1'] },

  // Phase 5: calls and connectivity
  { id: 'C0–C4', title: 'The modem boots under our kernel', part: 'telephony', phase: 5, from: ids('C', 0, 4), where: 'phone',
    note: 'Radio backups, the kernel transport, the modem\'s firmware boot and its services.', after: ['H1'] },
  { id: 'C5', title: 'Registers on LTE; calls go out and come in', part: 'telephony', phase: 5, from: ['C5'], where: 'phone',
    note: 'A Rust daemon speaks QMI; the status bar shows the operator and signal bars.', after: ['C0–C4', 'R7'] },
  { id: 'C5b', title: 'The modem\'s packet engine (IPA)', part: 'telephony', phase: 5, from: ['C5b'], where: 'phone',
    note: 'The groundwork for mobile data.', after: ['C5'] },
  { id: 'C6', title: 'Call audio', part: 'telephony', phase: 5, from: ['C6'], where: 'installed',
    note: 'Two-way audio on the earpiece or loudspeaker, through the Pixel\'s audio DSP.', after: ['C5'] },
  { id: 'NITZ', title: 'Time from the mobile network', part: 'telephony', phase: 5, state: 'done', date: '2026-11-13', doc: 'hardware/modem.md', where: 'phone',
    note: 'The network sets the phone\'s clock and time zone.', after: ['C5'] },
  { id: 'C7', title: 'Complete calls', part: 'telephony', phase: 5, from: ['C7'], where: 'installed',
    note: 'Ringing, vibration, multi-call controls, SIM and radio screens, and recovery when the modem restarts.', after: ['C6'] },
  { id: 'A0–A8', title: 'NeoAudio: one audio service for every app', part: 'hardware', phase: 5, from: ['hardware/audio.md:A0', 'hardware/audio.md:A1', 'hardware/audio.md:A2', 'hardware/audio.md:A3', 'hardware/audio.md:A4', 'hardware/audio.md:A5', 'A6', 'A7', 'A8'], where: 'installed',
    note: 'AUDIOD owns the audio DSP: media volume, routes, focus, the 3.5 mm jack.', after: ['C6'] },
  { id: 'W0–W2', title: 'Wi-Fi firmware under control', part: 'wifi', phase: 5, from: ids('W', 0, 2), where: 'phone',
    note: 'The modem starts the Wi-Fi firmware; our kernel drives its copy engines, HTC and WMI.', after: ['C0–C4'] },
  { id: 'W3', title: 'Scanning, and Wi-Fi in Settings', part: 'wifi', phase: 5, from: ['W3', 'W6'], where: 'phone',
    note: 'Networks nearby on 2.4 and 5 GHz, listed in Settings.', after: ['W0–W2'] },
  { id: 'W4', title: 'Joins a WPA2 network', part: 'wifi', phase: 5, from: ['W4'], where: 'installed',
    note: 'Our kernel does the 802.11 join, a Rust supplicant runs the key handshake.', after: ['W3'] },
  { id: 'W5', title: 'An IP address and the internet', part: 'wifi', phase: 5, from: ['W5'], where: 'phone',
    note: 'NEONET, a Rust IP stack on smoltcp, with DHCP, TCP and UDP.', after: ['W4'] },
  { id: 'W5a', title: '2010 programs use the socket API', part: 'wifi', phase: 5, from: ['W5a'], where: 'phone',
    note: 'The 2010 socket server (ESOCK) runs over NEONET.', after: ['W5'] },
  { id: 'W7', title: 'Interrupt-driven Wi-Fi', part: 'wifi', phase: 5, from: ['W7'], where: 'phone',
    note: 'The driver sleeps on the chip\'s interrupts, and Wi-Fi comes back after a modem restart.', after: ['W5'] },
  { id: 'OP10–OP12', title: 'OnePlus 6T: calls, Wi-Fi and audio', part: 'devices', phase: 5, from: ids('OP', 10, 12), where: 'phone',
    note: 'LTE calls and SMS, Wi-Fi with WPA2, call audio on the earpiece and a capped loudspeaker, and vibration.', after: ['OP7–OP9', 'C7', 'W7'] },

  // Phase 6: daily phone
  { id: 'C8', title: 'Call log and contacts', part: 'telephony', phase: 6, from: ['C8'], where: 'installed',
    note: 'Recents, caller ID, call waiting, contacts and the blocklist: the Phone and Contacts apps.', after: ['C7'] },
  { id: 'C9', title: 'Text messages (SMS)', part: 'telephony', phase: 6, from: ['C9'], where: 'installed',
    note: 'SMS through the modem daemon and the Messages app, with replies and blocking.', after: ['C5'] },
  { id: 'C10', title: 'Mobile data', part: 'telephony', phase: 6, from: ['C10a', 'C10b', 'C10c', 'C10d', 'C10e'], where: 'phone',
    note: 'Internet over LTE and 3G through the packet engine, IPv4 and IPv6, with roaming, APNs and data usage in Settings. Left: IPv6 and calls during data on a SIM run.', after: ['C5b'] },
  { id: 'C12', title: 'Modem persistence and power', part: 'telephony', phase: 6, from: ['C12'], where: 'phone',
    note: '', after: ['C7'] },
  { id: 'C11', title: 'Voice over LTE', part: 'telephony', phase: 6, from: ['C11'], where: 'phone',
    note: 'A stretch goal, with a go/no-go decision first.', after: ['C10'] },
  { id: 'M4', title: 'Kernel performance', part: 'kernel', phase: 6, from: ['M4'], where: 'phone',
    note: 'big.LITTLE-aware balancing, the RAM map from the bootloader and a CPU boost for the UI are done; tickless idle and a governor are next.', after: ['M3'] },
  { id: 'Power', title: 'Charging and a day on battery', part: 'hardware', phase: 6, from: ['hardware/README.md:D2', 'hardware/README.md:D8'], where: 'phone',
    note: 'Charging control, then suspend and an overnight idle test, for a battery that lasts a day.', after: ['H3a', 'TSENS'] },
  { id: 'D4–D7', title: 'Sensors, cameras, Bluetooth, NFC and the rest', part: 'hardware', phase: 6, from: ['hardware/README.md:D4', 'hardware/README.md:D5', 'hardware/README.md:D6', 'hardware/README.md:D7'], where: 'phone',
    note: '', after: ['H1'] },
  { id: 'FS6', title: 'Share E: with a computer over USB', part: 'storage', phase: 6, from: ['FS6'], where: 'installed',
    note: 'Waits on USB power during a normal boot (the same cause as DA6).', after: ['FS5'] },
  { id: 'FS7', title: 'Install a big system drive', part: 'storage', phase: 6, from: ['FS7'], where: 'installed',
    note: 'Z: in its own partition, so every app fits in the installed system.', after: ['FS5'] },
  { id: 'S5–S6', title: 'The display engine and the GPU', part: 'smooth', phase: 6, from: ['neoui-shell/smooth-ui.md:S5', 'neoui-shell/smooth-ui.md:S6', ...ids('DP', 0, 5), ...ids('GX', 0, 9), 'GX11', ...ids('GL', 0, 4)], where: 'installed',
    note: 'Vsync and hardware planes, the Adreno GPU with its own driver, and OpenGL ES through Mesa: the shell, video and the browser draw on it, and the GPU starts at boot.', after: ['S1–S4'] },
  { id: 'GL5', title: 'A 60 fps browser', part: 'smooth', phase: 6, from: ['GL5'], where: 'phone',
    note: 'Browser scrolling at 60 fps (about 30 today), CSS animations on the compositor, and no work for images off screen.', after: ['S5–S6'] },
  { id: 'L0–L2', title: 'Classic apps: X-plore and Frozen Bubble', part: 'legacy', phase: 6, from: ['L0', 'L0.5', 'L1', 'L2', 'L4'], where: 'phone',
    note: 'Old S60 apps installed from their original .sis packages run in a 2010 window server inside neoui.', after: ['R7'] },
  { id: 'L3–L5', title: 'More classic apps at once', part: 'legacy', phase: 6, from: ['L3', 'L5'], where: 'phone',
    note: 'Screen modes, text input, media and a wider set of apps; several running side by side.', after: ['L0–L2'] },
  { id: 'WB0–WB10', title: 'A modern web browser', part: 'apps', phase: 6, from: [...ids('WB', 0, 10), 'WB0p', ...ids('UI', 0, 6)], where: 'installed',
    note: 'Servo as a native app: real pages, JavaScript with its optimising JIT, tabs, forms, HTTPS, video, drawn on the GPU. Certificates, cookies and saved logins are in progress.', after: ['W5a', 'US0–US5'] },
  { id: 'FA0–FA13', title: 'Files: a complete file manager and viewer', part: 'apps', phase: 6, from: [...ids('FA', 0, 8), 'FA9 M0–M1', 'FA9 M1b', 'FA9 M2–M6', 'FA10', 'FA11', 'FA12', 'FA12b', 'FA13'], where: 'phone',
    note: 'Copy, move, search, archives, images, text, PDF and office documents, music in the background; video is in progress.', after: ['R8–R10', 'Kit'] },
  { id: 'DT0–DT7', title: 'Clock and Calendar', part: 'apps', phase: 6, from: ids('DT', 0, 7), where: 'phone',
    note: 'Alarms, timers and a stopwatch, a calendar with reminders and birthdays, and home widgets.', after: ['Home'] },
  { id: 'ST0–ST11', title: 'NeoStore', part: 'apps', phase: 6, from: ids('ST', 0, 11), where: 'installed',
    note: 'The app store: the server and public catalogue are live, and the NeoStore app installs, rates and removes new and classic S60 apps on the phone. Next: the .npk format for new apps.', after: ['Kit'] },
  { id: 'ST12–ST19', title: 'Built-in apps through NeoStore', part: 'apps', phase: 6, from: ids('ST', 12, 19), where: 'host',
    note: 'Every built-in app is also a signed store package, published by the build; next, updates in the store app and publishing from CI.', after: ['ST0–ST11'] },
  { id: 'B0–B9', title: 'Bluetooth', part: 'wifi', phase: 6, from: ids('B', 0, 9), where: 'phone',
    note: 'A new Rust host stack for the WCN3990, BLE first, with the 2010 client libraries kept.', after: ['W7'] },
  { id: 'GN0–GN5', title: 'Location (GNSS)', part: 'wifi', phase: 6, from: ids('GN', 0, 5), where: 'phone',
    note: 'The modem\'s GNSS engine through a Rust daemon; parked before the first fix.', after: ['C5'] },
  { id: 'OP13', title: 'OnePlus 6T: installed', part: 'devices', phase: 6, from: ['OP13'], where: 'installed',
    note: 'NeoSymbian in its own A/B slot: the 6T boots it by itself, with the phone\'s other system kept in the other slot.', after: ['OP10–OP12', 'FS5'] },
  { id: 'OP14', title: 'OnePlus 6T: USB-C headphones', part: 'devices', phase: 6, from: ['OP14'], where: 'phone',
    note: 'The 6T has no 3.5 mm jack: the USB-C audio switch and headset detection.', after: ['OP10–OP12'] },

  // Phase 7: release readiness
  { id: 'NB1–NB5', title: 'One builder for every image', part: 'release', phase: 7, from: [...ids('NB', 1, 5), ...ids('BLD', 0, 5)], where: 'host',
    note: 'Reproducible builds with stamps, maps and a runner, in one place.', after: ['virt'] },
  { id: 'NEK0–NEK1', title: 'A reproducible baseline and durable I/O', part: 'release', phase: 7, from: ['NEK0', 'NEK1'], where: 'qemu',
    note: 'Test gates that fail when a result is missing, and disk discovery that never writes.', after: ['NB1–NB5'] },
  { id: 'NEK2–NEK3', title: 'The Neo EPOC layout and RAM above 2 GiB', part: 'release', phase: 7, from: ['NEK2a', 'NEK2b', 'NEK3a', 'NEK3b'], where: 'phone',
    note: '', after: ['NEK0–NEK1'] },
  { id: 'NEK4', title: 'A 64-bit (LP64) kernel', part: 'release', phase: 7, from: ['NEK4a', 'NEK4b', 'NEK4c', 'NEK4d', 'NEK4e'], where: 'phone',
    note: 'The kernel with 64-bit pointers, running the unchanged 2010 ROM, first on QEMU and then on the phone.', after: ['NEK2–NEK3'] },
  { id: 'NEK5–NEK8', title: 'Native 64-bit programs and release support', part: 'release', phase: 7, from: ['NEK5', 'NEK6p', 'NEK6a', 'NEK6b', 'NEK6c', 'NEK6d', 'NEK7', 'NEK8'], where: 'phone',
    note: 'Native ELF64 programs beside the classic ones, a POSIX layer, and the gates a supported release must pass.', after: ['NEK4'] },
];

// every docs stage by 'doc:ID', and by bare id where only one doc uses it
const BY_KEY = new Map();
const COUNT = new Map();
for (const area of BOARD) for (const s of area.stages) {
  BY_KEY.set(`${s.doc}:${s.id}`, s);
  COUNT.set(s.id, (COUNT.get(s.id) || 0) + 1);
}
for (const area of BOARD) for (const s of area.stages) if (COUNT.get(s.id) === 1) BY_KEY.set(s.id, s);

// a `from` reference -> the docs stage, or undefined (an unknown or ambiguous id: the tests fail on it)
export function docsStage(ref) {
  return BY_KEY.get(ref);
}

// A curated stage with its state, date and doc filled in from the docs stages it stands for. All done (or dropped):
// done; any active: in progress; else everything left parked: blocked; else any done: in progress; else planned.
export function resolve(stage) {
  if (!stage.from) return stage;
  const src = stage.from.map(docsStage).filter(Boolean);
  const left = src.filter(s => s.state !== 'done' && s.state !== 'dropped');
  const state = !left.length ? 'done' : left.some(s => s.state === 'active') ? 'progress'
    : left.every(s => s.state === 'parked') ? 'blocked' : src.some(s => s.state === 'done') ? 'progress' : 'planned';
  const date = src.map(s => s.updated).filter(Boolean).sort().pop() || '';
  return { ...stage, state, date, doc: src.length ? src[0].doc : '' };
}

export const RESOLVED = STAGES.map(resolve);

// A doc field is a file in NeoSymbian/docs or a full URL.
export function docUrl(doc) {
  return /^https?:/.test(doc) ? doc : DOCS + doc;
}

// Counts per state for a list of stages.
export function counts(stages) {
  const c = { done: 0, progress: 0, blocked: 0, planned: 0 };
  for (const s of stages) c[s.state]++;
  return c;
}

// A phase is done when all its stages are; in progress once any stage has started; else planned.
export function phaseState(stages) {
  const c = counts(stages);
  if (c.done === stages.length) return 'done';
  return c.done + c.progress + c.blocked > 0 ? 'progress' : 'planned';
}
