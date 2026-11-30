// Compilation test — one of each block (Forward convention: drag one of each
// block into a program and copy the JavaScript).
//
// Covered signatures:
//   fwdMotors.setMotorSpeed / setReversed / stopMotor / tank / stopAll / setRelay
//   fwdMotors.servoPort1.setType / setAngle / runAt / release
//   fwdMotors.setHeaderServoType / setHeaderServoAngle / runHeaderServo / releaseHeaderServo
//   fwdMotors.driveFor / turnFor / startDriving / stopDriving
//   fwdMotors.setDriveSpeed / setDistancePerRotation / setWheelSpacing
//   fwdSensors.encoderCount / speedRPM / resetEncoder / setCountsPerRevolution
//   fwdSensors.batteryVoltage / batteryLevel
//   fwdSensors.expanderWrite / expanderRead / expanderPullUp / expanderConnected
//   fwdSensors.expanderRegWrite / expanderRegRead
//   fwdLights.initStrip / setAllPixels / setPixel / setBrightness / clearPixels
//   fwdLights.rotatePixels / rgb
//   Kit modules bundled as dependencies (one block each, to prove they load):
//   fwdSensors.line1 / sonar1 / color1 / moisture1 / lcd1 / dpad1, fwdButtons.dial1

fwdSensors.setCountsPerRevolution(1680)

fwdLights.initStrip(8)
fwdLights.setBrightness(64)
fwdLights.setAllPixels(0x00ff00)
fwdLights.setPixel(0, fwdLights.rgb(255, 0, 0))
fwdLights.rotatePixels(1)
fwdLights.clearPixels()

fwdMotors.setMotorSpeed(FwdDepMotor.M1, 50)
fwdMotors.setMotorSpeed(FwdDepMotor.M2, -50)
fwdMotors.tank(30, 30)
fwdMotors.setReversed(FwdDepMotor.M2, true)
fwdMotors.stopMotor(FwdDepMotor.M1, FwdDepStopMode.Coast)
fwdMotors.stopAll()

fwdMotors.setDistancePerRotation(21.36)
fwdMotors.setWheelSpacing(13.5)
fwdMotors.setDriveSpeed(40)
fwdMotors.driveFor(FwdDepDirection.Forward, 20, FwdDepMoveUnit.Cm)
fwdMotors.driveFor(FwdDepDirection.Backward, 2, FwdDepMoveUnit.Rotations)
fwdMotors.driveFor(FwdDepDirection.Forward, 1, FwdDepMoveUnit.Seconds)
fwdMotors.turnFor(FwdDepTurn.Right, 90)
fwdMotors.startDriving(FwdDepDirection.Forward)
fwdMotors.stopDriving()

fwdMotors.servoPort1.setType(FwdDepServoType.Positional180)
fwdMotors.servoPort1.setAngle(90)
fwdMotors.servoPort2.setType(FwdDepServoType.Continuous)
fwdMotors.servoPort2.runAt(50)
fwdMotors.servoPort2.release()
fwdMotors.servoPort3.setAngle(135)
fwdMotors.servoPort1.release()

fwdMotors.setHeaderServoType(FwdDepServoType.Positional180)
fwdMotors.setHeaderServoAngle(90)
fwdMotors.runHeaderServo(-30)
fwdMotors.releaseHeaderServo()
fwdMotors.setRelay(true)

fwdSensors.expanderPullUp(FwdDepExpanderPin.P1, true)
fwdSensors.expanderWrite(FwdDepExpanderPin.P2, 1)

// Advanced raw register access. Register numbers are the MCP23017's
// (REV_A-C, IOCON.BANK = 0): make port B an output, drive it high, read it
// back. REV_D+ boards have an XL9555 with its own map, where 0x01 is a
// read-only input register and the others are undefined - this is here for
// compile coverage.
fwdSensors.expanderRegWrite(0x01, 0x00) // IODIRB = all outputs
fwdSensors.expanderRegWrite(0x15, 0xff) // OLATB  = all high
serial.writeValue("gpiob", fwdSensors.expanderRegRead(0x13)) // GPIOB

basic.forever(() => {
    serial.writeValue("enc1", fwdSensors.encoderCount(FwdDepEncoder.M1))
    serial.writeValue("rpm2", fwdSensors.speedRPM(FwdDepEncoder.M2))
    serial.writeValue("gpa0", fwdSensors.expanderRead(FwdDepExpanderPin.P1))
    serial.writeValue("i2c", fwdSensors.expanderConnected() ? 1 : 0)
    serial.writeValue("vbat", fwdSensors.batteryVoltage())
    basic.pause(500)
})

input.onButtonPressed(Button.A, () => {
    fwdSensors.resetEncoder(FwdDepEncoder.M1)
    fwdSensors.resetEncoder(FwdDepEncoder.M2)
    basic.showNumber(fwdSensors.batteryLevel())
})

// FIFA kit modules, bundled from pxt-fwd-modules v1.2.1 and pxt-dpad v0.1.1
fwdSensors.lcd1.printLineString("FIFA kit", 1)
fwdSensors.dpad1.fwdOnPressed(FwdDpadDirection.Up, () => {
    fwdMotors.driveFor(FwdDepDirection.Forward, 10, FwdDepMoveUnit.Cm)
})
fwdButtons.dial1.onRotated(fwdEnums.ClockwiseCounterclockwise.Clockwise, () => {
    fwdSensors.lcd1.printLineNumber(fwdButtons.dial1.position(), 2)
})
basic.forever(() => {
    serial.writeValue("line", fwdSensors.line1.isLineSensorState(fwdEnums.OnOff.On) ? 1 : 0)
    serial.writeValue("sonar", fwdSensors.sonar1.distance())
    serial.writeValue("red", fwdSensors.color1.color(fwdSensors.RedGreenBlue.Red))
    serial.writeValue("soil", fwdSensors.moisture1.moistureLevel())
    basic.pause(500)
})

// DEP-only blocks (dep.ts)
basic.showNumber(fwdSensors.sonarDistanceCm(fwdSensors.sonar1))
if (fwdSensors.sonarIsPastCm(fwdSensors.sonar1, fwdEnums.OverUnder.Under, 20)) basic.showIcon(IconNames.No)
if (fwdSensors.lineDetected(fwdSensors.line1)) basic.showIcon(IconNames.Yes)
fwdButtons.resetDial(fwdButtons.dial1)
fwdButtons.setDialPosition(fwdButtons.dial1, 5)
basic.showNumber(fwdButtons.dialPosition(fwdButtons.dial1))
depDisplay.initializeLcd()
depDisplay.lcdPrintLineString("DEP", 1, fwdSensors.lcd1)
depDisplay.lcdPrintQuadrantNumber(depDisplay.round(3.14159, 2), 2, fwdSensors.lcd1)
depDisplay.lcdClear(fwdSensors.lcd1)
