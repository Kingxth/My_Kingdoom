
#define GEAR_PIN A0
#define BRAKE_PIN A1
#define THROTTLE_PIN A2

#define ENCODER_CLK 2
#define ENCODER_DT 3

volatile long steeringTicks = 0;
volatile uint8_t previousAB = 0;

const int8_t encoderTable[16] = {
   0, -1,  1,  0,
   1,  0,  0, -1,
  -1,  0,  0,  1,
   0,  1, -1,  0
};

void readEncoder() {
  uint8_t currentAB =
    (digitalRead(ENCODER_CLK) << 1) |
     digitalRead(ENCODER_DT);

  uint8_t index = (previousAB << 2) | currentAB;

  steeringTicks += encoderTable[index];
  previousAB = currentAB;
}

void setup() {
  Serial.begin(115200);

  pinMode(GEAR_PIN, INPUT);
  pinMode(BRAKE_PIN, INPUT);
  pinMode(THROTTLE_PIN, INPUT);

  pinMode(ENCODER_CLK, INPUT_PULLUP);
  pinMode(ENCODER_DT, INPUT_PULLUP);

  previousAB =
    (digitalRead(ENCODER_CLK) << 1) |
     digitalRead(ENCODER_DT);

  attachInterrupt(
    digitalPinToInterrupt(ENCODER_CLK),
    readEncoder,
    CHANGE
  );

  attachInterrupt(
    digitalPinToInterrupt(ENCODER_DT),
    readEncoder,
    CHANGE
  );
}

void loop() {
  int gearRaw = analogRead(GEAR_PIN);
  int brake = analogRead(BRAKE_PIN);
  int throttle = analogRead(THROTTLE_PIN);

  int gear = (gearRaw * 6L) / 1024 + 1;

  if (gear > 6) {
    gear = 6;
  }

  long currentSteering;

  noInterrupts();
  currentSteering = steeringTicks;
  interrupts();

  Serial.print("{\"gear\":");
  Serial.print(gear);

  Serial.print(",\"gearRaw\":");
  Serial.print(gearRaw);

  Serial.print(",\"brake\":");
  Serial.print(brake);

  Serial.print(",\"throttle\":");
  Serial.print(throttle);

  Serial.print(",\"steeringTicks\":");
  Serial.print(currentSteering);

  Serial.println("}");

  delay(20);
}

