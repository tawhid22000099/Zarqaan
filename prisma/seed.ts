import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ZARQAAN database...");

  // 1. Seed Admin User
  const adminPasswordHash = bcrypt.hashSync("shopl", 10);
  const admin = await prisma.adminUser.upsert({
    where: { username: "Zarqaan" },
    update: { passwordHash: adminPasswordHash },
    create: {
      username: "Zarqaan",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
    },
  });
  console.log("Admin user seeded:", admin.username);

  // 2. Seed Settings Credential
  const settingsPasswordHash = bcrypt.hashSync("shop", 10);
  const settingsCred = await prisma.settingsCredential.upsert({
    where: { username: "Zarqaan" },
    update: { passwordHash: settingsPasswordHash },
    create: {
      username: "Zarqaan",
      passwordHash: settingsPasswordHash,
      requireAdminPrompt: false,
      requireSettingsPrompt: true,
    },
  });
  console.log("Settings credentials seeded:", settingsCred.username);

  // 3. Seed Store & Help Centre Settings
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "ZARQAAN",
      brandDescription: "Modern, luxury, and authentic apparel crafted for distinction.",
      contactPhone: "8801700000000",
      contactEmail: "concierge@zarqaan.com",
      address: "Gulshan-2, Dhaka, Bangladesh",
      footerInfo: "© 2026 ZARQAAN. All rights reserved. Crafted for excellence.",
      defaultShippingCharge: 80.0,
      freeShippingThreshold: 3500.0,
      lowStockThreshold: 5,
      shippingPolicy: "We deliver across Dhaka within 2-3 business days (৳80) and all districts of Bangladesh within 3-5 business days (৳120). Cash on delivery available nationwide.",
      returnPolicy: "Eligible returns are accepted within 7 days in unworn condition with tags attached. Contact WhatsApp support with your Order ID.",
      privacyPolicy: "We safeguard all customer data strictly. Your phone and shipping address are solely used for delivery fulfillment.",
      termsAndConditions: "All prices are stated in Bangladeshi Taka (৳ BDT). Orders are processed in Asia/Dhaka time. By ordering, you accept our standard terms.",
    },
  });

  await prisma.helpCentreSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      whatsappNumber: "8801700000000",
      displayName: "ZARQAAN Concierge Desk",
      supportInstructions: "Our customer support team is active 10:00 AM – 10:00 PM (Asia/Dhaka). Provide your Order ID for prompt help.",
    },
  });

  // 4. Seed Product Groups
  const panjabiGroup = await prisma.productGroup.upsert({
    where: { slug: "panjabi-collection" },
    update: {},
    create: {
      name: "Panjabi Collection",
      slug: "panjabi-collection",
      description: "Exclusive handcrafted semi-fitted and classic panjabis in pure cotton, jacquard and linen silk.",
      coverImage: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop",
      displayOrder: 1,
      isActive: true,
    },
  });

  const shirtsGroup = await prisma.productGroup.upsert({
    where: { slug: "formal-executive-shirts" },
    update: {},
    create: {
      name: "Formal & Executive Shirts",
      slug: "formal-executive-shirts",
      description: "Crisp Egyptian cotton and spread collar formal shirts tailored for modern executives.",
      coverImage: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop",
      displayOrder: 2,
      isActive: true,
    },
  });

  const casualGroup = await prisma.productGroup.upsert({
    where: { slug: "casual-linen-collection" },
    update: {},
    create: {
      name: "Casual Linen & Polos",
      slug: "casual-linen-collection",
      description: "Breathable pure linen shirts and premium pique polo shirts for refined leisure.",
      coverImage: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop",
      displayOrder: 3,
      isActive: true,
    },
  });

  // 5. Seed Products with Variants, Images and Initial Stock Movement
  const existingProductCount = await prisma.product.count();
  if (existingProductCount === 0) {
    // Product 1: Royal Black Embroidered Panjabi
    const prod1 = await prisma.product.create({
      data: {
        name: "Royal Obsidian Embroidered Panjabi",
        slug: "royal-obsidian-embroidered-panjabi",
        description: "Exquisite jet-black premium combed cotton panjabi with understated metallic thread embroidery on the placket and mandarin collar. Designed with discreet side seam pockets and custom monogrammed buttons.",
        fabric: "100% Superfine Combed Cotton",
        regularPrice: 3850,
        offerPrice: 3450,
        actualPurchaseCost: 1950,
        availableStock: 28,
        sku: "ZQ-PJ-001",
        isAvailable: true,
        isFeatured: true,
        brand: "ZARQAAN",
        tags: "Panjabi, Black, Luxury, Eid, Festive",
        weight: "420g",
        groupId: panjabiGroup.id,
        images: {
          create: [
            {
              url: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop",
              alt: "Royal Obsidian Embroidered Panjabi Front View",
              displayOrder: 0,
              isPrimary: true,
            },
            {
              url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1000&auto=format&fit=crop",
              alt: "Obsidian Panjabi Embroidery Details",
              displayOrder: 1,
              isPrimary: false,
            },
          ],
        },
        variants: {
          create: [
            {
              sku: "ZQ-PJ-001-BLK-M",
              color: "Jet Black",
              size: "M (40)",
              actualPurchaseCost: 1950,
              regularPrice: 3850,
              offerPrice: 3450,
              stockQuantity: 10,
              isAvailable: true,
            },
            {
              sku: "ZQ-PJ-001-BLK-L",
              color: "Jet Black",
              size: "L (42)",
              actualPurchaseCost: 1950,
              regularPrice: 3850,
              offerPrice: 3450,
              stockQuantity: 12,
              isAvailable: true,
            },
            {
              sku: "ZQ-PJ-001-BLK-XL",
              color: "Jet Black",
              size: "XL (44)",
              actualPurchaseCost: 1950,
              regularPrice: 3850,
              offerPrice: 3450,
              stockQuantity: 6,
              isAvailable: true,
            },
          ],
        },
      },
      include: { variants: true },
    });

    // Record initial inventory logs for prod1
    for (const v of prod1.variants) {
      await prisma.inventoryTransaction.create({
        data: {
          productId: prod1.id,
          variantId: v.id,
          type: "INITIAL_STOCK",
          quantityChange: v.stockQuantity,
          previousStock: 0,
          newStock: v.stockQuantity,
          unitCost: v.actualPurchaseCost,
          recordedBy: "Zarqaan",
          notes: "Initial inventory batch load",
        },
      });
    }

    // Product 2: Imperial Ivory Silk Blend Panjabi
    const prod2 = await prisma.product.create({
      data: {
        name: "Imperial Ivory Silk Blend Panjabi",
        slug: "imperial-ivory-silk-blend-panjabi",
        description: "Opulent ivory raw-silk blend panjabi with hand-finished french knot detailing along the collar line. Features an exceptionally soft inner lining for effortless luxury all day.",
        fabric: "Pure Raw Silk & Fine Cotton Blend",
        regularPrice: 4200,
        offerPrice: 3750,
        actualPurchaseCost: 2100,
        availableStock: 20,
        sku: "ZQ-PJ-002",
        isAvailable: true,
        isFeatured: true,
        brand: "ZARQAAN",
        tags: "Panjabi, Ivory, Silk, Wedding, Luxury",
        weight: "450g",
        groupId: panjabiGroup.id,
        images: {
          create: [
            {
              url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1000&auto=format&fit=crop",
              alt: "Imperial Ivory Silk Blend Panjabi",
              displayOrder: 0,
              isPrimary: true,
            },
          ],
        },
        variants: {
          create: [
            {
              sku: "ZQ-PJ-002-IVR-M",
              color: "Ivory White",
              size: "M (40)",
              actualPurchaseCost: 2100,
              regularPrice: 4200,
              offerPrice: 3750,
              stockQuantity: 8,
              isAvailable: true,
            },
            {
              sku: "ZQ-PJ-002-IVR-L",
              color: "Ivory White",
              size: "L (42)",
              actualPurchaseCost: 2100,
              regularPrice: 4200,
              offerPrice: 3750,
              stockQuantity: 8,
              isAvailable: true,
            },
            {
              sku: "ZQ-PJ-002-IVR-XL",
              color: "Ivory White",
              size: "XL (44)",
              actualPurchaseCost: 2100,
              regularPrice: 4200,
              offerPrice: 3750,
              stockQuantity: 4,
              isAvailable: true,
            },
          ],
        },
      },
      include: { variants: true },
    });

    for (const v of prod2.variants) {
      await prisma.inventoryTransaction.create({
        data: {
          productId: prod2.id,
          variantId: v.id,
          type: "INITIAL_STOCK",
          quantityChange: v.stockQuantity,
          previousStock: 0,
          newStock: v.stockQuantity,
          unitCost: v.actualPurchaseCost,
          recordedBy: "Zarqaan",
          notes: "Initial inventory batch load",
        },
      });
    }

    // Product 3: Midnight Navy Executive Shirt
    const prod3 = await prisma.product.create({
      data: {
        name: "Midnight Navy Cutaway Executive Shirt",
        slug: "midnight-navy-cutaway-executive-shirt",
        description: "Tailored slim-fit executive dress shirt in 120s two-ply Giza cotton. Features a semi-spread cutaway collar, reinforced mother-of-pearl buttons, and wrinkle-resistant easy iron finish.",
        fabric: "120s Two-Ply Giza Cotton",
        regularPrice: 2450,
        offerPrice: 2150,
        actualPurchaseCost: 1200,
        availableStock: 25,
        sku: "ZQ-SH-001",
        isAvailable: true,
        isFeatured: true,
        brand: "ZARQAAN",
        tags: "Shirt, Formal, Navy, Executive, Office",
        weight: "280g",
        groupId: shirtsGroup.id,
        images: {
          create: [
            {
              url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop",
              alt: "Midnight Navy Executive Shirt",
              displayOrder: 0,
              isPrimary: true,
            },
          ],
        },
        variants: {
          create: [
            {
              sku: "ZQ-SH-001-NVY-15",
              color: "Midnight Navy",
              size: "15 (M)",
              actualPurchaseCost: 1200,
              regularPrice: 2450,
              offerPrice: 2150,
              stockQuantity: 10,
              isAvailable: true,
            },
            {
              sku: "ZQ-SH-001-NVY-155",
              color: "Midnight Navy",
              size: "15.5 (L)",
              actualPurchaseCost: 1200,
              regularPrice: 2450,
              offerPrice: 2150,
              stockQuantity: 10,
              isAvailable: true,
            },
            {
              sku: "ZQ-SH-001-NVY-16",
              color: "Midnight Navy",
              size: "16 (XL)",
              actualPurchaseCost: 1200,
              regularPrice: 2450,
              offerPrice: 2150,
              stockQuantity: 5,
              isAvailable: true,
            },
          ],
        },
      },
      include: { variants: true },
    });

    for (const v of prod3.variants) {
      await prisma.inventoryTransaction.create({
        data: {
          productId: prod3.id,
          variantId: v.id,
          type: "INITIAL_STOCK",
          quantityChange: v.stockQuantity,
          previousStock: 0,
          newStock: v.stockQuantity,
          unitCost: v.actualPurchaseCost,
          recordedBy: "Zarqaan",
          notes: "Initial inventory batch load",
        },
      });
    }

    // Product 4: Standalone Product (not belonging to any group, per section 6.2)
    const prod4 = await prisma.product.create({
      data: {
        name: "Monogrammed Noir Leather Belt",
        slug: "monogrammed-noir-leather-belt",
        description: "Handcrafted full-grain Italian leather belt with a brushed gunmetal buckle subtly engraved with the ZARQAAN crest.",
        fabric: "100% Full-Grain Vegetable Tanned Leather",
        regularPrice: 1850,
        offerPrice: 1550,
        actualPurchaseCost: 850,
        availableStock: 15,
        sku: "ZQ-AC-001",
        isAvailable: true,
        isFeatured: false,
        brand: "ZARQAAN",
        tags: "Leather, Belt, Accessories, Standalone",
        weight: "220g",
        groupId: null, // Standalone product!
        images: {
          create: [
            {
              url: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=1000&auto=format&fit=crop",
              alt: "Monogrammed Noir Leather Belt",
              displayOrder: 0,
              isPrimary: true,
            },
          ],
        },
        variants: {
          create: [
            {
              sku: "ZQ-AC-001-34",
              color: "Noir Black",
              size: "34",
              actualPurchaseCost: 850,
              regularPrice: 1850,
              offerPrice: 1550,
              stockQuantity: 5,
              isAvailable: true,
            },
            {
              sku: "ZQ-AC-001-36",
              color: "Noir Black",
              size: "36",
              actualPurchaseCost: 850,
              regularPrice: 1850,
              offerPrice: 1550,
              stockQuantity: 6,
              isAvailable: true,
            },
            {
              sku: "ZQ-AC-001-38",
              color: "Noir Black",
              size: "38",
              actualPurchaseCost: 850,
              regularPrice: 1850,
              offerPrice: 1550,
              stockQuantity: 4,
              isAvailable: true,
            },
          ],
        },
      },
      include: { variants: true },
    });

    for (const v of prod4.variants) {
      await prisma.inventoryTransaction.create({
        data: {
          productId: prod4.id,
          variantId: v.id,
          type: "INITIAL_STOCK",
          quantityChange: v.stockQuantity,
          previousStock: 0,
          newStock: v.stockQuantity,
          unitCost: v.actualPurchaseCost,
          recordedBy: "Zarqaan",
          notes: "Initial inventory batch load",
        },
      });
    }

    // 6. Seed a sample customer and completed order so reporting and activities have historical baseline
    const customerPasswordHash = bcrypt.hashSync("zarqaan123", 10);
    const sampleCustomer = await prisma.customer.create({
      data: {
        phone: "01711223344",
        passwordHash: customerPasswordHash,
        fullName: "Tanvir Ahmed",
        address: "House 14, Road 7, Banani, Dhaka-1213",
        altPhone: "01811223344",
      },
    });

    // Create a delivered order to establish realized profit snapshot
    const order1 = await prisma.order.create({
      data: {
        orderNumber: "ZQ-ORD-1001",
        customerId: sampleCustomer.id,
        customerName: "Tanvir Ahmed",
        phone: "01711223344",
        whatsappNumber: "8801711223344",
        deliveryAddress: "House 14, Road 7, Banani, Dhaka-1213",
        deliveryInstructions: "Call before dispatch",
        status: "DELIVERED",
        customerFacingStatus: "Your parcel delivery successful",
        subtotal: 3450,
        shippingCharge: 80,
        discount: 0,
        totalAmount: 3530,
        paymentMethod: "CASH_ON_DELIVERY",
        paymentStatus: "PAID",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        items: {
          create: [
            {
              productId: prod1.id,
              variantId: prod1.variants[0].id,
              productName: prod1.name,
              productImage: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop",
              variantInfo: "Jet Black / M (40)",
              sku: prod1.variants[0].sku,
              size: "M (40)",
              color: "Jet Black",
              fabric: prod1.fabric,
              unitSellingPrice: 3850,
              appliedOfferPrice: 3450,
              unitPurchaseCost: 1950,
              quantity: 1,
              subtotal: 3450,
              totalPurchaseCost: 1950,
              groupName: "Panjabi Collection",
              groupId: panjabiGroup.id,
            },
          ],
        },
        statusHistory: {
          create: [
            { status: "PENDING", customerFacingStatus: "Order Placed", note: "Order placed by customer" },
            { status: "READY_FOR_DISPATCH", customerFacingStatus: "Your parcel is ready", note: "Package prepared and inspected" },
            { status: "OUT_FOR_DELIVERY", customerFacingStatus: "Your parcel has been ready to delivery", note: "Handed over to courier" },
            { status: "DELIVERED", customerFacingStatus: "Your parcel delivery successful", note: "Delivered to customer" },
          ],
        },
      },
    });

    // Also seed a pending order
    await prisma.order.create({
      data: {
        orderNumber: "ZQ-ORD-1002",
        customerId: sampleCustomer.id,
        customerName: "Tanvir Ahmed",
        phone: "01711223344",
        deliveryAddress: "House 14, Road 7, Banani, Dhaka-1213",
        status: "PENDING",
        customerFacingStatus: "Order Placed",
        subtotal: 2150,
        shippingCharge: 80,
        discount: 0,
        totalAmount: 2230,
        paymentMethod: "CASH_ON_DELIVERY",
        paymentStatus: "UNPAID",
        createdAt: new Date(),
        items: {
          create: [
            {
              productId: prod3.id,
              variantId: prod3.variants[0].id,
              productName: prod3.name,
              productImage: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop",
              variantInfo: "Midnight Navy / 15 (M)",
              sku: prod3.variants[0].sku,
              size: "15 (M)",
              color: "Midnight Navy",
              fabric: prod3.fabric,
              unitSellingPrice: 2450,
              appliedOfferPrice: 2150,
              unitPurchaseCost: 1200,
              quantity: 1,
              subtotal: 2150,
              totalPurchaseCost: 1200,
              groupName: "Formal & Executive Shirts",
              groupId: shirtsGroup.id,
            },
          ],
        },
        statusHistory: {
          create: [
            { status: "PENDING", customerFacingStatus: "Order Placed", note: "Awaiting fulfillment" },
          ],
        },
      },
    });

    // Customer review for delivered product
    await prisma.customerReview.create({
      data: {
        productId: prod1.id,
        customerId: sampleCustomer.id,
        orderId: order1.id,
        rating: 5,
        comment: "অসাধারণ ফেব্রিক কোয়ালিটি এবং একদম নিখুঁত ফিটিং। কালো রঙের ফিনিশিং প্রিমিয়াম এবং প্যাকেজিং অত্যন্ত চমৎকার হয়েছে!",
        isVerifiedPurchase: true,
        isApproved: true,
      },
    });

    console.log("Sample customer and initial orders seeded successfully.");
  }

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
