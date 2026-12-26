const db = require("./db");
const { hashPassword } = require("./auth");
const { nairaToKobo } = require("./money");

async function seed() {
  while (!db.isReady()) {
    await new Promise((r) => setTimeout(r, 100));
  }

  // 1. Event + Tickets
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
        soldQuantity: 15,
        status: "SOLD_OUT",
      },
      {
        name: "REGULAR PASS",
        description: "Regular pass free ticket — 20 slots only",
        price: 0,
        quantity: 20,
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

  // 2. Cascade Lounge Menu (HIP-HOP RAVE Rooftop Menu)
  if (db.all("menuItems").length === 0) {
    const menuData = {
      "BITTERS": [
        ["Campari 1L", 55000],
        ["Jägermeister", 40000],
        ["Origin Bitters", 20000],
      ],
      "COGNAC / BRANDY": [
        ["Hennessy VS 75cl", 110000],
        ["Hennessy VSOP", 190000],
        ["Hennessy XO", 515000],
        ["Martell Blue Swift", 170000],
        ["Martell VS", 130000],
        ["Martell XO", 400000],
        ["Rémy Martin VSOP", 160000],
      ],
      "ENERGY DRINKS": [
        ["Monster", 4000],
        ["Power Horse", 4000],
        ["Red Bull", 4000],
      ],
      "CHAMPAGNE": [
        ["André Brut", 45000],
        ["André Rosé", 45000],
        ["Belaire Rosé", 130000],
        ["Moët & Chandon Brut", 160000],
        ["Moët & Chandon Rosé", 190000],
      ],
      "COCKTAILS": [
        ["Blue Martini", 10000],
        ["Tequila Sunrise", 10000],
      ],
      "CREAMY LIQUOR": [
        ["Baileys Delight", 35000],
        ["Baileys Irish Cream", 40000],
      ],
      "MILKSHAKES": [
        ["Chocolate Milkshake", 9000],
        ["Mixed Milkshake Flavours", 9000],
        ["Oreo Milkshake", 9000],
        ["Strawberry Milkshake", 9000],
        ["Vanilla Milkshake", 9000],
      ],
      "MIXERS": [
        ["Chivita", 5500],
        ["Chivita Exotic", 5500],
        ["Coke", 1500],
        ["Hollandia", 5500],
        ["Stute Cranberry", 10500],
        ["Water", 1000],
      ],
      "RUM": [
        ["Bacardi Gold Rum", 40000],
        ["Bacardi Spiced", 40000],
        ["Bacardi White", 40000],
      ],
      "SPARKLING WINE": [
        ["Martini Rosé", 35000],
      ],
      "VODKA": [
        ["Absolut Vodka", 50000],
        ["Belvedere", 90000],
        ["Cîroc Flavour", 90000],
        ["Cîroc Vodka", 70000],
      ],
      "MOCKTAILS": [
        ["Blue Hawaiian", 10000],
        ["Chapman", 10000],
        ["Kiwi Delight", 10000],
        ["Pineapple Cobbler", 10000],
        ["Sunset Arizona", 10000],
        ["Virgin Colada", 10000],
        ["Wise Lady", 10000],
      ],
      "SHISHA": [
        ["1 Pipe", 10000],
        ["2 Pipes", 12000],
      ],
      "TEQUILA": [
        ["Olmeca Blanco", 70000],
        ["Olmeca Chocolate", 70000],
        ["Sierra", 50000],
      ],
      "WHISKY": [
        ["Black Label", 80000],
        ["Glenfiddich 12 Years", 125000],
        ["Glenfiddich 15 Years", 165000],
        ["Glenfiddich 18 Years", 215000],
        ["Gold Label", 125000],
        ["Jack Daniel's", 65000],
        ["Jameson Black Barrel", 85000],
        ["Jameson Original", 60000],
        ["Red Label", 60000],
        ["The Observatory 20 Years", 95000],
        ["William Lawson", 55000],
      ],
      "WINE": [
        ["4th Street", 30000],
        ["Agor", 30000],
        ["Carlo Rossi", 30000],
        ["Chamdor", 20000],
        ["Drostdy-Hof", 30000],
        ["Escudo Rojo", 40000],
        ["Four Cousins", 30000],
        ["Nederburg", 55000],
      ],
    };

    let count = 0;
    for (const [category, items] of Object.entries(menuData)) {
      for (const [name, priceNaira] of items) {
        db.insert("menuItems", {
          category,
          name,
          price: nairaToKobo(priceNaira),
          available: true,
        });
        count++;
      }
    }
    console.log(`Seeded ${count} Cascade Lounge menu items.`);
  }

  // 3. Admin account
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
