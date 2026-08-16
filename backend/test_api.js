const baseUrl = 'http://localhost:5000/api';

const fetchApi = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
};

const testFlow = async () => {
  try {
    const catRes = await fetchApi('/services/categories');
    if (!catRes.data.length) throw new Error('No categories found');
    const categoryName = catRes.data[0].name;
    console.log('Got category:', categoryName);

    const srvRes = await fetchApi('/services');
    const serviceId = srvRes.data[0]._id;
    console.log('Got service:', serviceId);

    // Provide unique email via timestamp
    const ts = Date.now();
    const provEmail = `prov${ts}@test.com`;
    const userEmail = `user${ts}@test.com`;

    const provReg = await fetchApi('/auth/register-provider', {
      method: 'POST',
      body: JSON.stringify({
        name: 'QA Provider',
        email: provEmail,
        password: 'password123',
        phone: `11${ts}`.slice(0, 10),
        category: categoryName,
        experience: 3,
        serviceArea: 'QA City'
      })
    });
    const providerToken = provReg.token;
    console.log('Provider registered');

    const userReg = await fetchApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'QA User',
        email: userEmail,
        password: 'password123',
        phone: `99${ts}`.slice(0, 10),
        address: '1 QA St',
        city: 'QA City',
        pincode: '999999'
      })
    });
    const userToken = userReg.token;
    console.log('User registered');

    // Approve Provider (bypassing admin route)
    const mongoose = require('mongoose');
    await mongoose.connect('mongodb://127.0.0.1:27017/fixora');
    await mongoose.connection.collection('providers').updateOne(
      { _id: new mongoose.Types.ObjectId(provReg.data.id) },
      { $set: { status: 'approved' } }
    );
    console.log('Provider manually approved');

    const bookingRes = await fetchApi('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        providerId: provReg.data.id,
        serviceId,
        schedule: {
          date: new Date(Date.now() + 86400000).toISOString(),
          timeSlot: { start: '10:00 AM', end: '11:00 AM' }
        },
        location: {
          address: '1 QA St, QA City',
          coordinates: [77.0, 28.0]
        }
      })
    });
    const bookingId = bookingRes.data._id;
    console.log('Booking created:', bookingId);

    await fetchApi(`/bookings/${bookingId}/confirm`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${providerToken}` }
    });
    console.log('Booking confirmed');

    console.log('✅ ALL API TESTS PASSED!');
  } catch (err) {
    console.error('Test Failed:', err.message);
  }
};

testFlow();
