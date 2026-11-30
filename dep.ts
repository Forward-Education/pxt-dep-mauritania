// DEP-only versions of shared Forward module blocks (agreed 2026-11-30).
//
// The shared modules (fwd-sonar, fwd-line, fwd-dial, fwd-lcd) are used by every
// Forward kit, so they are left alone. This package hides their originals with
// toolboxFilter in pxt.json and offers these instead:
// - sonar in centimetres (primary level)
// - line sensor as a plain true/false, with no on/off wording
// - dial position that can be reset or set
// - LCD blocks in the Display & Lights drawer instead of Sensors
//

namespace fwdSensors {
    /**
     * Distance from the sonar in centimetres, rounded to a whole number.
     * @param sonar the sonar module
     */
    //% group="Sonar"
    //% block="$sonar distance (cm)"
    //% blockId=dep_sonar_distance_cm
    //% weight=100
    export function sonarDistanceCm(sonar: FwdSonarClient): number {
        return Math.round(sonar.distance() * 100)
    }

    /**
     * True when the sonar distance is over or under a number of centimetres.
     * @param sonar the sonar module
     * @param direction over or under
     * @param threshold the distance to compare with, in centimetres
     */
    //% group="Sonar"
    //% block="$sonar is $direction $threshold cm"
    //% blockId=dep_sonar_past_threshold_cm
    //% threshold.defl=20
    //% weight=99
    export function sonarIsPastCm(
        sonar: FwdSonarClient,
        direction: fwdEnums.OverUnder,
        threshold: number
    ): boolean {
        const over = sonar.distance() * 100 > threshold
        return direction === fwdEnums.OverUnder.Over ? over : !over
    }

    /**
     * True when the line sensor detects a line, false when it does not.
     * @param sensor the line sensor
     */
    //% group="Line"
    //% block="$sensor detects a line"
    //% blockId=dep_line_detects_line
    //% weight=99
    export function lineDetected(sensor: FwdLineFollowerClient): boolean {
        return sensor.lineSensorState() === fwdEnums.OnOff.On
    }
}

namespace fwdButtons {
    // The dial module counts from 0 when it connects and cannot be reset, so
    // each dial gets an offset here. If a dial is unplugged and plugged back
    // in, its count restarts and the offset no longer applies; reset it again.
    const _dials: FwdDialClient[] = []
    const _offsets: number[] = []

    function slot(dial: FwdDialClient): number {
        let i = _dials.indexOf(dial)
        if (i < 0) {
            _dials.push(dial)
            _offsets.push(0)
            i = _dials.length - 1
        }
        return i
    }

    /**
     * The dial's position in clicks: clockwise adds 1, anticlockwise takes 1
     * away. It counts on past a full turn instead of starting again.
     * @param dial the dial module
     */
    //% group="Dial"
    //% block="$dial position"
    //% blockId=dep_dial_position
    //% weight=99
    export function dialPosition(dial: FwdDialClient): number {
        return dial.position() - _offsets[slot(dial)]
    }

    /**
     * Set the dial's position back to 0.
     * @param dial the dial module
     */
    //% group="Dial"
    //% block="reset $dial position"
    //% blockId=dep_dial_reset
    //% weight=95
    export function resetDial(dial: FwdDialClient): void {
        setDialPosition(dial, 0)
    }

    /**
     * Set the dial's position to a number. Turning it then counts on from there.
     * @param dial the dial module
     * @param value the new position
     */
    //% group="Dial"
    //% block="set $dial position to $value"
    //% blockId=dep_dial_set_position
    //% weight=94
    export function setDialPosition(dial: FwdDialClient, value: number): void {
        _offsets[slot(dial)] = dial.position() - value
    }
}

namespace depDisplay {
    /**
     * Makes LCD blocks work more reliably in "on start": waits 1 second.
     * Place this block in "on start" before the LCD blocks.
     */
    //% group="LCD"
    //% block="initialize LCD"
    //% blockId=dep_lcd_initialize
    //% weight=100
    export function initializeLcd(): void {
        fwdSensors.initializeLcd()
    }

    /**
     * Print text on line 1 or 2 of the LCD (16 characters at most).
     * @param text the text to print
     * @param line the line, 1 or 2
     * @param lcd the LCD module
     */
    //% group="LCD"
    //% block="print text $text on line $line of $lcd"
    //% blockId=dep_lcd_print_line_string
    //% line.min=1 line.max=2 line.defl=1
    //% weight=99
    export function lcdPrintLineString(text: string, line: number, lcd: fwdSensors.LCDClient): void {
        lcd.printLineString(text, line)
    }

    /**
     * Print text in quadrant 1 to 4 of the LCD (8 characters at most).
     * @param text the text to print
     * @param quadrant the quadrant, 1 to 4
     * @param lcd the LCD module
     */
    //% group="LCD"
    //% block="print text $text on quadrant $quadrant of $lcd"
    //% blockId=dep_lcd_print_quadrant_string
    //% quadrant.min=1 quadrant.max=4 quadrant.defl=1
    //% weight=98
    export function lcdPrintQuadrantString(text: string, quadrant: number, lcd: fwdSensors.LCDClient): void {
        lcd.printQuadrantString(text, quadrant)
    }

    /**
     * Print a number on line 1 or 2 of the LCD (7 digits at most).
     * @param value the number to print
     * @param line the line, 1 or 2
     * @param lcd the LCD module
     */
    //% group="LCD"
    //% block="print number $value on line $line of $lcd"
    //% blockId=dep_lcd_print_line_number
    //% line.min=1 line.max=2 line.defl=1
    //% weight=97
    export function lcdPrintLineNumber(value: number, line: number, lcd: fwdSensors.LCDClient): void {
        lcd.printLineNumber(value, line)
    }

    /**
     * Print a number in quadrant 1 to 4 of the LCD (7 digits at most).
     * @param value the number to print
     * @param quadrant the quadrant, 1 to 4
     * @param lcd the LCD module
     */
    //% group="LCD"
    //% block="print number $value on quadrant $quadrant of $lcd"
    //% blockId=dep_lcd_print_quadrant_number
    //% quadrant.min=1 quadrant.max=4 quadrant.defl=1
    //% weight=96
    export function lcdPrintQuadrantNumber(value: number, quadrant: number, lcd: fwdSensors.LCDClient): void {
        lcd.printQuadrantNumber(value, quadrant)
    }

    /**
     * Clear the whole LCD.
     * @param lcd the LCD module
     */
    //% group="LCD"
    //% block="clear $lcd"
    //% blockId=dep_lcd_clear
    //% weight=95
    export function lcdClear(lcd: fwdSensors.LCDClient): void {
        lcd.clearScreen()
    }

    /**
     * Round a number to a number of decimal places, for printing.
     * @param value the number
     * @param decimals how many decimal places, 0 to 4
     */
    //% group="LCD"
    //% block="round $value to $decimals decimals"
    //% blockId=dep_lcd_round
    //% decimals.min=0 decimals.max=4 decimals.defl=0
    //% weight=94
    export function round(value: number, decimals: number): number {
        return fwdSensors.round(value, decimals)
    }
}
