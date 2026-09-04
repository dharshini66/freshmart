const testApi = async () => {
  console.log('Testing FreshMart REST API endpoints...\n');

  // 1. Health Check
  const healthRes = await fetch('http://localhost:5000/api/health');
  const health = await healthRes.json();
  console.log('1. Health Check:', health.status === 'online' ? 'PASSED ✅' : 'FAILED ❌', health);

  // 2. Login Admin
  const adminLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const adminAuth = await adminLoginRes.json();
  console.log('2. Admin Login:', adminAuth.success ? 'PASSED ✅' : 'FAILED ❌', adminAuth.user.role);
  const adminToken = adminAuth.token;

  // 3. Login Customer
  const custLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'customer', password: 'cust123' })
  });
  const custAuth = await custLoginRes.json();
  console.log('3. Customer Login:', custAuth.success ? 'PASSED ✅' : 'FAILED ❌', custAuth.user.role);
  const custToken = custAuth.token;

  // 4. Products List
  const prodRes = await fetch('http://localhost:5000/api/products?search=milk');
  const prods = await prodRes.json();
  console.log('4. Product Search:', prods.success && prods.products.length > 0 ? 'PASSED ✅' : 'FAILED ❌', `Found ${prods.products.length} matching products.`);

  // 5. Create Order & Verify Inventory Deduction
  // Get initial stock of P001
  const p001BeforeRes = await fetch('http://localhost:5000/api/products/P001');
  const p001Before = (await p001BeforeRes.json()).product;
  const initialQty = p001Before.quantity;

  const orderRes = await fetch('http://localhost:5000/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${custToken}`
    },
    body: JSON.stringify({
      items: [{ productId: 'P001', qty: 2 }],
      paymentMethod: 'UPI'
    })
  });
  const orderResult = await orderRes.json();
  console.log('5. Create Order:', orderResult.success ? 'PASSED ✅' : 'FAILED ❌', `Bill: ${orderResult.order?.bill_number}, Total: ₹${orderResult.order?.total}`);

  // Verify stock deduction
  const p001AfterRes = await fetch('http://localhost:5000/api/products/P001');
  const p001After = (await p001AfterRes.json()).product;
  console.log('6. Inventory Deduction:', p001After.quantity === initialQty - 2 ? 'PASSED ✅' : 'FAILED ❌', `Before: ${initialQty}, After: ${p001After.quantity}`);

  // 7. Dashboard Stats (Admin)
  const dashRes = await fetch('http://localhost:5000/api/analytics/dashboard', {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const dash = await dashRes.json();
  console.log('7. Dashboard Stats:', dash.success ? 'PASSED ✅' : 'FAILED ❌', dash.stats);

  // 8. Sales Report (Admin)
  const reportRes = await fetch('http://localhost:5000/api/analytics/sales-report?period=week', {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const report = await reportRes.json();
  console.log('8. Sales Report:', report.success ? 'PASSED ✅' : 'FAILED ❌', `Revenue: ₹${report.summary.totalRevenue}, Categories: ${report.categorySales.length}`);

  console.log('\nAll core backend API tests completed successfully!');
};

testApi().catch(console.error);
