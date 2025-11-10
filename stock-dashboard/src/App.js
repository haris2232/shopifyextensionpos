import React, { useState, useEffect } from 'react';
import { 
  AppProvider, Page, Card, DataTable, Layout, Badge, 
  Select, Box, BlockStack
} from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';

function Dashboard() {
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterStore, setFilterStore] = useState('all');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/requests');
        const result = await response.json();
        if (result.success) {
          setRequests(result.data);
        }
      } catch (error) {
        console.log('Using mock data');
        setRequests([]);
      }
    };
    fetchRequests();
  }, []);

  const getStatusBadge = (status) => {
    const statusConfig = {
      requested: { status: 'attention', label: 'Requested' },
      approved: { status: 'warning', label: 'Approved' },
      shipped: { status: 'info', label: 'Shipped' },
      completed: { status: 'success', label: 'Completed' }
    };
    const config = statusConfig[status] || { status: 'new', label: status };
    return <Badge status={config.status}>{config.label}</Badge>;
  };

  const filteredRequests = requests.filter(request => {
    const statusMatch = filterStatus === 'all' || request.status === filterStatus;
    const storeMatch = filterStore === 'all' || request.destination === filterStore;
    return statusMatch && storeMatch;
  });

  return (
    <AppProvider>
      <Page title="📊 Stock Requests Dashboard">
        <Layout>
          <Layout.Section>
            <Card title="Filters" sectioned>
              <BlockStack gap="400">
                <Select
                  label="Status"
                  options={[
                    {label: 'All Status', value: 'all'},
                    {label: 'Requested', value: 'requested'},
                    {label: 'Approved', value: 'approved'},
                    {label: 'Shipped', value: 'shipped'},
                    {label: 'Completed', value: 'completed'}
                  ]}
                  value={filterStatus}
                  onChange={setFilterStatus}
                />
                <Select
                  label="Store"
                  options={[
                    {label: 'All Stores', value: 'all'},
                    {label: 'Amsterdam', value: 'amsterdam'},
                    {label: 'Maastricht', value: 'maastricht'}
                  ]}
                  value={filterStore}
                  onChange={setFilterStore}
                />
              </BlockStack>
            </Card>
          </Layout.Section>

          <Layout.Section>
            <Card title={`Stock Requests (${filteredRequests.length})`} sectioned>
              <DataTable
                columnContentTypes={['text', 'text', 'numeric', 'text', 'text', 'text', 'text']}
                headings={['Request ID', 'Product', 'Qty', 'Customer', 'From', 'To', 'Status']}
                rows={filteredRequests.map(request => [
                  request.id,
                  request.product,
                  request.quantity,
                  request.customer.name,
                  request.source,
                  request.destination,
                  getStatusBadge(request.status)
                ])}
              />
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    </AppProvider>
  );
}

export default Dashboard;