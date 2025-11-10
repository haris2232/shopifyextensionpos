import { render } from 'preact';
import { useState } from 'preact/hooks';

export default async ({ shopify }) => {
  render(<Modal shopify={shopify} />, document.body);
};

function Modal({ shopify }) {
  const [barcode, setBarcode] = useState('');
  const [stockData, setStockData] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState('blue_m');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [loading, setLoading] = useState(false);

  const productVariants = [
    { label: 'Blue T-Shirt / Size M', value: 'blue_m', barcode: '1234567890123' },
    { label: 'Blue T-Shirt / Size L', value: 'blue_l', barcode: '1234567890124' },
    { label: 'Red Jacket / Size M', value: 'red_m', barcode: '1234567890125' },
  ];

  const locations = [
    { label: 'Amsterdam Store', value: 'amsterdam' },
    { label: 'Maastricht Store', value: 'maastricht' },
    { label: 'Central Warehouse', value: 'warehouse' },
  ];

  const handleScan = () => {
    setLoading(true);
    
    // Simulate API call with timeout
    setTimeout(() => {
      const mockStock = [
        { location: 'Amsterdam Store', stock: 5, available: true },
        { location: 'Maastricht Store', stock: 0, available: false },
        { location: 'Central Warehouse', stock: 12, available: true },
      ];
      setStockData(mockStock);
      setLoading(false);
    }, 1000);
  };

  const handleSubmit = () => {
    setLoading(true);
    
    // Simulate request submission
    setTimeout(() => {
      const requestId = `REQ-${Date.now()}`;
      alert(`✅ Stock Request Created!\nRequest ID: ${requestId}\nCustomer: ${customerName}\nProduct: ${barcode}`);
      shopify.modal.close();
      setLoading(false);
    }, 1500);
  };

  const handleVariantChange = (event) => {
    const value = event.target.value;
    setSelectedVariant(value);
    const variant = productVariants.find(v => v.value === value);
    if (variant) {
      setBarcode(variant.barcode);
      handleScan();
    }
  };

  return (
    <s-modal 
      heading="📦 Stock Request Scanner"
      primary-action={{ 
        content: loading ? "Submitting..." : "Submit Stock Request", 
        onAction: handleSubmit,
        disabled: loading || !customerName || !customerEmail
      }}
      secondary-actions={[{ 
        content: "Cancel", 
        onAction: () => shopify.modal.close(),
        disabled: loading
      }]}
    >
      <s-scroll-box>
        <s-box padding="base">
          
          {/* Barcode Input */}
          <s-text-field 
            label="Barcode"
            value={barcode}
            onInput={(e) => setBarcode(e.target.value)}
            placeholder="Scan or enter product barcode"
            disabled={loading}
          />
          
          {/* Variant Selection */}
          <s-choice-list 
            value={selectedVariant}
            onChange={handleVariantChange}
            title="Product Variant"
            disabled={loading}
          >
            {productVariants.map(variant => (
              <s-choice-list-item value={variant.value}>
                {variant.label}
              </s-choice-list-item>
            ))}
          </s-choice-list>

          <s-button onPress={handleScan} disabled={loading}>
            {loading ? "Checking Stock..." : "Check Stock Across Locations"}
          </s-button>

          {/* Stock Results */}
          {stockData.length > 0 && (
            <s-box padding="base">
              <s-text emphasis>📊 Stock Availability:</s-text>
              {stockData.map((item, index) => (
                <s-inline-stack spacing="small" key={index}>
                  <s-text>{item.location}:</s-text>
                  <s-text>{item.stock} units</s-text>
                  <s-text appearance={item.available ? 'success' : 'critical'}>
                    ({item.available ? 'Available' : 'Out of Stock'})
                  </s-text>
                </s-inline-stack>
              ))}
              
              {/* Request Form */}
              <s-text-field 
                label="Quantity"
                type="number"
                value={quantity}
                onInput={(e) => setQuantity(e.target.value)}
                disabled={loading}
                min="1"
              />
              
              <s-text-field 
                label="Customer Name"
                value={customerName}
                onInput={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                disabled={loading}
              />
              
              <s-text-field 
                label="Customer Email"
                type="email"
                value={customerEmail}
                onInput={(e) => setCustomerEmail(e.target.value)}
                placeholder="customer@example.com"
                disabled={loading}
              />

              <s-select
                label="Source Location"
                options={locations}
                value="warehouse"
                disabled={loading}
              />

              <s-select
                label="Destination Location"  
                options={locations}
                value="amsterdam"
                disabled={loading}
              />
            </s-box>
          )}
          
        </s-box>
      </s-scroll-box>
    </s-modal>
  );
}