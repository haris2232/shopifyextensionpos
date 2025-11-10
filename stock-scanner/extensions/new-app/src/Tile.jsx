import { render } from 'preact';
import { useState } from 'preact/hooks';

export default async ({ shopify }) => {
  render(<Extension shopify={shopify} />, document.body);
};

function Extension({ shopify }) {
  const [clicked, setClicked] = useState(false);

  const openScanner = () => {
    setClicked(true);
    if (shopify && shopify.modal) {
      shopify.modal.show('stock-scanner-modal');
    }
  };

  return (
    <s-tile
      heading={clicked ? "✅ Stock Scanner" : "📦 Stock Scanner"}
      subheading={clicked ? "Ready to scan!" : "Scan products & check stock"}
      onClick={openScanner}
    />
  );
}