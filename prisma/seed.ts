import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting AtSpaces database seeding...\n');

  // ============================================================
  // 1. USERS (Admin, Vendors, Customers)
  // ============================================================
  console.log('👤 Creating users...');

  const admin = await prisma.user.create({
    data: {
      email: 'admin@atspaces.net',
      passwordHash: '$2b$10$hashedAdminPassword123456789',
      role: 'ADMIN',
      status: 'ACTIVE',
      ownerName: 'Wesam Al-Masri',
    },
  });

  const vendorVBC = await prisma.user.create({
    data: {
      email: 'info@vbc.jo',
      phoneNumber: '+962791000001',
      passwordHash: '$2b$10$hashedVendorPassword12345',
      businessName: 'Virtual Business Center (VBC)',
      tradeLicenseNumber: 'TL-VBC-2024-001',
      branchAddress: 'King Abdullah II Street, Amman',
      ownerName: 'Ahmad Mansour',
      role: 'VENDOR',
      status: 'ACTIVE',
    },
  });

  const vendorBLDR = await prisma.user.create({
    data: {
      email: 'hello@bldrspace.com',
      phoneNumber: '+962791000002',
      passwordHash: '$2b$10$hashedVendorPassword67890',
      businessName: 'BLDR Space',
      tradeLicenseNumber: 'TL-BLDR-2024-002',
      branchAddress: 'Mecca Street, Amman',
      ownerName: 'Sara Khalil',
      role: 'VENDOR',
      status: 'ACTIVE',
    },
  });

  const vendorDawood = await prisma.user.create({
    data: {
      email: 'info@dawoodcenter.com',
      phoneNumber: '+962791000003',
      passwordHash: '$2b$10$hashedVendorPassword11111',
      businessName: 'Dawood Business Center',
      tradeLicenseNumber: 'TL-DBC-2024-003',
      branchAddress: 'Zahran Street, Amman',
      ownerName: 'Khaled Dawood',
      role: 'VENDOR',
      status: 'ACTIVE',
    },
  });

  const vendorRegus = await prisma.user.create({
    data: {
      email: 'amman@regus.com',
      phoneNumber: '+962791000004',
      passwordHash: '$2b$10$hashedVendorPassword22222',
      businessName: 'Regus Jordan',
      tradeLicenseNumber: 'TL-REG-2024-004',
      branchAddress: 'Abdali Boulevard, Amman',
      ownerName: 'Lina Haddad',
      role: 'VENDOR',
      status: 'ACTIVE',
    },
  });

  const customerMohammad = await prisma.user.create({
    data: {
      email: 'mohaqqad@gmail.com',
      phoneNumber: '+962780790791',
      passwordHash: '$2b$10$hashedCustomerPassword111',
      ownerName: 'Mohammad Alaqqad',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  const customerDana = await prisma.user.create({
    data: {
      email: 'dana.naser@outlook.com',
      phoneNumber: '+962795111222',
      passwordHash: '$2b$10$hashedCustomerPassword222',
      ownerName: 'Dana Naser',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  const customerOmar = await prisma.user.create({
    data: {
      email: 'omar.tech@gmail.com',
      phoneNumber: '+962790333444',
      passwordHash: '$2b$10$hashedCustomerPassword333',
      ownerName: 'Omar Zaid',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  const customerReem = await prisma.user.create({
    data: {
      email: 'reem.startup@gmail.com',
      phoneNumber: '+962786555666',
      passwordHash: '$2b$10$hashedCustomerPassword444',
      ownerName: 'Reem Al-Adwan',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  const customerYaseen = await prisma.user.create({
    data: {
      email: 'yaseen.company@yahoo.com',
      phoneNumber: '+962771777888',
      passwordHash: '$2b$10$hashedCustomerPassword555',
      ownerName: 'Yaseen Hammad',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  console.log(`   ✅ Created ${10} users (1 admin, 4 vendors, 5 customers)\n`);

  // ============================================================
  // 2. BRANCHES
  // ============================================================
  console.log('🏢 Creating branches...');

  const branchVBC_KingAbdullah = await prisma.branch.create({
    data: {
      vendorId: vendorVBC.id,
      name: 'VBC - King Abdullah II',
      location: 'Amman, King Abdullah II Street, Building 45',
      status: 'ACTIVE',
      occupancyRate: 0.72,
      accessMapUrl: 'https://maps.google.com/?q=31.9539,35.9106',
    },
  });

  const branchVBC_Shmeisani = await prisma.branch.create({
    data: {
      vendorId: vendorVBC.id,
      name: 'VBC - Shmeisani',
      location: 'Amman, Shmeisani, Queen Noor Street',
      status: 'ACTIVE',
      occupancyRate: 0.55,
      accessMapUrl: 'https://maps.google.com/?q=31.9730,35.9080',
    },
  });

  const branchBLDR_Mecca = await prisma.branch.create({
    data: {
      vendorId: vendorBLDR.id,
      name: 'BLDR Space - Mecca Street',
      location: 'Amman, Mecca Street, Complex 120',
      status: 'ACTIVE',
      occupancyRate: 0.85,
      accessMapUrl: 'https://maps.google.com/?q=31.9614,35.8721',
    },
  });

  const branchBLDR_Abdali = await prisma.branch.create({
    data: {
      vendorId: vendorBLDR.id,
      name: 'BLDR Space - Abdali',
      location: 'Amman, Abdali Boulevard, Tower 3',
      status: 'ACTIVE',
      occupancyRate: 0.60,
      accessMapUrl: 'https://maps.google.com/?q=31.9610,35.9100',
    },
  });

  const branchDawood = await prisma.branch.create({
    data: {
      vendorId: vendorDawood.id,
      name: 'Dawood Business Center',
      location: 'Amman, Zahran Street, Building 88',
      status: 'ACTIVE',
      occupancyRate: 0.40,
      accessMapUrl: 'https://maps.google.com/?q=31.9555,35.8950',
    },
  });

  const branchRegus_Abdali = await prisma.branch.create({
    data: {
      vendorId: vendorRegus.id,
      name: 'Regus - Abdali Boulevard',
      location: 'Amman, Abdali Boulevard, Rotana Complex',
      status: 'ACTIVE',
      occupancyRate: 0.78,
      accessMapUrl: 'https://maps.google.com/?q=31.9625,35.9115',
    },
  });

  const branchRegus_Gardens = await prisma.branch.create({
    data: {
      vendorId: vendorRegus.id,
      name: 'Regus - Gardens Street',
      location: 'Amman, Gardens Street, Office Park',
      status: 'ACTIVE',
      occupancyRate: 0.65,
      accessMapUrl: 'https://maps.google.com/?q=31.9570,35.8780',
    },
  });

  const allBranches = [
    branchVBC_KingAbdullah, branchVBC_Shmeisani,
    branchBLDR_Mecca, branchBLDR_Abdali,
    branchDawood, branchRegus_Abdali, branchRegus_Gardens,
  ];

  console.log(`   ✅ Created ${allBranches.length} branches\n`);

  // ============================================================
  // 3. FACILITIES
  // ============================================================
  console.log('🛋️  Creating facilities...');

  const facilityNames = [
    { name: 'High-Speed WiFi (50+ Mbps)', icon: '📶' },
    { name: 'Parking', icon: '🅿️' },
    { name: 'Elevator', icon: '🛗' },
    { name: 'Wheelchair Accessible', icon: '♿' },
    { name: 'CCTV Security', icon: '📹' },
    { name: 'Reception Desk', icon: '🛎️' },
    { name: 'Pantry / Kitchen', icon: '🍽️' },
    { name: 'Prayer Room', icon: '🕌' },
    { name: 'Smoking Area', icon: '🚬' },
    { name: 'Coffee Machine', icon: '☕' },
    { name: 'Air Conditioning', icon: '❄️' },
    { name: 'Fire Safety System', icon: '🧯' },
    { name: 'Mail Handling', icon: '📬' },
    { name: '24/7 Access', icon: '🔑' },
  ];

  const facilities = [];
  for (const f of facilityNames) {
    const facility = await prisma.facility.create({ data: f });
    facilities.push(facility);
  }

  // Assign facilities to branches (all branches get core facilities, some get extras)
  for (const branch of allBranches) {
    // Core facilities every branch must have (per standardization_guidelines.pdf)
    const coreFacilityIds = facilities.slice(0, 6).map((f) => f.id);
    for (const facilityId of coreFacilityIds) {
      await prisma.branchFacility.create({
        data: { branchId: branch.id, facilityId, isAvailable: true },
      });
    }
  }

  // Add premium facilities to specific branches
  const premiumBranches = [branchBLDR_Mecca, branchRegus_Abdali, branchVBC_KingAbdullah];
  for (const branch of premiumBranches) {
    for (const facility of facilities.slice(6)) {
      await prisma.branchFacility.create({
        data: { branchId: branch.id, facilityId: facility.id, isAvailable: true },
      });
    }
  }

  console.log(`   ✅ Created ${facilities.length} facilities and linked to branches\n`);

  // ============================================================
  // 4. SERVICES
  // ============================================================
  console.log('🏷️  Creating services...');

  const serviceMeetingRoom = await prisma.service.create({ data: { name: 'Meeting Room' } });
  const serviceHotDesk = await prisma.service.create({ data: { name: 'Hot Desk' } });
  const servicePrivateOffice = await prisma.service.create({ data: { name: 'Private Office' } });
  const serviceEventSpace = await prisma.service.create({ data: { name: 'Event Space' } });
  const serviceTrainingRoom = await prisma.service.create({ data: { name: 'Training Room' } });

  console.log('   ✅ Created 5 services\n');

  // ============================================================
  // 5. FEATURES
  // ============================================================
  console.log('✨ Creating features...');

  const featureNames = [
    { name: 'Projector', icon: '📽️' },
    { name: 'Whiteboard', icon: '📝' },
    { name: 'Video Conferencing', icon: '📹' },
    { name: 'HDMI Cables', icon: '🔌' },
    { name: 'Sound System', icon: '🔊' },
    { name: 'Microphone', icon: '🎤' },
    { name: 'Ergonomic Chairs', icon: '🪑' },
    { name: 'Standing Desk', icon: '🖥️' },
    { name: 'Lockable Storage', icon: '🔐' },
    { name: 'Natural Lighting', icon: '☀️' },
    { name: 'Soundproofing', icon: '🔇' },
    { name: 'Catering Available', icon: '🍴' },
  ];

  const features = [];
  for (const f of featureNames) {
    const feature = await prisma.feature.create({ data: f });
    features.push(feature);
  }

  console.log(`   ✅ Created ${features.length} features\n`);

  // ============================================================
  // 6. VENDOR SERVICES (Linking branches to services with pricing)
  // ============================================================
  console.log('💰 Creating vendor services with pricing...');

  interface VendorServiceData {
    branchId: number;
    serviceId: number;
    pricePerHour?: number;
    pricePerDay?: number;
    pricePerWeek?: number;
    pricePerMonth?: number;
    capacity: number;
    featureIds: number[];
  }

  const vendorServicesData: VendorServiceData[] = [
    // VBC - King Abdullah II
    { branchId: branchVBC_KingAbdullah.id, serviceId: serviceMeetingRoom.id, pricePerHour: 15, capacity: 10, featureIds: [0, 1, 2, 3, 6] },
    { branchId: branchVBC_KingAbdullah.id, serviceId: serviceHotDesk.id, pricePerHour: 5, pricePerDay: 20, capacity: 25, featureIds: [6, 9] },
    { branchId: branchVBC_KingAbdullah.id, serviceId: servicePrivateOffice.id, pricePerDay: 40, pricePerMonth: 350, capacity: 4, featureIds: [6, 8, 9, 10] },

    // VBC - Shmeisani
    { branchId: branchVBC_Shmeisani.id, serviceId: serviceMeetingRoom.id, pricePerHour: 12, capacity: 8, featureIds: [0, 1, 3, 6] },
    { branchId: branchVBC_Shmeisani.id, serviceId: serviceHotDesk.id, pricePerHour: 4, pricePerDay: 18, capacity: 15, featureIds: [6, 9] },

    // BLDR Space - Mecca Street
    { branchId: branchBLDR_Mecca.id, serviceId: serviceMeetingRoom.id, pricePerHour: 20, capacity: 15, featureIds: [0, 1, 2, 3, 4, 5, 6, 10, 11] },
    { branchId: branchBLDR_Mecca.id, serviceId: serviceHotDesk.id, pricePerHour: 7, pricePerDay: 25, capacity: 30, featureIds: [6, 7, 9] },
    { branchId: branchBLDR_Mecca.id, serviceId: servicePrivateOffice.id, pricePerDay: 55, pricePerMonth: 450, capacity: 6, featureIds: [6, 8, 9, 10] },
    { branchId: branchBLDR_Mecca.id, serviceId: serviceEventSpace.id, pricePerHour: 50, capacity: 80, featureIds: [0, 4, 5, 11] },

    // BLDR Space - Abdali
    { branchId: branchBLDR_Abdali.id, serviceId: serviceMeetingRoom.id, pricePerHour: 18, capacity: 12, featureIds: [0, 1, 2, 3, 6, 10] },
    { branchId: branchBLDR_Abdali.id, serviceId: serviceHotDesk.id, pricePerHour: 6, pricePerDay: 22, capacity: 20, featureIds: [6, 7, 9] },
    { branchId: branchBLDR_Abdali.id, serviceId: serviceTrainingRoom.id, pricePerHour: 35, capacity: 25, featureIds: [0, 1, 2, 4, 5, 6] },

    // Dawood Business Center
    { branchId: branchDawood.id, serviceId: serviceMeetingRoom.id, pricePerHour: 10, capacity: 6, featureIds: [1, 3, 6] },
    { branchId: branchDawood.id, serviceId: serviceHotDesk.id, pricePerHour: 3, pricePerDay: 12, capacity: 10, featureIds: [6, 9] },
    { branchId: branchDawood.id, serviceId: servicePrivateOffice.id, pricePerDay: 30, pricePerMonth: 250, capacity: 3, featureIds: [6, 8] },

    // Regus - Abdali Boulevard
    { branchId: branchRegus_Abdali.id, serviceId: serviceMeetingRoom.id, pricePerHour: 25, capacity: 20, featureIds: [0, 1, 2, 3, 4, 5, 6, 10, 11] },
    { branchId: branchRegus_Abdali.id, serviceId: serviceHotDesk.id, pricePerHour: 8, pricePerDay: 30, capacity: 40, featureIds: [6, 7, 9] },
    { branchId: branchRegus_Abdali.id, serviceId: servicePrivateOffice.id, pricePerDay: 65, pricePerMonth: 550, capacity: 8, featureIds: [6, 8, 9, 10] },
    { branchId: branchRegus_Abdali.id, serviceId: serviceEventSpace.id, pricePerHour: 75, capacity: 150, featureIds: [0, 4, 5, 11] },
    { branchId: branchRegus_Abdali.id, serviceId: serviceTrainingRoom.id, pricePerHour: 40, capacity: 30, featureIds: [0, 1, 2, 4, 5, 6, 11] },

    // Regus - Gardens Street
    { branchId: branchRegus_Gardens.id, serviceId: serviceMeetingRoom.id, pricePerHour: 22, capacity: 14, featureIds: [0, 1, 2, 3, 6, 10] },
    { branchId: branchRegus_Gardens.id, serviceId: serviceHotDesk.id, pricePerHour: 7, pricePerDay: 28, capacity: 20, featureIds: [6, 7, 9] },
    { branchId: branchRegus_Gardens.id, serviceId: servicePrivateOffice.id, pricePerDay: 50, pricePerMonth: 420, capacity: 5, featureIds: [6, 8, 9, 10] },
  ];

  const vendorServices = [];
  for (const vs of vendorServicesData) {
    const vendorService = await prisma.vendorService.create({
      data: {
        branchId: vs.branchId,
        serviceId: vs.serviceId,
        pricePerHour: vs.pricePerHour || null,
        pricePerDay: vs.pricePerDay || null,
        pricePerWeek: vs.pricePerWeek || null,
        pricePerMonth: vs.pricePerMonth || null,
        capacity: vs.capacity,
        availableCapacity: vs.capacity,
      },
    });
    vendorServices.push(vendorService);

    // Link features to this vendor service
    for (const featureIdx of vs.featureIds) {
      await prisma.serviceFeature.create({
        data: {
          vendorServiceId: vendorService.id,
          featureId: features[featureIdx].id,
        },
      });
    }
  }

  console.log(`   ✅ Created ${vendorServices.length} vendor services with pricing and features\n`);

  // ============================================================
  // 7. AVAILABILITY (Next 14 days)
  // ============================================================
  console.log('📅 Creating availability for next 14 days...');

  const today = new Date();
  let availabilityCount = 0;

  for (const vs of vendorServices) {
    for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
      const date = new Date(today);
      date.setDate(date.getDate() + dayOffset);
      date.setHours(0, 0, 0, 0);

      // Fridays have lower availability (weekend in Jordan)
      const isFriday = date.getDay() === 5;
      const isAvailable = isFriday ? Math.random() > 0.6 : Math.random() > 0.15;

      await prisma.availability.create({
        data: {
          vendorServiceId: vs.id,
          date,
          isAvailable,
        },
      });
      availabilityCount++;
    }
  }

  console.log(`   ✅ Created ${availabilityCount} availability records\n`);

  // ============================================================
  // 8. BOOKINGS (Realistic past and upcoming bookings)
  // ============================================================
  console.log('📋 Creating bookings...');

  const customers = [customerMohammad, customerDana, customerOmar, customerReem, customerYaseen];
  const paymentMethods = ['CREDIT_CARD', 'E_WALLET', 'CREDIT_CARD', 'CREDIT_CARD', 'E_WALLET'];
  const bookingStatuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'UPCOMING', 'UPCOMING'];

  const bookings = [];
  let bookingIdx = 0;

  for (const customer of customers) {
    // Each customer gets 2-3 bookings
    const numBookings = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < numBookings; i++) {
      const vs = vendorServices[Math.floor(Math.random() * vendorServices.length)];
      const branch = allBranches.find((b) => b.id === vs.branchId)!;
      const daysOffset = i < 2 ? -(Math.floor(Math.random() * 30) + 1) : Math.floor(Math.random() * 10) + 1;
      const bookingDate = new Date(today);
      bookingDate.setDate(bookingDate.getDate() + daysOffset);
      const startHour = 8 + Math.floor(Math.random() * 8); // 8 AM to 4 PM
      const startTime = new Date(bookingDate);
      startTime.setHours(startHour, 0, 0, 0);
      const duration = [1, 2, 3, 4][Math.floor(Math.random() * 4)];
      const numPeople = 1 + Math.floor(Math.random() * Math.min(vs.capacity, 10));
      const hourlyPrice = Number(vs.pricePerHour || 10);
      const totalPrice = hourlyPrice * duration;
      const isPast = daysOffset < 0;

      const booking = await prisma.booking.create({
        data: {
          bookingNumber: `BK-${Date.now()}-${bookingIdx}`,
          customerId: customer.id,
          vendorServiceId: vs.id,
          branchId: branch.id,
          bookingDate,
          startTime,
          duration,
          numPeople,
          totalPrice,
          paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          paymentStatus: 'PAID',
          bookingStatus: isPast ? 'COMPLETED' : 'UPCOMING',
        },
      });
      bookings.push(booking);

      // Create corresponding payment
      await prisma.payment.create({
        data: {
          transactionId: `TXN-${Date.now()}-${bookingIdx}`,
          bookingId: booking.id,
          amount: totalPrice,
          status: 'COMPLETED',
        },
      });

      bookingIdx++;
    }
  }

  console.log(`   ✅ Created ${bookings.length} bookings with payments\n`);

  // ============================================================
  // 9. APPROVAL REQUESTS
  // ============================================================
  console.log('✅ Creating approval requests...');

  const vendors = [vendorVBC, vendorBLDR, vendorDawood, vendorRegus];
  for (const vendor of vendors) {
    await prisma.approvalRequest.create({
      data: {
        vendorId: vendor.id,
        type: 'VENDOR_REGISTRATION',
        status: 'APPROVED',
        reviewedBy: admin.id,
      },
    });
  }

  // Add branch listing approvals
  for (const branch of allBranches) {
    await prisma.approvalRequest.create({
      data: {
        vendorId: branch.vendorId,
        branchId: branch.id,
        type: 'BRANCH_LISTING',
        status: 'APPROVED',
        reviewedBy: admin.id,
      },
    });
  }

  console.log(`   ✅ Created ${vendors.length + allBranches.length} approval requests\n`);

  // ============================================================
  // 10. AI CONVERSATIONS (Sample chat history)
  // ============================================================
  console.log('💬 Creating sample AI conversations...');

  const conv1 = await prisma.conversation.create({
    data: {
      customerId: customerMohammad.id,
      status: 'ACTIVE',
      messageCount: 4,
      summary: 'Customer asked about meeting room availability in Amman',
    },
  });

  await prisma.message.createMany({
    data: [
      { conversationId: conv1.id, senderType: 'USER', messageText: 'Hi, I need a meeting room in Amman for tomorrow morning' },
      { conversationId: conv1.id, senderType: 'AI', messageText: 'I found several options for you in Amman! BLDR Space on Mecca Street has a meeting room for 15 people at 20 JOD/hour, and VBC on King Abdullah II Street has one for 10 people at 15 JOD/hour. Both are available tomorrow morning. Would you like more details on either?' },
      { conversationId: conv1.id, senderType: 'USER', messageText: 'Does the BLDR one have a projector and whiteboard?' },
      { conversationId: conv1.id, senderType: 'AI', messageText: 'Yes! The BLDR Space - Mecca Street meeting room comes fully equipped with a projector, whiteboard, video conferencing system, HDMI cables, sound system, and microphone. It also has ergonomic chairs and soundproofing for privacy. Would you like to book it?' },
    ],
  });

  const conv2 = await prisma.conversation.create({
    data: {
      customerId: customerDana.id,
      status: 'CLOSED',
      messageCount: 3,
      summary: 'Customer asked about cancellation and refund policy',
    },
  });

  await prisma.message.createMany({
    data: [
      { conversationId: conv2.id, senderType: 'USER', messageText: 'What is the cancellation policy?' },
      { conversationId: conv2.id, senderType: 'AI', messageText: 'Our cancellation policy is as follows:\n• More than 48 hours before booking: 100% refund\n• 24-48 hours before booking: 50% refund\n• Less than 24 hours before booking: No refund\n\nIf the vendor cancels for any reason, you receive a full refund. Refunds are processed to the original payment method within 5-10 business days.' },
      { conversationId: conv2.id, senderType: 'USER', messageText: 'Thank you, that is very clear!' },
    ],
  });

  const conv3 = await prisma.conversation.create({
    data: {
      customerId: customerOmar.id,
      status: 'ACTIVE',
      messageCount: 2,
      summary: 'Customer looking for affordable hot desk options',
    },
  });

  await prisma.message.createMany({
    data: [
      { conversationId: conv3.id, senderType: 'USER', messageText: 'I need the cheapest hot desk available in Amman' },
      { conversationId: conv3.id, senderType: 'AI', messageText: 'The most affordable hot desk is at Dawood Business Center on Zahran Street at just 3 JOD/hour or 12 JOD/day. It includes ergonomic chairs and natural lighting. VBC Shmeisani is also budget-friendly at 4 JOD/hour. Would you like to book one of these?' },
    ],
  });

  console.log('   ✅ Created 3 sample AI conversations\n');

  // ============================================================
  // 11. AUDIT LOGS
  // ============================================================
  console.log('📜 Creating audit logs...');

  await prisma.auditLog.createMany({
    data: [
      { actorId: admin.id, actorRole: 'ADMIN', action: 'APPROVE_VENDOR', targetType: 'User', targetId: vendorVBC.id },
      { actorId: admin.id, actorRole: 'ADMIN', action: 'APPROVE_VENDOR', targetType: 'User', targetId: vendorBLDR.id },
      { actorId: admin.id, actorRole: 'ADMIN', action: 'APPROVE_VENDOR', targetType: 'User', targetId: vendorDawood.id },
      { actorId: admin.id, actorRole: 'ADMIN', action: 'APPROVE_VENDOR', targetType: 'User', targetId: vendorRegus.id },
      { actorId: admin.id, actorRole: 'ADMIN', action: 'APPROVE_BRANCH', targetType: 'Branch', targetId: branchBLDR_Mecca.id },
      { actorId: admin.id, actorRole: 'ADMIN', action: 'APPROVE_BRANCH', targetType: 'Branch', targetId: branchRegus_Abdali.id },
    ],
  });

  console.log('   ✅ Created audit logs\n');

  // ============================================================
  // DONE
  // ============================================================
  console.log('═══════════════════════════════════════════');
  console.log('🎉 AtSpaces database seeded successfully!');
  console.log('═══════════════════════════════════════════');
  console.log(`
  📊 Summary:
    • Users:           10 (1 admin, 4 vendors, 5 customers)
    • Branches:        ${allBranches.length}
    • Facilities:      ${facilities.length}
    • Services:        5
    • Features:        ${features.length}
    • Vendor Services: ${vendorServices.length}
    • Availability:    ${availabilityCount} records (14 days)
    • Bookings:        ${bookings.length}
    • AI Conversations: 3
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
