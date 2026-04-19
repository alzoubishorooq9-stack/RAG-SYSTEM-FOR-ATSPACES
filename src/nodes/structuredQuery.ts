import { prisma } from '../db';
import type { AgentStateType } from '../state';
import type { StructuredQueryResult } from '../types';

export async function structuredQuery(state: AgentStateType): Promise<Partial<AgentStateType>> {
  const results: StructuredQueryResult[] = [];
  const entities = state.entities || {};

  try {
    // ── 1. Service + pricing query ──
    if (entities.serviceType || entities.priceRange || entities.capacity) {
      const where: any = {
        branch: { status: 'ACTIVE' },
      };

      if (entities.serviceType) {
        where.service = { name: { contains: entities.serviceType, mode: 'insensitive' } };
      }

      if (entities.location) {
        where.branch = {
          ...where.branch,
          location: { contains: entities.location, mode: 'insensitive' },
        };
      }

      if (entities.capacity) {
        where.capacity = { gte: entities.capacity };
      }

      const services = await prisma.vendorService.findMany({
        where,
        include: {
          service: true,
          branch: true,
          features: { include: { feature: true } },
        },
        orderBy: { pricePerHour: 'asc' },
        take: 10,
      });

      // Apply price filter in memory (Prisma Decimal filtering can be tricky)
      let filtered = services;
      if (entities.priceRange?.max) {
        filtered = filtered.filter((s) => {
          const price = Number(s.pricePerHour || s.pricePerDay || 0);
          return price <= entities.priceRange!.max!;
        });
      }
      if (entities.priceRange?.min) {
        filtered = filtered.filter((s) => {
          const price = Number(s.pricePerHour || s.pricePerDay || 0);
          return price >= entities.priceRange!.min!;
        });
      }

      if (filtered.length > 0) {
        const data = filtered.map((s) => ({
          service: s.service.name,
          branch: s.branch.name,
          location: s.branch.location,
          pricePerHour: s.pricePerHour ? `${s.pricePerHour} JOD` : null,
          pricePerDay: s.pricePerDay ? `${s.pricePerDay} JOD` : null,
          pricePerMonth: s.pricePerMonth ? `${s.pricePerMonth} JOD` : null,
          capacity: s.capacity,
          features: s.features.map((f) => f.feature.name),
        }));

        const summary = data.map((d) =>
          `• ${d.service} at ${d.branch} (${d.location}) — ${d.pricePerHour || d.pricePerDay || d.pricePerMonth}, capacity: ${d.capacity}, features: ${d.features.join(', ')}`
        ).join('\n');

        results.push({ type: 'services', data, summary });
      }
    }

    // ── 2. Availability query ──
    if (entities.date) {
      const targetDate = new Date(entities.date);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const availWhere: any = {
        date: { gte: targetDate, lt: nextDay },
        isAvailable: true,
      };

      if (entities.serviceType) {
        availWhere.vendorService = {
          service: { name: { contains: entities.serviceType, mode: 'insensitive' } },
        };
      }

      const availability = await prisma.availability.findMany({
        where: availWhere,
        include: {
          vendorService: {
            include: {
              service: true,
              branch: true,
            },
          },
        },
        take: 10,
      });

      if (availability.length > 0) {
        const data = availability.map((a) => ({
          service: a.vendorService.service.name,
          branch: a.vendorService.branch.name,
          location: a.vendorService.branch.location,
          date: a.date.toISOString().split('T')[0],
          pricePerHour: a.vendorService.pricePerHour ? `${a.vendorService.pricePerHour} JOD` : null,
        }));

        const summary = data.map((d) =>
          `• ${d.service} at ${d.branch} — available on ${d.date}, ${d.pricePerHour || 'contact for pricing'}`
        ).join('\n');

        results.push({ type: 'availability', data, summary });
      }
    }

    // ── 3. Booking lookup ──
    if (entities.bookingNumber) {
      const booking = await prisma.booking.findUnique({
        where: { bookingNumber: entities.bookingNumber },
        include: {
          vendorService: { include: { service: true } },
          branch: true,
          customer: true,
          payment: true,
        },
      });

      if (booking) {
        const data = [{
          bookingNumber: booking.bookingNumber,
          service: booking.vendorService.service.name,
          branch: booking.branch.name,
          date: booking.bookingDate.toISOString().split('T')[0],
          startTime: booking.startTime.toISOString(),
          duration: `${booking.duration} hours`,
          numPeople: booking.numPeople,
          totalPrice: `${booking.totalPrice} JOD`,
          status: booking.bookingStatus,
          paymentStatus: booking.paymentStatus,
        }];

        const b = data[0];
        const summary = `Booking ${b.bookingNumber}: ${b.service} at ${b.branch} on ${b.date}, ${b.duration}, ${b.numPeople} people, ${b.totalPrice}, status: ${b.status}`;

        results.push({ type: 'booking', data, summary });
      }
    }

    // ── 4. Branch + facilities query (general browsing) ──
    if (!entities.serviceType && !entities.date && !entities.bookingNumber && entities.location) {
      const branches = await prisma.branch.findMany({
        where: {
          status: 'ACTIVE',
          location: { contains: entities.location, mode: 'insensitive' },
        },
        include: {
          vendor: true,
          facilities: { include: { facility: true } },
          vendorServices: { include: { service: true } },
        },
      });

      if (branches.length > 0) {
        const data = branches.map((b) => ({
          name: b.name,
          location: b.location,
          vendor: b.vendor.businessName,
          facilities: b.facilities.map((f) => f.facility.name),
          services: b.vendorServices.map((vs) => vs.service.name),
        }));

        const summary = data.map((d) =>
          `• ${d.name} (${d.location}) by ${d.vendor} — Services: ${d.services.join(', ')}. Facilities: ${d.facilities.join(', ')}`
        ).join('\n');

        results.push({ type: 'branches', data, summary });
      }
    }

    // ── 5. If no specific entities matched, return a general services overview ──
    if (results.length === 0) {
      const allServices = await prisma.vendorService.findMany({
        where: { branch: { status: 'ACTIVE' } },
        include: {
          service: true,
          branch: true,
        },
        orderBy: { pricePerHour: 'asc' },
        take: 8,
      });

      if (allServices.length > 0) {
        const data = allServices.map((s) => ({
          service: s.service.name,
          branch: s.branch.name,
          location: s.branch.location,
          pricePerHour: s.pricePerHour ? `${s.pricePerHour} JOD` : null,
          pricePerDay: s.pricePerDay ? `${s.pricePerDay} JOD` : null,
          capacity: s.capacity,
        }));

        const summary = data.map((d) =>
          `• ${d.service} at ${d.branch} (${d.location}) — ${d.pricePerHour || d.pricePerDay || 'contact for pricing'}, capacity: ${d.capacity}`
        ).join('\n');

        results.push({ type: 'services_overview', data, summary });
      }
    }

    console.log(`  [StructuredQuery] Returned ${results.length} result sets`);
  } catch (error: any) {
    console.error(`  [StructuredQuery] Error: ${error.message}`);
  }

  return { structuredResults: results };
}
