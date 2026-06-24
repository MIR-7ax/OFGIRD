# EcoGrid – Off-Grid Energy Planning & Monitoring

> Sustainable energy solutions for a greener tomorrow. Plan, monitor, and optimize your off-grid energy systems with cutting-edge tools and expert guidance.

## 🌱 Overview

EcoGrid is a comprehensive web-based platform that empowers individuals, communities, and small businesses to design and manage off-grid renewable energy systems. Whether you're setting up solar panels, wind turbines, battery storage, or hybrid systems, EcoGrid provides the tools to plan efficiently and monitor performance in real-time.

### Key Features
- **🔧 Advanced Planning Tools** – Design custom energy systems by selecting components (solar, wind, storage, inverters)
- **📊 Real-time Monitoring** – Track energy production, consumption, and storage levels with intuitive dashboards
- **💰 ROI Calculator** – Make informed financial decisions with detailed projections and return on investment analysis
- **⚡ Load Management** – Optimize energy usage with smart load balancing and consumption recommendations
- **📱 Responsive Design** – Works seamlessly on desktop, tablet, and mobile devices

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/MIR-7ax/OFGIRD.git
cd OFGIRD

# Install dependencies
npm install

# Start the server
node backend/server.js
```

The app will be available at `http://localhost:5000/`

---

## 📁 Project Structure

```
├── frontend/
│   ├── index.html           # Landing page
│   ├── planner.html         # Energy system designer
│   ├── planner.js           # Planner logic & component management
│   ├── solar-monitor.html   # Energy monitoring dashboard
│   ├── about.html           # About page
│   ├── blogs.html           # Blog articles
│   ├── contact.html         # Contact form
│   ├── in.html              # Login page
│   └── script.js            # Global utilities
│
├── backend/
│   ├── server.js            # Express server & main routes
│   ├── database.js          # File-based database operations
│   ├── models/
│   │   ├── planner.js       # Energy system components & projects CRUD
│   │   └── logs.js          # Energy metrics & logging
│   ├── routes/
│   │   ├── planner.js       # /api/planner endpoints
│   │   ├── logs.js          # /api/logs endpoints
│   │   └── export.js        # /api/export endpoints
│   └── data/                # JSON data storage
│
└── package.json             # Dependencies (Express, CORS, body-parser)
```

---

## 🔌 API Endpoints

### Planner
- `GET /api/planner/components` – Get all available components
- `GET /api/planner/components/category/:category` – Get components by category
- `POST /api/planner/projects` – Save a new energy project
- `GET /api/planner/projects` – Get all projects
- `GET /api/planner/projects/:id` – Get project by ID
- `PUT /api/planner/projects/:id` – Update project
- `DELETE /api/planner/projects/:id` – Delete project

### Users & Contact
- `GET /api/users` – Get all users
- `POST /api/users` – Create new user
- `POST /api/contact` – Submit contact message

### Health
- `GET /api/health` – Server health check

---

## 💾 Data Storage

Currently, EcoGrid uses **file-based JSON storage** for simplicity:
- `backend/data/users.json` – User accounts
- `backend/data/messages.json` – Contact form submissions
- `backend/data/planner_projects.json` – Energy system projects
- `backend/data/planner_components.json` – Available components (solar, wind, batteries, inverters)
- `backend/data/logs.json` – Energy metrics and monitoring data

> **Note:** SQLite3 is declared in `package.json` but not yet implemented. Future versions may migrate to a relational database.

---

## 🎨 Features in Detail

### Energy Planner
- Drag-and-drop interface to select and configure energy components
- Real-time calculation of total power output, storage capacity, and project cost
- Support for multiple component types:
  - 🔆 Solar Panels (250W–500W)
  - 💨 Wind Turbines (1kW–5kW)
  - 🔋 Battery Storage (Lithium-ion, 5kWh–50kWh)
  - ⚙️ Hybrid Inverters (5kW–10kW)
- Save and manage multiple project configurations

### Monitoring Dashboard
- Real-time energy production metrics
- Consumption patterns and trends
- Storage level monitoring
- Performance insights and optimization recommendations

---

## 🌍 Environment Variables

No environment configuration required for basic setup. Defaults:
- `PORT=5000` – Server port (can override with `process.env.PORT`)

---

## 📝 Usage Example

1. **Plan Your System:**
   - Navigate to `http://localhost:5000/planner`
   - Select components from the left panel
   - Drag them into the workspace
   - Review total power, storage, and cost

2. **Save Your Project:**
   - Click "Save Project"
   - Enter project name, location, and description
   - Submit to store in the database

3. **Monitor Performance:**
   - Go to the monitoring dashboard
   - View real-time energy metrics
   - Track consumption and optimize usage

4. **Get Information:**
   - Visit the About page for mission & team info
   - Read blogs for tips and insights
   - Contact us for support

---

## 🔮 Roadmap

- [ ] User authentication & accounts
- [ ] Real-time WebSocket updates for monitoring
- [ ] Database migration to SQLite3 / PostgreSQL
- [ ] Advanced analytics and forecasting
- [ ] Mobile app (React Native)
- [ ] IoT device integration
- [ ] Export reports (PDF, CSV)

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests to improve EcoGrid.

---

## 📄 License

ISC License – See `package.json` for details.

---

## 💬 Support

For questions or support:
- 📧 Email: info@ecogrid.com
- 🌐 Website: [ecogrid.com](#)
- 📱 Contact form: `http://localhost:5000/contact.html`

---

## 🙏 Acknowledgments

Built with ❤️ for sustainable energy independence.

---

**Happy Energy Planning! 🌍⚡**
