# Car Simulator

## About the Project

Car Combat Simulator is a university project developed as part of an academic assignment. This project was made by **Maicol Stive, Sebastian Jaramillo, and me**

The main idea is to create a 3D car game where the player drives a vehicle, avoids enemies, and uses weapons using physical stuff.
The project was developed using JavaScript and Three.js to create the 3D world and control the game.

## Project Goals

One of the main goals of this project was to learn more about Arduino and how it can work with a computer program.
We wanted to explore different Arduino components and understand how they can be used in a real project, including:

- Analog inputs and sensors.
- Servo motors.
- Buttons and other electronic components.
- Reading data from Arduino.
- Connecting physical controls with a computer game.

The idea is to make the game work with physical controls, such as a steering wheel and pedals, instead of using only a keyboard.
This project is also a way to practice programming, problem-solving, and teamwork.

## Game Features

- 3D environment built with Three.js.### Keyboard Controls
- Vehicle movement and basic physics.
- Multiple camera views.
- Enemy cars and motorcycles.
- Shooting system.
- Health and speed indicators.
- Pause menu and Game Over screen.
- Keyboard controls.
- Arduino-based physical driving controller.
- Real-time communication between Arduino and the browser.


### Keyboard Controls

| Key             | Action             |
| --------------- | ------------------ |
| W / Arrow Up    | Accelerate         |
| S / Arrow Down  | Reverse            |
| A / Arrow Left  | Turn left          |
| D / Arrow Right | Turn right         |
| Shift           | Drift              |
| Space           | Shoot              |
| 1 - 6           | Change gear        |
| C               | Change camera view |
| V               | Look behind        |
| ESC             | Pause / Resume     |

## Technologies Used

- **JavaScript:** Main programming language.
- **Three.js:** Used to create the 3D environment and objects.
- **HTML and CSS:** Used for the interface, menus, and HUD.
- **Arduino:** Planned for physical controls and electronic components.
- **Python:** Planned as a connection between Arduino and JavaScript.

### Arduino Controller

The physical controller provides the following inputs:

| Component                   | Arduino Pin | Function             |
| --------------------------- | ----------- | -------------------- |
| Gear Selector Potentiometer | A0          | Select gears 1–6     |
| Brake Potentiometer         | A1          | Brake control        |
| Accelerator Potentiometer   | A2          | Acceleration control |
| Rotary Encoder CLK          | D2          | Steering input       |
| Rotary Encoder DT           | D3          | Steering input       |

The Arduino sends sensor readings through serial communication at 115200 baud.

The browser receives and processes this information using the Web Serial API, allowing the physical controller to interact with the game in real time.

## Hardware Components

The physical controller was built using:

- Arduino UNO compatible board.
- 3x B10K potentiometers.
- 1x incremental rotary encoder.
- Breadboard.
- Jumper wires.
- USB connection.
- Additional wiring for power and ground distribution.

## Circuit Documentation

The following images show the physical Arduino controller and its electronic components.

### Arduino Hardware Setup

![Arduino Hardware Setup](assets/arduino_1.jpeg)

### Physical Circuit Assembly

![Physical Circuit Assembly](assets/protoboard_1.jpeg)

###  Everything
![Physical Circuit ] (assets/todo.jpeg)

## Screenshots
The following screenshots showcase different features and views of the game.

### Main Menu

![Main Menu](assets/menu.png)

### Game HUD and Score

![Game HUD and Score](assets/score.png)

### First-Person Camera View

![First-Person Camera View](assets/fisrperson.png)

### Rear Camera View

![Rear Camera View](assets/backwards.png)

### Enemy Vehicles

![Enemy Vehicles](assets/enemies.png)

### Arduino Serial Communication

![Arduino Serial Communication](assets/arduinotest.png)


## Video Demonstration

This video was made for showing you how does it work.

https://youtu.be/meGhc2nq9X8
 
## Team

- Maicol Stive
- Sebastian Jaramillo
- Me

---

*This project was created for a university assignment as a way to learn about game development, programming, electronics, and Arduino.*


## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Kingxth/My_Kingdoom.git
```

### 2. Open the project folder

```bash
cd My_Kingdoom
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run the project

```bash
npm run dev
```

Open the local URL shown in your terminal to play the game.

### Requirements

- Node.js
- Git
- A modern web browser
