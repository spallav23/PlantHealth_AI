Backend Service (Node.js & Express)

This directory contains the Node.js backend for the Plant Health Analyzer. Its primary responsibilities are:

Providing a REST API endpoint for the React frontend.

Handling image file uploads from the user.

Forwarding the uploaded image to the Python prediction service.

Returning the analysis from the prediction service back to the frontend.

Setup and Installation

Navigate to the backend directory:

cd backend


Install dependencies:
Using npm:

npm install


Or using yarn:

yarn install


Environment Variables:
Create a .env file in this directory by copying the example:

cp .env.example .env


Ensure the PREDICTION_API_URL in your .env file points to the correct address where your Python prediction service is running.

Running the Server

For development (with automatic restarts):

npm run dev


This will start the server using nodemon, which automatically restarts the application when file changes are detected.

For production:

npm start


This will run the server using node.

The server will start on the port specified in your .env file (default is 5001).

API Endpoint

POST /api/plant/analyze

Description: Accepts an image file and returns a health analysis.

Request Type: multipart/form-data

Form Field: file (containing the image)

Success Response (200 OK):

{
  "prediction": "Tomato___Late_blight",
  "confidence": 0.9876,
  "is_healthy": false,
  "suggestions": "Late blight is a serious disease..."
}


Error Responses:

400 Bad Request: If no file is provided.

500 Internal Server Error: If the server fails to communicate with the prediction service or encounters another issue.