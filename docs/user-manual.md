# User Manual

While this project is primarily a backend API, it has been expanded to include a simple, experimental graphical user interface (GUI) for easier testing. 
You can interact with the system either through this web interface or directly via Visual Studio Code.

## Starting the Application

To run the system, you need to have Docker installed on your machine.

Navigate to the project's root folder.
Run the following command to start the containers in the background:
docker-compose up --build -d

## Testing Environment

Open the project folder in Visual Studio Code.

Go to the Extensions tab and install the REST Client extension.

Open the parking-app.rest file located in the root directory.

## How to Use the Pre-setup Tests

Variables: At the very top of the file, you will see variables like @baseUrl, @parkingSpotId, and @bookingId.
StartTime and endTime must be valid ISO date strings

These allow you to change target IDs in one place without modifying every single request manually.

Sending Requests: Above each HTTP method (e.g., GET, POST), you will see a small, clickable Send Request button provided by the extension.
Click it to execute the API call, and a new window will open to show the server's response.


## Testing via the Web GUI

Once the application is running, you can easily test the core functionalities visually.
Open your web browser.

Navigate to http://localhost:5003 (or the port specified in your configuration).
Use the interface to view spots, create bookings, and manage reservations directly.
