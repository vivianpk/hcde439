// variable that will hold the serial port object 
let port;
// variable for the on-screen "Connect" button
let connectBtn;
// most recent potentiometer reading from the Arduino
let potValue = 0;
// most recent button state from the Arduino 
let buttonPressed = 0;
// Last brightness Arduino was set to, -1 if hasn't been set yet
let lastBrightness = -1;

// setup() runs once when the page loads
function setup() {
  // makes 600 x 400 pixel drawing canvas
  createCanvas(600, 400);
  // Create a serial port object 
  port = createSerial();
  // creates HTML button to choose the Arduino's port 
  connectBtn = createButton("Connect to Arduino");
  // puts connect button in the top-left corner 
  connectBtn.position(10, 10);
  // when button is clicked, runs the connect() function
  connectBtn.mousePressed(connect);
}

// opens serial port if closed, closes it if open
function connect() {
  // check if port is currently closed
  if (!port.opened()) {
    // opens port at 9600 baud to match Serial.begin(9600) in the firmware
    port.open(9600);
  } else {
    // otherwise close port
    port.close();
  }
}

// translates mouse movement, potentiometer, and button to screen output and LED
function draw() {
  // reads one complete line from Arduino 
  let line = port.readUntil("\n");
  // processes lines while there are any waiting, so always have newest data
  while (line.length > 0) {
    // removes newline/whitespace and split continuous string into two values
    let parts = trim(line).split(",");
    // check message has exactly two parts
    if (parts.length === 2) {
      // converts first part into number for potentiometer state
      potValue = int(parts[0]);
      // converts second part into number and stores as button state
      buttonPressed = int(parts[1]);
    }
    // reads next waiting line
    line = port.readUntil("\n");
  }

  // checks button is held down
  if (buttonPressed === 1) {
    // turns background purple
    background(120, 60, 200);
  } else {
    // turns background gray
    background(30);
  }

  // converts analog potentiometer value to position on the canvas (left and right with 25px cushion)
  let ballX = map(potValue, 0, 1023, 25, width - 25);
  // sets ball color to white
  fill(255);
  // draws ball, 50 px diameter, middle of canvas height
  circle(ballX, height / 2, 50);

  // converst mouse x position (0 to total canvas width) into brightness (0 to 255)
  let brightness = int(map(mouseX, 0, width, 0, 255));
  // keeps brightness in 0-255 range even if the mouse is outside canvas
  brightness = constrain(brightness, 0, 255);

  // colors on-screen "LED" yellow, with associated brightness of real LED
  fill(brightness, brightness, 0);
  // draws on-screen LED in top right corner
  circle(width - 50, 50, 50);


  // only sends if port is open and brightness changed
  if (port.opened() && brightness !== lastBrightness) {
    // send brightness as text with a newline, firmware reads with readStringUntil
    port.write(brightness + "\n");
    // sets lastBrightness to avoid sending repetitive data
    lastBrightness = brightness;
  }

  // sets text color to white
  fill(255);
  // setd text size to 16 px
  textSize(16);
  // shows raw potentiometer reading
  text("Pot: " + potValue, 10, height - 60);
  // shows current button state
  text("Button: " + (buttonPressed ? "PRESSED" : "released"), 10, height - 40);
  // shows LED brightness being sent
  text("LED brightness (move mouse left/right): " + brightness, 10, height - 20);
}
