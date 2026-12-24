const db = require("./db");
const { hashPassword } = require("./auth");
const { nairaToKobo } = require("./money");

async function seed() {
  while (!db.isReady()) {
    await new Promise((r) => setTimeout(r, 100));
  }

  if (db.all("events").length === 0) {
    const event = db.insert("events", {
      name: "HIP-HOP RAVE",
      description:
        "The celebration of Hip-Hop, Fashion, Rap, Freestyle, and Lifestyle.\n\nTalents Exclusive Show presents HIP-HOP RAVE — one night of pure hip-hop culture.",
      date: "2026-12-27",
      time: "7:00 PM",
      venue: "Cascade Lounge, Ace Mall Oluyole",
      address: "Aladdin Avenue, Ibadan",
      city: "Ibadan",
      state: "Oyo State",
      bannerUrl: "/assets/logo.jpg",
      status: "PUBLISHED",
    });

    const ticketTypes = [
  {
    name: "Free Entry",
    description: "Free admission — one ticket per person",
    price: 0,
    quantity: 300,
    soldQuantity: 300,
    status: "SOLD_OUT",
  },
  {
    name: "Early Bird",
    description: "Limited early bird free ticket — 20 slots only",
    price: 0,
    quantity: 20,
    soldQuantity: 20,
    status: "SOLD_OUT",
  },
  {
    name: "GENERAL ADMISSION",
    description: "General admission free ticket — 15 slots only",
    price: 0,
    quantity: 15,
    soldQuantity: 0,
    status: "AVAILABLE",
  },
];

    for (const tt of ticketTypes) {
      const { soldQuantity, status, ...rest } = tt;
      db.insert("ticketTypes", {
        eventId: event.id,
        ...rest,
        soldQuantity,
        status,
      });
    }

    console.log(`Seeded event "${event.name}" with ${ticketTypes.length} ticket types.`);
  }

  if (db.all("admins").length === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const email = process.env.ADMIN_EMAIL || "admin@soundstagetickets.com";
    const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";

    db.insert("admins", {
      email,
      username,
      passwordHash: hashPassword(password),
      name: "Site Admin",
    });

    if (!process.env.ADMIN_PASSWORD) {
      console.log(
        `Seeded default admin -> username: ${username} | password: ${password}\n` +
          "WARNING: this is the built-in default password. Set ADMIN_PASSWORD " +
          "(and optionally ADMIN_USERNAME / ADMIN_EMAIL) as environment variables " +
          "before deploying anywhere public."
      );
    } else {
      console.log(`Seeded admin account -> username: ${username}`);
    }
  }

  await db.flushSync();
}

module.exports = { seed };

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
