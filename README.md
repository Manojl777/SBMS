
# SBMS - Seminar Block Management System

A web-based seminar room management system designed to
simplify seminar room bookings, prevent scheduling
conflicts, track room occupancy, and estimate resource
operating duration using custom tree data structures.

## Project Overview

SBMS manages five seminar rooms with operating hours
from 9:00 AM to 4:30 PM, divided into 30-minute slots.

The primary objective is to demonstrate the practical
application of advanced data structures in a real-world
resource management system.

## Features

- Date-wise seminar room booking
- Automatic booking clash detection
- Support for multiple-hour bookings
- Real-time booking dashboard
- Interactive seminar room schedule
- Room occupancy and availability tracking
- Room-wise utilization reports
- Estimated AC and electricity operating duration
- Booking cancellation
- Date and time validation
- Persistent browser storage using LocalStorage
- Responsive and modern user interface

## Data Structures Used

All three data structures are implemented from scratch
without external data structure libraries.

| Data Structure | Application |
|---|---|
| Interval Tree | Detection of overlapping bookings |
| Segment Tree | Occupancy tracking and range queries |
| Union Tree | Non-overlapping operating duration |

## Time Complexity

| Data Structure | Operation | Complexity |
|---|---|---|
| Interval Tree | Insertion | O(h) |
| Interval Tree | Overlap Search | O(h) |
| Segment Tree | Slot Update | O(log n) |
| Segment Tree | Range Query | O(log n) |
| Union Tree | Interval Insertion | O(log n) |
| Union Tree | Total Duration Query | O(1) |

Here, h is the height of the Interval Tree and n is
the number of time slots. The unbalanced Interval Tree
has a worst-case complexity of O(n) in its booking count.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage
- Git and GitHub

## Project Structure

    SBMS/
    ├── index.html
    ├── style.css
    ├── js/
    │   ├── intervalTree.js
    │   ├── segmentTree.js
    │   ├── unionTree.js
    │   ├── bookingManager.js
    │   └── app.js
    ├── tests/
    │   └── test.html
    └── README.md

## How to Run

1. Clone or download the repository.
2. Open the project folder in VS Code.
3. Open index.html using Live Server.
4. Select a date and start booking seminar rooms.

## Current Version

Version 1.0.0 - Initial Release

Release Date: 20 December 2026

## Current Limitations

- Bookings are stored locally in the browser.
- Multi-user synchronization is not yet supported.
- Operating durations are estimated from booking
  schedules rather than measured power consumption.

## Future Enhancements

- User authentication
- Admin and lecturer dashboards
- Role-based access control
- Booking approval workflow
- Advanced analytics and visualization
- Booking history and search filters
- Downloadable reports
- Electricity consumption estimation
- Dark mode
- Backend and database integration

## Project Status

Actively under development.
