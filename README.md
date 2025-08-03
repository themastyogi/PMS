# Personal Management System (PMS)

A comprehensive web-based personal management application that helps you organize your documents, tasks, expenses, income, and customer relationships in one place.

## Features

### 📊 Dashboard
- **Cash Flow Overview**: View total income, expenses, and net balance
- **Task Summary**: See pending and completed tasks at a glance
- **CRM Summary**: Track total contacts and active leads
- **Document Summary**: Monitor uploaded documents
- **Recent Activity Feed**: Stay updated with latest actions

### 📁 Document Management
- **HTML File Upload**: Drag and drop or click to upload HTML files
- **Document Viewer**: View uploaded HTML documents in a modal
- **Document Organization**: Keep all your HTML documents organized
- **Easy Access**: Quick view and delete functionality

### ✅ Task Management
- **Create Tasks**: Add tasks with title, description, due date, and priority
- **Task Reminders**: Set reminders for important tasks
- **Priority Levels**: High, Medium, Low priority classification
- **Task Status**: Mark tasks as completed or track pending ones
- **Overdue Detection**: Automatic detection of overdue tasks
- **Filtering**: Filter tasks by All, Pending, Completed, or Overdue

### 💰 Expense Tracking
- **Expense Categories**: Food, Transport, Entertainment, Utilities, Other
- **User Splitting**: Distribute expenses among multiple users
- **Monthly Summary**: Track expenses by month
- **Category Filtering**: Filter expenses by category
- **Detailed Records**: Store expense title, amount, date, and category

### 💵 Income Management
- **Income Sources**: Track salary, freelance, investment, and other income
- **Monthly Tracking**: Monitor income by month
- **Category Classification**: Organize income by source
- **Cash Flow Integration**: Contributes to overall financial overview

### 👥 CRM Management
- **Contact Management**: Store contact information (name, email, phone, company)
- **Status Tracking**: Lead, Prospect, Customer status classification
- **Notes**: Add notes for each contact
- **Filtering**: Filter contacts by status
- **Lead Tracking**: Monitor active leads

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required - runs entirely in the browser

### Installation
1. Download or clone the repository
2. Open `index.html` in your web browser
3. Start using the application immediately!

### First Time Setup
1. The application will request notification permissions for task reminders
2. All data is stored locally in your browser using localStorage
3. No account creation or login required

## How to Use

### Dashboard
- The dashboard provides an overview of all your data
- Navigate between sections using the sidebar menu
- View recent activities in the activity feed

### Adding Documents
1. Go to the Documents section
2. Click the upload area or drag HTML files
3. Files will be stored and displayed in the documents list
4. Click "View" to see the document content
5. Click "Delete" to remove documents

### Managing Tasks
1. Go to the Tasks section
2. Click "Add Task" to create a new task
3. Fill in the task details:
   - Title (required)
   - Description (optional)
   - Due date and time (required)
   - Priority level
   - Reminder (optional)
4. Use filters to view different task categories
5. Mark tasks as complete or delete them

### Tracking Expenses
1. Go to the Expenses section
2. Click "Add Expense" to record a new expense
3. Fill in the expense details:
   - Title
   - Amount
   - Category
   - Date
   - User splits (optional)
4. For user splits, add names and amounts for each person
5. View expense summaries and filter by category

### Recording Income
1. Go to the Income section
2. Click "Add Income" to record new income
3. Fill in the income details:
   - Source name
   - Amount
   - Category
   - Date
4. View income summaries and monthly totals

### Managing Contacts
1. Go to the CRM section
2. Click "Add Contact" to add a new contact
3. Fill in contact details:
   - Full name
   - Email
   - Phone (optional)
   - Company (optional)
   - Status (Lead/Prospect/Customer)
   - Notes (optional)
4. Filter contacts by status

## Data Storage

- **Local Storage**: All data is stored in your browser's localStorage
- **No Server**: No data is sent to external servers
- **Privacy**: Your data stays on your device
- **Backup**: Consider exporting data if needed (feature can be added)

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Features in Detail

### Task Reminders
- Set reminders when creating tasks
- Browser notifications for due tasks
- Automatic overdue detection
- Visual indicators for overdue tasks

### Expense Splitting
- Add multiple users to split expenses
- Track individual amounts for each person
- Useful for group expenses, roommates, etc.

### Activity Tracking
- Automatic logging of all actions
- Recent activity feed on dashboard
- Activity history with timestamps

### Responsive Design
- Works on desktop, tablet, and mobile
- Adaptive layout for different screen sizes
- Touch-friendly interface

## Customization

The application can be easily customized by modifying:
- `styles.css` for visual changes
- `script.js` for functionality modifications
- `index.html` for structural changes

## Future Enhancements

Potential features that could be added:
- Data export/import functionality
- Charts and graphs for financial analysis
- Calendar view for tasks
- Email integration for reminders
- Cloud storage options
- Multi-user support
- Advanced reporting

## Troubleshooting

### Common Issues

**Data not saving**: Ensure localStorage is enabled in your browser
**Notifications not working**: Check browser notification permissions
**Upload not working**: Ensure files are HTML format (.html or .htm)
**Layout issues**: Try refreshing the page or clearing browser cache

### Browser Settings

- Enable JavaScript
- Allow localStorage
- Grant notification permissions for task reminders
- Enable file uploads

## Support

This is a standalone application that runs entirely in your browser. For issues or questions:
- Check browser console for error messages
- Ensure all files are in the same directory
- Verify browser compatibility

## License

This project is open source and available under the MIT License.

---

**Note**: This application stores all data locally in your browser. Make sure to backup important data and be aware that clearing browser data will remove all stored information. 