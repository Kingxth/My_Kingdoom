#  Car - Xbox Joystick Control

A 3D driving simulator developed using **JavaScript and Three.js**. This project allows users to control a virtual car using an Xbox controller through the browser's Gamepad API.
The simulator includes a 3D environment, basic vehicle physics, acceleration, braking, steering, and a dynamic camera that follows the car.

## Features

- **3D Environment:** A virtual 3D world created with Three.js.
- **Joystick Support:** Connect and use compatible game controllers through the browser.
- **Steering System:** Control the car using the left analog stick.
- **Acceleration:** Increase the car's speed using the RT trigger.
- **Braking and Reverse:** Control braking and reverse movement using the LT trigger.
- **Dynamic Camera:** A smooth camera that follows the vehicle.
- **Real-Time Telemetry:** Display the current speed and controller input values.
- **3D Objects:** Includes lighting, shadows, a ground grid, and randomly placed obstacles.

## echnologies 

- **HTML5:** Defines the structure of the application.
- **CSS3:** Creates the user interface and visual styles.
- **JavaScript:** Controls the simulator logic and basic vehicle physics.
- **Three.js (r128):** Creates and renders the 3D environment.
- **Gamepad API:** Connects the browser with the joystick.

## ontrols

| Xbox Controller | Action |
|---|---|
| Left Stick (Horizontal Axis) | Turn left and right |
| RT (Right Trigger) | Accelerate |
| LT (Left Trigger) | Brake and move backwards |

## 📊 Telemetry Panel

The simulator includes a small information panel that displays:

- **Controller Status:** Shows if the joystick is connected or disconnected.
- **Speed:** Displays the estimated vehicle speed in km/h.
- **Steering:** Shows the current horizontal value of the left analog stick.
- **Pedals:** Displays the pressure values of the RT and LT triggers.

## Installation and Execution

### 1. Clone the repository

```bash
git clone https://github.com/Kingxth/My_Kingdoom.git
```

