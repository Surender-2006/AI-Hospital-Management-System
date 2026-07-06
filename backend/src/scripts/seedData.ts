import { db } from '../services/database.js';

export async function seedDatabase() {
  // Clear existing data
  const logs = await db.getLogs(1);
  if (logs.length > 0) {
    await db.clearLogs();
  }

  // Create sample hospitals
  const hospitals = [
    {
      name: 'Central Medical Hospital',
      location: {
        city: 'New York',
        state: 'NY',
        country: 'USA',
        address: '123 Medical Ave',
        lat: 40.7128,
        lng: -74.0060,
      },
      rating: 4.5,
      phone: '(212) 555-0147',
      type: 'General',
    },
    {
      name: 'St. Mary\'s Hospital',
      location: {
        city: 'Los Angeles',
        state: 'CA',
        country: 'USA',
        address: '456 Health St',
        lat: 34.0522,
        lng: -118.2437,
      },
      rating: 4.3,
      phone: '(310) 555-0198',
      type: 'Specialty',
    },
    {
      name: 'Chicago Medical Center',
      location: {
        city: 'Chicago',
        state: 'IL',
        country: 'USA',
        address: '789 Care Blvd',
        lat: 41.8781,
        lng: -87.6298,
      },
      rating: 4.7,
      phone: '(312) 555-0123',
      type: 'General',
    },
  ];

  const createdHospitals = await Promise.all(hospitals.map(h => db.createHospital(h)));

  // Add doctors to hospitals
  const doctorData = [
    { name: 'Dr. John Smith', specialty: 'Cardiology', status: 'Available' as const },
    { name: 'Dr. Sarah Johnson', specialty: 'Neurology', status: 'In Surgery' as const },
    { name: 'Dr. Michael Chen', specialty: 'Orthopedics', status: 'Available' as const },
    { name: 'Dr. Emily Davis', specialty: 'Pediatrics', status: 'On Break' as const },
    { name: 'Dr. James Wilson', specialty: 'Emergency Medicine', status: 'Available' as const },
  ];

  createdHospitals.forEach((hospital, index) => {
    const doctorsForHospital = doctorData.slice(index, index + 2);
    doctorsForHospital.forEach(doc => {
      db.createDoctor({
        ...doc,
        workload: Math.floor(Math.random() * 100),
        performanceScore: 7 + Math.random() * 3,
        assignedPatients: Math.floor(Math.random() * 10),
      }, hospital.id);
    });
  });

  console.log('✅ Database seeded with sample data');
  console.log(`   - Created ${createdHospitals.length} hospitals`);
  console.log(`   - Created ${createdHospitals.reduce((sum, h) => sum + (h.doctors?.length || 0), 0)} doctors`);
}
