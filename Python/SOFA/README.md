# SOFA - Real-Time Location Sharing

A real-time location sharing application developed with Python, FastAPI, JavaScript, HTML and CSS, designed to help people stay connected and find each other during SOFA 2026.

## About the Project

SOFA is a location-sharing system that allows users to see each other's positions in real time through a shared map.
The app-web is designed for environments where Wi-Fi connectivity may not be available. Users can share their GPS locations through the server using mobile data or another available Internet connection.

The project also includes an automated web scraper that collects exhibitor information from the official SOFA website, organizing the information by exhibition pavilion and generating a local dataset.

## Features

- Real-time location sharing using WebSockets.
- GPS-based user positioning.
- Live location updates between connected users.
- FastAPI backend and WebSocket connection management.
- Automatic exhibitor data extraction.
- Exhibition information organized by pavilion.
- Interactive web interface.
- Local JSON data storage.

## Technologies

- Python
- FastAPI
- WebSockets
- JavaScript
- HTML5
- CSS3
- BeautifulSoup4
- Requests

## Requirements

- Python 3.10 or higher.
- An Internet connection to access the server.
- A browser with geolocation support.

## Installation

1. Clone or download the repository.
2. Navigate to the project directory.
3. Install the dependencies:

   `pip install -r requirements.txt`

4. Start the server:

   `uvicorn server:app --host 0.0.0.0 --port 8000`

5. Open `http://localhost:8000` in your browser.

## Important Notes

- Location sharing requires an active connection to the server.
- GPS positioning does not require Wi-Fi, but devices need a way to communicate with the server.
- Browser geolocation generally requires HTTPS or localhost.
- The application is designed as an experimental location-sharing tool for SOFA 2026.
