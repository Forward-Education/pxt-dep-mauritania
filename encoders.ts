/**
 * FIFA breakout: quadrature encoder counting (native C++, TypeScript fallback).
 *
 * Wiring (all revisions): Motor 1 (J5, right wheel) encoder A/B = P8/P9,
 * Motor 2 (J6, left wheel) encoder A/B = P0/P1.
 * Encoders are hall quadrature on the motor shaft (before the 1:120 gearbox),
 * pulled up to 3V3B on the board.
 *
 * Counting is native (encoders.cpp, v0.1.12): an interrupt-level callback on
 * all four lines runs a 4x quadrature decoder, so direction comes from the
 * encoder itself and nothing goes through the event bus. The API stays in 1x
 * units (rising edges of A, 1680 per output-shaft revolution).
 *
 * Fallback (simulator, micro:bit V1): the previous TypeScript strategy, rising
 * edges on channel A only, with the sign taken from one of two places:
 *  - motor being driven: the commanded direction. Under power an edge arrives
 *    about every 1 ms at 40 %, and B flips about 0.25 ms after A, which is
 *    shorter than MakeCode's event latency, so reading B here would be wrong
 *    some of the time.
 *  - motor not driven (stopped, coasting, turned by hand): the level of B at
 *    the time the A edge is handled. Edges are milliseconds apart at hand
 *    speed, so B is stable and gives the true direction.
 */

enum FwdFifaEncoder {
    //% block="motor 1"
    M1 = 1,
    //% block="motor 2"
    M2 = 2,
}

namespace fwdSensors {
    let _initialized = false
    const _counts: { [key: number]: number } = { 1: 0, 2: 0 }
    // speed measurement state
    const _lastCount: { [key: number]: number } = { 1: 0, 2: 0 }
    const _lastRpm: { [key: number]: number } = { 1: 0, 2: 0 }
    // Counts per output-shaft revolution at 1x decoding (rising edges of A).
    // Default measured on the FIFA sample motor 2026-09-03: 14 pulses per
    // motor rev x 1:120 gearbox = 1680 (hand-turn measured 1676). A 1:48
    // variant of the same motor would be 672; override with
    // setCountsPerRevolution() if the kit ships a different ratio.
    let _cpr = 1680
    // B level seen at a rising A edge while the motor's own shaft turns in its
    // "positive pins" direction (IN1 driven high). Same for both ports: the
    // motors and cables are identical. PROVISIONAL until checked on the car.
    const B_HIGH_WHEN_POSITIVE = 1

    // Signed step for one rising A edge on motor m, B read from pin b.
    function step(m: number, b: DigitalPin): number {
        if (fwdMotors._driven[m]) return fwdMotors._direction[m] >= 0 ? 1 : -1
        const positive = pins.digitalReadPin(b) === B_HIGH_WHEN_POSITIVE
        // logical forward = positive pins, unless the motor is reversed
        return positive !== fwdMotors._reversed[m] ? 1 : -1
    }

    // Native counter (encoders.cpp). The TypeScript bodies run in the
    // simulator only; on the micro:bit the C++ versions replace them.
    //% shim=fwdenc::begin
    function nativeBegin(a1: number, b1: number, a2: number, b2: number): boolean {
        return false
    }
    //% shim=fwdenc::setSign
    function nativeSetSign(m: number, s: number): void { }
    //% shim=fwdenc::count
    function nativeCount(m: number): number {
        return 0
    }
    //% shim=fwdenc::reset
    function nativeReset(m: number): void { }
    //% shim=fwdenc::count4x
    function nativeCount4x(m: number): number {
        return 0
    }
    //% shim=fwdenc::errors
    function nativeErrors(m: number): number {
        return 0
    }

    let _native = false

    // Sign for the native decoder: its +1 is "B high when A rises".
    function nativeSign(m: number): number {
        const positive = B_HIGH_WHEN_POSITIVE === 1
        return positive !== fwdMotors._reversed[m] ? 1 : -1
    }

    /**
     * Re-apply a motor's direction convention after setReversed() (internal).
     */
    export function _syncReversed(m: number): void {
        if (_native) nativeSetSign(m, nativeSign(m))
    }

    function rawCount(m: number): number {
        return _native ? nativeCount(m) : _counts[m]
    }

    /**
     * Bench diagnostics (internal, no block): true if the native counter is
     * running, the 4x count, and the count of missed-edge transitions.
     */
    export function _isNative(): boolean {
        ensureInit()
        return _native
    }
    export function _count4x(m: number): number {
        ensureInit()
        return _native ? nativeCount4x(m) : _counts[m] * 4
    }
    export function _errors(m: number): number {
        ensureInit()
        return _native ? nativeErrors(m) : 0
    }

    function ensureInit(): void {
        if (_initialized) return
        _initialized = true
        // pin map: motor 1 A/B = P8/P9, motor 2 A/B = P0/P1
        _native = nativeBegin(DigitalPin.P8, DigitalPin.P9, DigitalPin.P0, DigitalPin.P1)
        if (_native) {
            nativeSetSign(1, nativeSign(1))
            nativeSetSign(2, nativeSign(2))
        } else {
            pins.setPull(DigitalPin.P8, PinPullMode.PullNone) // board has 10k pull-ups
            pins.setPull(DigitalPin.P0, PinPullMode.PullNone)
            pins.setPull(DigitalPin.P9, PinPullMode.PullNone) // B channels
            pins.setPull(DigitalPin.P1, PinPullMode.PullNone)
            pins.setEvents(DigitalPin.P8, PinEventType.Edge)
            pins.setEvents(DigitalPin.P0, PinEventType.Edge)
            control.onEvent(EventBusSource.MICROBIT_ID_IO_P8, EventBusValue.MICROBIT_PIN_EVT_RISE, () => {
                _counts[1] += step(1, DigitalPin.P9)
            })
            control.onEvent(EventBusSource.MICROBIT_ID_IO_P0, EventBusValue.MICROBIT_PIN_EVT_RISE, () => {
                _counts[2] += step(2, DigitalPin.P1)
            })
        }
        // 10 Hz speed estimator
        control.inBackground(() => {
            while (true) {
                basic.pause(100)
                for (let m = 1; m <= 2; m++) {
                    const c = rawCount(m)
                    const delta = c - _lastCount[m]
                    _lastCount[m] = c
                    if (_cpr > 0)
                        _lastRpm[m] = Math.idiv(delta * 600, _cpr)
                }
            }
        })
    }

    /**
     * Set how many encoder counts equal one full turn of the wheel/output
     * shaft. The default (1680) is correct for the motors in the kit — only
     * change this if you have fitted motors with a different gearbox.
     * @param counts encoder counts per output-shaft revolution
     */
    //% group="Encoders"
    //% block="set encoder counts per revolution to $counts"
    //% blockId=fwd_fifa_encoder_set_cpr
    //% counts.defl=1680
    //% weight=89
    export function setCountsPerRevolution(counts: number): void {
        _cpr = counts
        ensureInit()
    }

    /**
     * Counts per output-shaft revolution (internal — no block; the drive
     * blocks in drive.ts need it to convert distance into counts).
     */
    export function _countsPerRevolution(): number {
        return _cpr
    }

    /**
     * The encoder count for a motor since reset. Forward counts up, reverse
     * counts down.
     * @param encoder which motor's encoder
     */
    //% group="Encoders"
    //% block="$encoder encoder count"
    //% blockId=fwd_fifa_encoder_count
    //% weight=99
    export function encoderCount(encoder: FwdFifaEncoder): number {
        ensureInit()
        return rawCount(encoder)
    }

    /**
     * The motor speed in revolutions per minute of the output shaft.
     * Requires counts-per-revolution to be set first.
     * @param encoder which motor's encoder
     */
    //% group="Encoders"
    //% block="$encoder speed (rpm)"
    //% blockId=fwd_fifa_encoder_rpm
    //% weight=98
    export function speedRPM(encoder: FwdFifaEncoder): number {
        ensureInit()
        return _lastRpm[encoder]
    }

    /**
     * Reset a motor's encoder count to zero.
     * @param encoder which motor's encoder
     */
    //% group="Encoders"
    //% block="reset $encoder encoder"
    //% blockId=fwd_fifa_encoder_reset
    //% weight=97
    export function resetEncoder(encoder: FwdFifaEncoder): void {
        ensureInit()
        if (_native) nativeReset(encoder)
        _counts[encoder] = 0
        _lastCount[encoder] = 0
    }
}
