import React, { useState } from 'react';
import { 
  AppProvider, Page, Card, Button, TextField, DataTable, Layout, 
  Modal, FormLayout, Badge, Select, Box, BlockStack, Spinner
} from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';

function StockScanner() {
  const [barcode, setBarcode] = useState('');
  const [stockData, setStockData] = useState([]);
  const [activeModal, setActiveModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [loading, setLoading] = useState(false);

  const productVariants = [
    { label: 'Blue / Size M', value: 'BLUE_M', barcode: '1234567890123' },
    { label: 'Blue / Size L', value: 'BLUE_L', barcode: '1234567890124' },
    { label: 'Red / Size M', value: 'RED_M', barcode: '1234567890125' },
    { label: 'Red / Size L', value: 'RED_L', barcode: '1234567890126' },
  ];

  const handleScan = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/stock/${barcode}`);
      const result = await response.json();
      
      if (result.success) {
        setStockData(result.data);
        setActiveModal(true);
      }
    } catch (error) {
      const mockStock = [
        { location: 'Amsterdam Store', stock: 5, available: true },
        { location: 'Maastricht Store', stock: 0, available: false },
        { location: 'Central Warehouse', stock: 12, available: true },
      ];
      setStockData(mockStock);
      setActiveModal(true);
    }
    setLoading(false);
  };

  const handleVariantChange = (value) => {
    setSelectedVariant(value);
    const variant = productVariants.find(v => v.value === value);
    if (variant) {
      setBarcode(variant.barcode);
      handleScan();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const requestData = {
        barcode: barcode,
        quantity: parseInt(quantity),
        customer: {
          name: customerName,
          email: customerEmail
        },
        source: 'warehouse',
        destination: 'amsterdam'
      };

      const response = await fetch('http://localhost:5000/api/stock-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      const result = await response.json();
      
      if (result.success) {
        alert(`✅ Stock Request Created!\n\nRequest ID: ${result.requestId}`);
        setActiveModal(false);
        setCustomerName('');
        setCustomerEmail('');
        setQuantity('1');
      }
    } catch (error) {
      alert('❌ Request failed. Please try again.');
    }
    setLoading(false);
  };

  const getStatusBadge = (available) => {
    return available ? 
      <Badge status="success">Available</Badge> : 
      <Badge status="critical">Out of Stock</Badge>;
  };

  return (
    <AppProvider>
      <Page title="📦 Stock Request Scanner">
        <Layout>
          <Layout.Section>
            <Card title="1. Scan Product" sectioned>
              <BlockStack gap="400">
                <TextField
                  label="Barcode"
                  value={barcode}
                  onChange={setBarcode}
                  placeholder="Scan or enter product barcode"
                  autoFocus
                />
                
                <Select
                  label="Product Variant"
                  options={productVariants}
                  value={selectedVariant}
                  onChange={handleVariantChange}
                  placeholder="Select color/size variant"
                />
                
                <Button primary onClick={handleScan} disabled={loading}>
                  {loading ? <Spinner size="small" /> : 'Check Stock'}
                </Button>
              </BlockStack>
            </Card>
          </Layout.Section>

          {stockData.length > 0 && (
            <Layout.Section>
              <Card title="2. Stock Availability" sectioned>
                <DataTable
                  columnContentTypes={['text', 'numeric', 'text']}
                  headings={['Location', 'Available Stock', 'Status']}
                  rows={stockData.map(item => [
                    item.location,
                    item.stock,
                    getStatusBadge(item.available)
                  ])}
                />
                <Box padding="400">
                  <Button primary onClick={() => setActiveModal(true)}>
                    Request Stock Transfer
                  </Button>
                </Box>
              </Card>
            </Layout.Section>
          )}
        </Layout>

        <Modal
          open={activeModal}
          onClose={() => setActiveModal(false)}
          title="Create Stock Request"
          primaryAction={{
            content: loading ? 'Submitting...' : 'Submit to Odoo',
            onAction: handleSubmit,
            disabled: loading
          }}
        >
          <Modal.Section>
            <FormLayout>
              <TextField label="Product Barcode" value={barcode} disabled />
              <TextField label="Quantity" type="number" value={quantity} onChange={setQuantity} min={1} />
              <TextField label="Customer Name" value={customerName} onChange={setCustomerName} />
              <TextField label="Customer Email" type="email" value={customerEmail} onChange={setCustomerEmail} />
            </FormLayout>
          </Modal.Section>
        </Modal>
      </Page>
    </AppProvider>
  );
}

export default StockScanner;