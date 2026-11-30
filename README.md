# dep-mauritania

MakeCode extension for the **DEP Mauritania breakout board**, a
circular, battery-powered robotics hub for the BBC micro:bit.

Slot a micro:bit into the board's edge connector and it gains motors, servos,
a relay, lights and sensor ports, all powered from the onboard rechargeable
battery. Everything is programmed from MakeCode with the blocks below.

The breakout board is part of the Digital Education Programme (DEP) robotics
kit and is not sold separately. This extension is
developed and maintained by [Forward Education](https://forwardedu.com).

### ~ reminder

![works with micro:bit V2 only image](https://makecode.microbit.org/static/v2/v2-only.png)

The breakout board works with **micro:bit V2 only**.

### ~

## What's on the board

| Port | What you plug in | Blocks |
|---|---|---|
| 2 × motor ports | TT gearmotors with encoders | Motors |
| 3 × servo ports | 180°, 270° or continuous-rotation servos (4.8–6 V) | Motors |
| 3-pin header | a Dupont/JR servo (3.3–6 V rated — the header supplies 3.3 V) or a NeoPixel strip | Motors / Display & Lights |
| 1 × relay port | A device to switch on and off | Display & Lights → more |
| 4 × Jacdac ports | The kit's Jacdac modules (below), or any Jacdac module | Sensors, Buttons |
| 5-pin header | Up to 3 extra on/off signals | Sensors → more |
| 4-pin header | I2C devices (use the micro:bit's own I2C blocks), or a NeoPixel strip | — / Display & Lights |
| Battery | 1S LiPo, charges over USB | Sensors → more |

> The Jacdac ports are powered from the board's battery. Plug in Jacdac modules,
> but don't connect a second power source to them, such as another breakout board
> or a Jacdac battery pack.

## Add the extension

1. Open [makecode.microbit.org](https://makecode.microbit.org/)
2. Click **Extensions** under the gearwheel menu
3. Search for `https://github.com/Forward-Education/pxt-dep-mauritania` and import

The **Motors**, **Display & Lights**, **Sensors** and **Buttons** categories appear in the
toolbox, with blocks for every device in the kit. This is the only extension a kit
project needs.

**Getting a newer version:** MakeCode adds the newest version when you add the
extension to a project, and the project keeps that version. MakeCode won't swap
it for a newer one while the project uses its blocks, so to move to a newer
version, start a new project and add the extension again.

## Example

Button **A** drives the robot in a 30 cm square. The NeoPixel strip shows
green while the battery is healthy and red when it's low.

```blocks
input.onButtonPressed(Button.A, function () {
    for (let i = 0; i < 4; i++) {
        fwdMotors.driveFor(FwdDepDirection.Forward, 30, FwdDepMoveUnit.Cm)
        fwdMotors.turnFor(FwdDepTurn.Right, 90)
    }
})
fwdLights.initStrip(8)
basic.forever(function () {
    if (fwdSensors.batteryLevel() < 20) {
        fwdLights.setAllPixels(0xff0000)
    } else {
        fwdLights.setAllPixels(0x00ff00)
    }
    basic.pause(1000)
})
```

## Blocks

### Kit modules

These Jacdac modules come with the kit and their blocks are included in this
extension. Plug a module into any Jacdac port with a Jacdac cable. Each block
has a dropdown (`sonar1`, `dial1`, …) for when more than one of the same module
is plugged in.

| Module | Category | Example block |
|---|---|---|
| Line sensor | Sensors | `line1 detects a line` |
| Sonar (distance) | Sensors | `sonar1 distance (cm)` |
| Colour sensor | Sensors | `color1 red %` |
| Soil moisture | Sensors | `moisture1 moisture level (%)` |
| Rotary dial | Buttons | `on dial1 rotated ↻`, `reset dial1 position` |
| D-pad | Buttons | `on dpad1 up pressed` |
| LCD screen | Display & Lights | `print text "Hello" on line 1 of lcd1` |

```sig
fwdSensors.sonarDistanceCm(fwdSensors.sonar1)
```
The distance the sonar measures, in centimetres, as a whole number.

```sig
fwdSensors.sonarIsPastCm(fwdSensors.sonar1, fwdEnums.OverUnder.Under, 20)
```
True when the sonar distance is over or under a number of centimetres.

```sig
fwdSensors.lineDetected(fwdSensors.line1)
```
True when the line sensor detects a line, false when it does not.

```sig
fwdSensors.color1.color(fwdSensors.RedGreenBlue.Red)
```
How much red, green or blue the colour sensor sees, as a percentage.

```sig
fwdSensors.moisture1.moistureLevel()
```
The soil moisture, as a percentage.

```sig
fwdButtons.dialPosition(fwdButtons.dial1)
```
How far the dial has been turned, in clicks: clockwise adds 1, anticlockwise
takes 1 away.

```sig
fwdButtons.resetDial(fwdButtons.dial1)
```
Set the dial's position back to 0. There is also **set dial position to**, to
start from any number. If a dial is unplugged and plugged back in, reset it again.

```sig
fwdSensors.dpad1.fwdOnPressed(FwdDpadDirection.Up, function () {})
```
Runs when a D-pad direction is pressed.

```sig
depDisplay.lcdPrintLineString("Hello", 1, fwdSensors.lcd1)
```
Shows text on a line of the LCD screen. The LCD blocks are in **Display & Lights**.

### Driving

These blocks use the encoders to travel a measured distance, so the robot goes
the same distance whether the battery is full or nearly flat.

```sig
fwdMotors.driveFor(FwdDepDirection.Forward, 20, FwdDepMoveUnit.Cm)
```
Drive both motors a set distance, then stop — in centimetres, wheel rotations
or seconds. The program waits until the robot has finished moving.

```sig
fwdMotors.turnFor(FwdDepTurn.Right, 90)
```
Turn the robot on the spot by a number of degrees, then stop.

```sig
fwdMotors.startDriving(FwdDepDirection.Forward)
```
Start driving and keep going until told to stop.

```sig
fwdMotors.stopDriving()
```
Stop both motors.

```sig
fwdMotors.setDriveSpeed(40)
```
Set the speed the driving blocks use, 1–40 %.

```sig
fwdMotors.setDistancePerRotation(21.36)
```
How far the robot travels for one full turn of its wheels. The default matches
the wheels in the kit. To measure your own: mark a wheel, roll the robot
forward exactly one wheel turn, and measure how far it moved.

```sig
fwdMotors.setWheelSpacing(13.5)
```
The distance between the two wheels, used to work out turns. The default
(13.5 cm) is tuned for the kit car: a little less than the tape-measured
13.85 cm, because the tyres scrub as the car pivots. If turns go too
far, make it smaller; if they stop short, make it bigger. To tune it: turn
360°, see how far the robot really turned, and set
`new spacing = old spacing × 360 ÷ degrees turned`.

> **Why 40 %?** The driving blocks are limited to 40 % speed (about 11 cm/s) so
> that encoder counting stays reliable. The `set motor` and `drive left/right`
> blocks below are not limited, but they don't measure distance.

> Turning on the spot slips more than driving straight, so expect a few degrees
> of error on a turn. Driving straight is accurate to a few millimetres.

### Motors

```sig
fwdMotors.setMotorSpeed(FwdDepMotor.M1, 50)
```
Run a motor at a speed from `-100` to `100` %. Positive is forward.

On the car in the kit, **motor 1 is the right wheel** (port J5) and **motor 2
is the left wheel** (port J6). The two motors are mounted facing opposite ways,
so motor 2 starts out reversed: "forward" drives the car forward on both.

```sig
fwdMotors.tank(50, 50)
```
Run both motors at once (tank drive): left = motor 2, right = motor 1.

```sig
fwdMotors.setReversed(FwdDepMotor.M2, true)
```
Reverse which way a motor turns for "forward". Motor 2 starts reversed, which
is right for the kit car. If you build something else and a motor runs
backwards, change it here.

```sig
fwdMotors.stopMotor(FwdDepMotor.M1, FwdDepStopMode.Brake)
```
Stop a motor, braking (short the windings) or coasting (freewheel).

```sig
fwdMotors.stopAll()
```
Stop both motors (brake).

### Servos and relay

In **Motors**, the black servos that plug into the servo ports are under
**Jacdac Servos (black)**, and the blue servo with a Dupont plug is under
**Header Servo (blue)**. The relay is under **Display & Lights → more**.

```sig
fwdMotors.servoPort1.setType(FwdDepServoType.Positional180)
```
Tell the board what kind of servo is on a servo port: a **180° servo** (most 9 g
servos), a **270° servo**, or a **continuous rotation servo**. The port starts as
270°. Set the type once at the start of the program.

```sig
fwdMotors.servoPort1.setAngle(90)
```
Move a servo port (1–3) to an angle. 0–180 for a 180° servo, 0–270 for a 270° one.

```sig
fwdMotors.servoPort1.runAt(50)
```
Run a continuous-rotation servo at a speed, −100 % to 100 %. 0 stops it.

```sig
fwdMotors.servoPort1.release()
```
Stop driving the servo. A positional servo stops holding its angle (and stops
drawing current); a continuous servo stops turning.

#### Servo on the 3-pin header

The 3-pin header takes a servo plug directly (signal on P2). The header supplies
**3.3 V**, so use a servo rated for 3.3–6 V. One servo only.

```sig
fwdMotors.setHeaderServoType(FwdDepServoType.Positional180)
```
```sig
fwdMotors.setHeaderServoAngle(90)
```
```sig
fwdMotors.runHeaderServo(50)
```
```sig
fwdMotors.releaseHeaderServo()
```
Same four operations for the header servo.

```sig
fwdMotors.setRelay(true)
```
Switch the relay port on or off.

> The servo and relay ports are served by the board's onboard Jacdac brain,
> which takes a few seconds to connect after power-on. If a servo doesn't move
> in the first moments of a program, give it a short `pause` on start.

### Encoders

The motors count how far they have turned, so your program can drive a set
distance or measure speed. These blocks are in **Motors**.

```sig
fwdSensors.encoderCount(FwdDepEncoder.M1)
```
The encoder count for a motor since reset. Forward counts up.

```sig
fwdSensors.resetEncoder(FwdDepEncoder.M1)
```
Reset a motor's encoder count to zero.

```sig
fwdSensors.speedRPM(FwdDepEncoder.M1)
```
The motor speed in revolutions per minute of the output shaft.

```sig
fwdSensors.setCountsPerRevolution(1680)
```
How many encoder counts equal one full turn of the wheel. The default (1680)
is right for the motors in the kit — you only need this block if you fit
motors with a different gearbox.

### Battery

Under **Sensors → more**.

```sig
fwdSensors.batteryVoltage()
```
The battery voltage in volts.

```sig
fwdSensors.batteryLevel()
```
The battery charge level as a percentage (3.3 V = 0 %, 4.2 V = 100 %).

### Status light

The small light on the board shows power, battery and charging, and whether the
micro:bit is talking to the board. It isn't controlled by blocks.

| What you see | What it means |
|---|---|
| Off, with a faint green blink about twice a second | All good: the board is on and the micro:bit program is connected |
| Slow red breathing | Waiting for the micro:bit. Check it is seated and running a program made with this extension |
| Slow green breathing | Charging (USB plugged in), with the switch on or off |
| Steady green | Fully charged (USB plugged in) |
| Slow yellow blink | Battery low: charge it soon |
| Fast red blink | Battery very low: charge it now. Motors and servos may not work properly |
| Steady red | Motor problem: the motor driver has shut itself off, usually because a motor is jammed, a motor cable is damaged, or the driver is too hot. Stop the motors, check the cables, and let the board cool |
| Seven quick blue blinks | The board is identifying itself (for example, from the Jacdac dashboard) |
| Fast green blinking that doesn't stop | The board needs attention: contact Forward Education |
| Completely off | Switched off and not plugged in, or the battery is flat |

If more than one applies, the light shows the most important: a motor problem
first, then battery and charging, then the connection to the micro:bit. For
example, while charging it shows green even if no program is running.

Also normal: one slow green blink when the board powers up, and one short blue
glow about a second after switching off while a micro:bit was running (the board
resets itself).

### Lights

NeoPixel blocks drive a strip plugged into the 3-pin header, or into the
4-pin header.

```sig
fwdLights.initStrip(8, FwdDepStripHeader.ThreePin)
```
Set up the strip and choose the header it is plugged into. Brightness starts at
25 % so that a long strip stays inside the header's power budget.

**Strip on the 4-pin header.** Plug the strip onto the bottom three pins of the
4-pin header (data, +, −) and leave the top pin empty. This frees the 3-pin
header for a servo, so a strip and a Dupont servo can be used together. The
catch: once the strip has been lit there, the micro:bit's I2C stops working
until the micro:bit restarts, so the **5-pin header** blocks and any I2C device
can't be used in the same program.

```sig
fwdLights.setAllPixels(0x00ff00)
```
Set every pixel to a color.

```sig
fwdLights.setPixel(0, 0xff0000)
```
Set one pixel to a color (pixel 0 is closest to the board).

```sig
fwdLights.clearPixels()
```
Turn all pixels off.

```sig
fwdLights.rotatePixels(1)
```
Move every pixel's color along the strip, wrapping around.

```sig
fwdLights.setBrightness(64)
```
Set the strip brightness, 0–255.

```sig
fwdLights.rgb(255, 128, 0)
```
Make a color from red/green/blue parts (under Display & Lights → more).

> The three headers share about half an amp. That lights roughly 8 pixels at
> full-brightness white, or around 30 at the default brightness. Going over
> that dims the strip; it can't harm the board.

### 5-pin header

Three extra on/off signals, under **Sensors → more**.

```sig
fwdSensors.expanderWrite(FwdDepExpanderPin.P1, 1)
```
Set a header pin high or low (makes it an output).

```sig
fwdSensors.expanderRead(FwdDepExpanderPin.P1)
```
Read a header pin (makes it an input).

```sig
fwdSensors.expanderPullUp(FwdDepExpanderPin.P1, true)
```
Turn the internal pull-up on or off for a header pin. Current boards have
pull-ups built in that are always on, so an unconnected pin reads 1 and this
block has no effect; it is only needed on early boards.

```sig
fwdSensors.expanderConnected()
```
Whether the header's expander chip answers on the I2C bus. It runs from the
battery, so it only answers while the board is switched on.

## Use as Extension

This repository can be added as an **extension** in MakeCode:

- open [https://makecode.microbit.org/](https://makecode.microbit.org/)
- click on **New Project**
- click on **Extensions** under the gearwheel menu
- search for **https://github.com/Forward-Education/pxt-dep-mauritania** and import

## Edit this project

To edit this repository in MakeCode:

- open [https://makecode.microbit.org/](https://makecode.microbit.org/)
- click on **Import** then click on **Import URL**
- paste **https://github.com/Forward-Education/pxt-dep-mauritania** and click import

#### Metadata (used for search, rendering)

- for PXT/microbit

<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
