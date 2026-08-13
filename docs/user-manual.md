# 📖 User Manual

This is a backend-only application, there is no graphical user interface (GUI). Instead, can interact with the system using Docker and Visual Studio Code.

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
