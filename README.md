# COC Builder Manager

A comprehensive Clash of Clans Builder Tracker built with Next.js, TypeScript, Tailwind CSS, MongoDB, and Mongoose.

## Features

### Account Management
- Create unlimited game IDs/accounts with custom names
- Add, rename, and delete game IDs
- Each ID has independent builder settings
- Custom builder count (5, 6, 7, etc.) for each ID
- Enable/disable Pet House for each account
- Reorder accounts with drag-and-drop

### Builder Tracking
- Add upgrades with duration (days, hours, minutes)
- Track total, busy, and free builders
- Live countdown for every busy builder
- Visual builder slots display
- Battery-style progress bar showing upgrade completion
- Edit, cancel, or delete active upgrades
- Automatic builder release when upgrade finishes

### Laboratory & Pet House
- Track laboratory research progress
- Track Pet House upgrades
- Separate upgrade slots for research and pets
- Real-time countdown timers
- Progress visualization with glow effects

### Progress Page
- **3-Column Layout**: Builders (2-grid), Laboratory, Pets
- **Time-Based Sorting**: Sorted by completion time (earliest first)
- **12h/24h Filter**: View upgrades completing in next 12 or 24 hours
- **Color-Coded Themes**:
  - Builders: Amber/gold accents
  - Laboratory: Purple accents
  - Pets: Pink accents
- **Beautiful Empty States**: Icon-based placeholders with helpful messages
- **Gradient Cards**: Builders displayed in 2-column grid with stunning design
- **Vertical Lists**: Laboratory and pets in compact list format
- **Real-Time Updates**: Progress updates live every second

### Dashboard
- Dark, responsive design inspired by Clash of Clans
- Overview panel showing total accounts, builders, and availability
- Availability panels for builders, laboratory, and pet house
- Quick navigation to manage upgrades
- Account order saved in database

### Data Persistence
- All data saved permanently in MongoDB
- Account order synced across devices
- Real-time data fetching every 30 seconds

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling

## Getting Started

### Prerequisites

- Node.js installed
- MongoDB connection string

### Installation

1. Clone the repository
```bash
git clone https://github.com/smfahimbd/COC-Builder-Manager.git
cd COC-Builder-Manager
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env` file in the root directory:
```
MONGODB_URI=your_mongodb_connection_string
```

4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Home Page
1. Click "+ Add account" to create a new village account
2. Enter a custom name and builder count
3. Enable Pet House if available
4. View availability panels for quick status
5. Click on an account to manage its upgrades

### Managing Upgrades
1. Click "+ Add builder upgrade" to start tracking a builder upgrade
2. Enter duration in days, hours, and minutes
3. Click the timer icon to manage all upgrades
4. Edit upgrade duration or delete as needed
5. Start laboratory research or pet upgrades from the special slots

### Progress Page
1. Navigate to "Builder progress" from the home page
2. Use the 12h/24h filter to view upcoming completions
3. View builders in 2-column grid cards
4. Monitor laboratory research in the purple-themed column
5. Track pet upgrades in the pink-themed column
6. Beautiful empty states guide you when columns are empty

## License

MIT
