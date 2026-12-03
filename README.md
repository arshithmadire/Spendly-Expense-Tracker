# Spendly
### Personal Expense Tracker

Spendly is a web-based personal expense management application developed using Python and Flask. It provides a simple interface for recording, organizing, and monitoring daily expenses through an interactive dashboard.

## Overview

Spendly helps users maintain a record of their expenses, review transactions, and understand their spending patterns. The application uses SQLite for local data storage and a responsive frontend for managing financial records.

## Features

- Expense creation, modification, and deletion
- Categorization of transactions
- Dashboard displaying expense summaries
- Transaction search and filtering
- Persistent data storage using SQLite
- Responsive user interface
- REST API for expense management

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, Flask |
| Frontend | HTML5, CSS3, JavaScript |
| Database | SQLite |
| API | Flask REST endpoints |
| Version Control | Git, GitHub |

## Project Structure

```text
Spendly-Expense-Tracker/
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/arshithmadire/Spendly-Expense-Tracker.git
cd Spendly-Expense-Tracker
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

### 3. Activate the Environment

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

Open the following address in your browser:

`http://127.0.0.1:5000`

The SQLite database is initialized automatically when the application runs.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | Retrieve expenses |
| POST | `/api/expenses` | Add an expense |
| PUT | `/api/expenses/<id>` | Update an expense |
| DELETE | `/api/expenses/<id>` | Delete an expense |

## Future Enhancements

- Monthly and yearly spending analytics
- Budget planning and tracking
- Expense reports and CSV export
- Data visualization and spending trends
- User authentication and personalized accounts

## Author

**Arshith Madire**

GitHub: [arshithmadire](https://github.com/arshithmadire)

## License

This project is available for educational and personal use.