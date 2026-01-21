const express = require('express');
const router = express.Router();
const logsModel = require('../models/logs');
const plannerModel = require('../models/planner');

// Helpers
function pad(n){ return String(n).padStart(2, '0'); }
function formatLocal(ts){
  try{
    const d = new Date(ts);
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth()+1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
  }catch{ return String(ts||''); }
}
function fmtINR(num){
  if(typeof num !== 'number' || !isFinite(num)) return '-';
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

// Export planner data (text format per spec)
router.get('/plans', async (req, res) => {
  try {
    const plans = await plannerModel.projects.getAll();
    let exportData = '=== ECOGRID PLANNER EXPORT ===\n\n';
    plans.forEach((plan, idx) => {
      const name = plan.name || 'Untitled Plan';
      const sizing = plan.sizing || {}; // { daily, peak, pvSize, batSize, invSize }
      const costs = plan.costs || {};   // { capex }
      const createdAt = formatLocal(plan.createdAt || plan.updatedAt || new Date().toISOString());

      const dailyKWh = (typeof sizing.daily === 'number') ? `${sizing.daily.toFixed(2)} kWh` : '-';
      const peakW = (typeof sizing.peak === 'number') ? `${Math.round(sizing.peak)} W` : '-';
      const pvKW = (typeof sizing.pvSize === 'number') ? `${Number(sizing.pvSize).toFixed(2)} kW` : '-';
      const batKWh = (typeof sizing.batSize === 'number') ? `${Number(sizing.batSize).toFixed(2)} kWh` : '-';
      const invKW = (typeof sizing.invSize === 'number') ? `${Number(sizing.invSize).toFixed(2)} kW` : '-';
      const totalCost = fmtINR(costs.capex);

      exportData += `Plan #${idx+1}\n`;
      exportData += `Name: ${name}\n`;
      exportData += `Daily Energy: ${dailyKWh}\n`;
      exportData += `Peak Load: ${peakW}\n`;
      exportData += `PV Size: ${pvKW}\n`;
      exportData += `Battery Size: ${batKWh}\n`;
      exportData += `Inverter Size: ${invKW}\n`;
      exportData += `Total Cost: ${totalCost}\n`;
      exportData += `Created At: ${createdAt}\n\n`;
    });
    res.header('Content-Type', 'text/plain');
    res.header('Content-Disposition', 'attachment; filename="plans_export.txt"');
    res.send(exportData);
  } catch (error) {
    console.error('Export plans error:', error);
    res.status(500).send('Error exporting plans');
  }
});

// Export solar logs (text format per spec)
router.get('/logs', async (req, res) => {
  try {
    const logs = await logsModel.getAll(1000);
    let exportData = '=== ECOGRID SOLAR MONITOR EXPORT ===\n\n';
    logs.forEach((log, idx) => {
      const solar = Number(log.solar||0).toFixed(1);
      const grid = Number(log.grid||0).toFixed(1);
      const battery = Math.round(Number(log.battery||0));
      const ts = formatLocal(log.timestamp);
      exportData += `Log #${idx+1}\n`;
      exportData += `Solar: ${solar} kWh\n`;
      exportData += `Grid: ${grid} kWh\n`;
      exportData += `Battery: ${battery}%\n`;
      exportData += `Timestamp: ${ts}\n\n`;
    });
    res.header('Content-Type', 'text/plain');
    res.header('Content-Disposition', 'attachment; filename="solar_logs_export.txt"');
    res.send(exportData);
  } catch (error) {
    console.error('Export logs error:', error);
    res.status(500).send('Error exporting logs');
  }
});

module.exports = router;