// Toolbox drawers. Colors and icons are copied from pxt-fwd-base/common/drawers.ts
// so this package renders identically alongside the module library.
// Do NOT change colors/icons here without changing fwd-base to match.
//
// DEP layout (agreed with the programme on 2026-11-30):
//   Motors            driving, DC motors, encoders, black Jacdac servos, blue header servo
//   Display & Lights  LCD, NeoPixels; relay port under "more"
//   Sensors           kit sensors; battery and 5-pin header under "more"
// Blocks are moved between drawers with blockNamespace, so their JavaScript
// names (fwdSensors.encoderCount, fwdLights.setPixel, ...) do not change.

//% block="Motors"
//% groups='["Driving", "DC Motors", "Encoders", "Jacdac Servos (black)", "Header Servo (blue)"]'
//% color=#239DD1
//% icon="\uf013"
//% weight=201
namespace fwdMotors {}

//% block="Lights"
//% color=#CCBB00
//% icon="\uf0eb"
//% weight=200
namespace fwdLights {}

//% block="Display & Lights"
//% groups='["LCD", "NeoPixels", "Relay Port"]'
//% color=#CCBB00
//% icon="\uf0eb"
//% weight=200
namespace depDisplay {}

//% block="Sensors"
//% color=#5BA42D
//% icon="\uf1eb"
//% weight=202
namespace fwdSensors {}
