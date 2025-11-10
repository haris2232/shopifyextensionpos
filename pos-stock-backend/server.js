const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Mock data - Document ke according
const mockStockData = {
  '1234567890123': [
    { location: 'Amsterdam Store', stock: 5, available: true },
    { location: 'Maastricht Store', stock: 0, available: false },
    { location: 'Central Warehouse', stock: 12, available: true }
  ],
  '1234567890124': [
    { location: 'Amsterdam Store', stock: 2, available: true },
    { location: 'Maastricht Store', stock: 1, available: true },
    { location: 'Central Warehouse', stock: 8, available: true }
  ]
};

let requests = [];

// API Routes - Document requirements ke according
app.get('/api/stock/:barcode', (req, res) => {
  const { barcode } = req.params;
  const stock = mockStockData[barcode] || [];
  res.json({ success: true, data: stock });
});

app.post('/api/stock-request', (req, res) => {
  const { barcode, quantity, customer, source, destination } = req.body;
  
  // Document ke according Odoo mein internal transfer create karega
  const requestId = `REQ-${Date.now()}`;
  const newRequest = {
    id: requestId,
    barcode,
    quantity,
    customer,
    source,
    destination,
    status: 'requested',
    createdAt: new Date().toISOString(),
    product: `Product ${barcode}`,
    timeline: ['requested']
  };
  
  requests.push(newRequest);
  
  res.json({
    success: true,
    requestId: requestId,
    message: 'Stock request created in Odoo as internal transfer',
    data: newRequest
  });
});

// Dashboard API
app.get('/api/requests', (req, res) => {
  res.json({ success: true, data: requests });
});

app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
});