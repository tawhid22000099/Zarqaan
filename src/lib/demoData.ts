import { PrismaClient } from "@prisma/client";

export const DEFAULT_GROUPS_DATA = [
  {
    name: "Panjabi Collection",
    slug: "panjabi-collection",
    description: "Exclusive handcrafted semi-fitted and classic panjabis in pure cotton, jacquard and linen silk.",
    coverImage: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop",
    displayOrder: 1,
    products: [
      {
        name: "Royal Obsidian Embroidered Panjabi",
        slug: "royal-obsidian-embroidered-panjabi",
        description: "Exquisite jet-black premium combed cotton panjabi with understated metallic thread embroidery on the placket and mandarin collar. Designed with discreet side seam pockets and custom monogrammed buttons.",
        fabric: "100% Superfine Combed Cotton",
        regularPrice: 3850,
        offerPrice: 3450,
        actualPurchaseCost: 1950,
        availableStock: 30,
        sku: "ZQ-PJ-001",
        isAvailable: true,
        isFeatured: true,
        isBestseller: true,
        slideshowInterval: 3000,
        tags: "Panjabi, Black, Luxury, Eid, Festive",
        images: [
          { url: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
          { url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-PJ-001-M", color: "Obsidian Black", size: "M (40)", regularPrice: 3850, offerPrice: 3450, stockQuantity: 10 },
          { sku: "ZQ-PJ-001-L", color: "Obsidian Black", size: "L (42)", regularPrice: 3850, offerPrice: 3450, stockQuantity: 12 },
          { sku: "ZQ-PJ-001-XL", color: "Obsidian Black", size: "XL (44)", regularPrice: 3850, offerPrice: 3450, stockQuantity: 8 },
        ],
      },
      {
        name: "Ivory Silk Jacquard Festive Panjabi",
        slug: "ivory-silk-jacquard-festive-panjabi",
        description: "Subtle woven geometric jacquard texture on rich ivory raw silk blend. Features concealed snap buttons, tailored slim cut, and breathable satin finish lining.",
        fabric: "Raw Silk & Cotton Jacquard",
        regularPrice: 4200,
        offerPrice: 3750,
        actualPurchaseCost: 2150,
        availableStock: 25,
        sku: "ZQ-PJ-002",
        isAvailable: true,
        isFeatured: true,
        isBestseller: true,
        slideshowInterval: 2500,
        tags: "Panjabi, Ivory, Silk, Wedding, Festive",
        images: [
          { url: "https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-PJ-002-M", color: "Pearl Ivory", size: "M (40)", regularPrice: 4200, offerPrice: 3750, stockQuantity: 8 },
          { sku: "ZQ-PJ-002-L", color: "Pearl Ivory", size: "L (42)", regularPrice: 4200, offerPrice: 3750, stockQuantity: 10 },
          { sku: "ZQ-PJ-002-XL", color: "Pearl Ivory", size: "XL (44)", regularPrice: 4200, offerPrice: 3750, stockQuantity: 7 },
        ],
      },
      {
        name: "Midnight Navy Semi-Fitted Panjabi",
        slug: "midnight-navy-semi-fitted-panjabi",
        description: "Deep oceanic navy shade crafted with compact high-density long staple cotton. Contrast metal eyelets on placket and modern curve hemline.",
        fabric: "100% High-Density Combed Cotton",
        regularPrice: 3600,
        offerPrice: 3190,
        actualPurchaseCost: 1750,
        availableStock: 20,
        sku: "ZQ-PJ-003",
        isAvailable: true,
        isFeatured: false,
        isBestseller: false,
        slideshowInterval: 3000,
        tags: "Panjabi, Navy, Casual, Modern",
        images: [
          { url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-PJ-003-M", color: "Midnight Navy", size: "M (40)", regularPrice: 3600, offerPrice: 3190, stockQuantity: 8 },
          { sku: "ZQ-PJ-003-L", color: "Midnight Navy", size: "L (42)", regularPrice: 3600, offerPrice: 3190, stockQuantity: 12 },
        ],
      },
    ],
  },
  {
    name: "Formal & Executive Shirts",
    slug: "formal-executive-shirts",
    description: "Crisp Egyptian cotton and spread collar formal shirts tailored for modern executives.",
    coverImage: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop",
    displayOrder: 2,
    products: [
      {
        name: "Sky Crisp Egyptian Executive Shirt",
        slug: "sky-crisp-egyptian-executive-shirt",
        description: "Finely woven 120/2 two-ply Egyptian Giza cotton with non-iron finish. Mother of pearl buttons, English spread collar, and convertible cuffs.",
        fabric: "100% Egyptian Giza Cotton (120/2)",
        regularPrice: 2850,
        offerPrice: 2450,
        actualPurchaseCost: 1350,
        availableStock: 28,
        sku: "ZQ-SH-001",
        isAvailable: true,
        isFeatured: true,
        isBestseller: true,
        slideshowInterval: 3000,
        tags: "Shirt, Formal, Sky Blue, Executive, Non-iron",
        images: [
          { url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-SH-001-39", color: "Sky Blue", size: "39 (15.5)", regularPrice: 2850, offerPrice: 2450, stockQuantity: 8 },
          { sku: "ZQ-SH-001-40", color: "Sky Blue", size: "40 (16.0)", regularPrice: 2850, offerPrice: 2450, stockQuantity: 10 },
          { sku: "ZQ-SH-001-42", color: "Sky Blue", size: "42 (16.5)", regularPrice: 2850, offerPrice: 2450, stockQuantity: 10 },
        ],
      },
      {
        name: "Platinum Spread Collar White Shirt",
        slug: "platinum-spread-collar-white-shirt",
        description: "Timeless optical white twill weave dress shirt. Treated with easy-care breathability technology for 14-hour crease resistance.",
        fabric: "100% Superfine Cotton Twill",
        regularPrice: 2950,
        offerPrice: 2550,
        actualPurchaseCost: 1400,
        availableStock: 24,
        sku: "ZQ-SH-002",
        isAvailable: true,
        isFeatured: false,
        isBestseller: true,
        slideshowInterval: 3000,
        tags: "Shirt, Formal, White, Classic, Corporate",
        images: [
          { url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-SH-002-39", color: "Optical White", size: "39 (15.5)", regularPrice: 2950, offerPrice: 2550, stockQuantity: 8 },
          { sku: "ZQ-SH-002-40", color: "Optical White", size: "40 (16.0)", regularPrice: 2950, offerPrice: 2550, stockQuantity: 8 },
          { sku: "ZQ-SH-002-42", color: "Optical White", size: "42 (16.5)", regularPrice: 2950, offerPrice: 2550, stockQuantity: 8 },
        ],
      },
    ],
  },
  {
    name: "Casual Linen & Polos",
    slug: "casual-linen-collection",
    description: "Breathable pure linen shirts and premium pique polo shirts for refined leisure.",
    coverImage: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop",
    displayOrder: 3,
    products: [
      {
        name: "Breathable Pure Linen Relaxed Shirt",
        slug: "breathable-pure-linen-relaxed-shirt",
        description: "100% Normandy flax linen pre-washed for velvety softness. Camp collar, natural horn buttons, relaxed vacation silhouette.",
        fabric: "100% Pure Normandy Linen",
        regularPrice: 2650,
        offerPrice: 2290,
        actualPurchaseCost: 1200,
        availableStock: 22,
        sku: "ZQ-LN-001",
        isAvailable: true,
        isFeatured: true,
        isBestseller: false,
        slideshowInterval: 3000,
        tags: "Linen, Summer, Relaxed, Casual, Olive",
        images: [
          { url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-LN-001-M", color: "Sage Olive", size: "M", regularPrice: 2650, offerPrice: 2290, stockQuantity: 10 },
          { sku: "ZQ-LN-001-L", color: "Sage Olive", size: "L", regularPrice: 2650, offerPrice: 2290, stockQuantity: 12 },
        ],
      },
      {
        name: "Signature Pique Cotton Polo",
        slug: "signature-pique-cotton-polo",
        description: "Heavyweight 230 GSM double-pique combed cotton polo. Tailored collar that won't curl, ribbed armbands, and vented step hem.",
        fabric: "230 GSM Double Pique Cotton",
        regularPrice: 1850,
        offerPrice: 1550,
        actualPurchaseCost: 850,
        availableStock: 35,
        sku: "ZQ-PL-001",
        isAvailable: true,
        isFeatured: false,
        isBestseller: true,
        slideshowInterval: 2500,
        tags: "Polo, Pique, Black, Everyday, Casual",
        images: [
          { url: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-PL-001-M", color: "Deep Obsidian", size: "M", regularPrice: 1850, offerPrice: 1550, stockQuantity: 15 },
          { sku: "ZQ-PL-001-L", color: "Deep Obsidian", size: "L", regularPrice: 1850, offerPrice: 1550, stockQuantity: 12 },
          { sku: "ZQ-PL-001-XL", color: "Deep Obsidian", size: "XL", regularPrice: 1850, offerPrice: 1550, stockQuantity: 8 },
        ],
      },
    ],
  },
  {
    name: "T-Shirts",
    slug: "t-shirts",
    description: "Premium heavyweight combed cotton crewnecks and relaxed oversized tees.",
    coverImage: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop",
    displayOrder: 4,
    products: [
      {
        name: "Heavyweight 240 GSM Obsidian Tee",
        slug: "heavyweight-240-gsm-obsidian-tee",
        description: "Ultra-durable 240 GSM compact organic combed cotton. Pre-shrunk with seamless side construction and thick 1.25-inch ribbed collar.",
        fabric: "240 GSM Organic Combed Cotton",
        regularPrice: 1450,
        offerPrice: 1190,
        actualPurchaseCost: 550,
        availableStock: 40,
        sku: "ZQ-TS-001",
        isAvailable: true,
        isFeatured: true,
        isBestseller: true,
        slideshowInterval: 3000,
        tags: "T-shirt, Black, Heavyweight, Streetwear, Essential",
        images: [
          { url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-TS-001-M", color: "Jet Black", size: "M", regularPrice: 1450, offerPrice: 1190, stockQuantity: 15 },
          { sku: "ZQ-TS-001-L", color: "Jet Black", size: "L", regularPrice: 1450, offerPrice: 1190, stockQuantity: 15 },
          { sku: "ZQ-TS-001-XL", color: "Jet Black", size: "XL", regularPrice: 1450, offerPrice: 1190, stockQuantity: 10 },
        ],
      },
      {
        name: "Minimalist Drop-Shoulder Oversized Tee",
        slug: "minimalist-drop-shoulder-oversized-tee",
        description: "Contemporary boxy drop-shoulder silhouette in pure off-white. Enzyme washed for an ultra-soft cloud touch.",
        fabric: "220 GSM Bio-Washed Cotton",
        regularPrice: 1550,
        offerPrice: 1290,
        actualPurchaseCost: 600,
        availableStock: 30,
        sku: "ZQ-TS-002",
        isAvailable: true,
        isFeatured: false,
        isBestseller: false,
        slideshowInterval: 3000,
        tags: "T-shirt, White, Oversized, Drop-shoulder",
        images: [
          { url: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-TS-002-M", color: "Off-White", size: "M", regularPrice: 1550, offerPrice: 1290, stockQuantity: 15 },
          { sku: "ZQ-TS-002-L", color: "Off-White", size: "L", regularPrice: 1550, offerPrice: 1290, stockQuantity: 15 },
        ],
      },
    ],
  },
  {
    name: "Hoodies",
    slug: "hoodies",
    description: "Architectural luxury fleece and French terry hoodies with structured double-layer hoods.",
    coverImage: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop",
    displayOrder: 5,
    products: [
      {
        name: "Signature 420 GSM French Terry Hoodie",
        slug: "signature-420-gsm-french-terry-hoodie",
        description: "Heavyweight 420 GSM 100% looped French terry cotton. Custom oversized crossover hood without cheap drawstrings. Seamless kangaroo pocket.",
        fabric: "420 GSM Heavyweight Loopback Terry",
        regularPrice: 2850,
        offerPrice: 2450,
        actualPurchaseCost: 1350,
        availableStock: 25,
        sku: "ZQ-HD-001",
        isAvailable: true,
        isFeatured: true,
        isBestseller: true,
        slideshowInterval: 3000,
        tags: "Hoodie, Streetwear, Heavyweight, Black, Luxury",
        images: [
          { url: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-HD-001-M", color: "Obsidian Black", size: "M", regularPrice: 2850, offerPrice: 2450, stockQuantity: 10 },
          { sku: "ZQ-HD-001-L", color: "Obsidian Black", size: "L", regularPrice: 2850, offerPrice: 2450, stockQuantity: 10 },
          { sku: "ZQ-HD-001-XL", color: "Obsidian Black", size: "XL", regularPrice: 2850, offerPrice: 2450, stockQuantity: 5 },
        ],
      },
    ],
  },
  {
    name: "Caps",
    slug: "caps",
    description: "Structured 6-panel caps, baseball dad hats and minimal accessories.",
    coverImage: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop",
    displayOrder: 6,
    products: [
      {
        name: "Monogram Embroidered Luxury Dad Hat",
        slug: "monogram-embroidered-luxury-dad-hat",
        description: "Classic 6-panel low profile dad cap in heavy washed cotton chino. Antiqued brass buckle adjustment and tonal 3D embroidery.",
        fabric: "100% Washed Cotton Chino Twill",
        regularPrice: 1250,
        offerPrice: 950,
        actualPurchaseCost: 450,
        availableStock: 30,
        sku: "ZQ-CP-001",
        isAvailable: true,
        isFeatured: false,
        isBestseller: true,
        slideshowInterval: 2500,
        tags: "Cap, Headwear, Black, Embroidered",
        images: [
          { url: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=1000&auto=format&fit=crop", isPrimary: true },
          { url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop", isPrimary: false },
        ],
        variants: [
          { sku: "ZQ-CP-001-OS", color: "Jet Black", size: "Free Size", regularPrice: 1250, offerPrice: 950, stockQuantity: 30 },
        ],
      },
    ],
  },
];

export async function seedDefaultDemoData(prisma: PrismaClient) {
  let createdGroupsCount = 0;
  let createdProductsCount = 0;

  for (const groupData of DEFAULT_GROUPS_DATA) {
    const group = await prisma.productGroup.upsert({
      where: { slug: groupData.slug },
      update: {
        name: groupData.name,
        description: groupData.description,
        coverImage: groupData.coverImage,
        displayOrder: groupData.displayOrder,
        isActive: true,
      },
      create: {
        name: groupData.name,
        slug: groupData.slug,
        description: groupData.description,
        coverImage: groupData.coverImage,
        displayOrder: groupData.displayOrder,
        isActive: true,
      },
    });
    createdGroupsCount++;

    for (const prod of groupData.products) {
      const existing = await prisma.product.findUnique({
        where: { slug: prod.slug },
      });

      if (!existing) {
        await prisma.product.create({
          data: {
            name: prod.name,
            slug: prod.slug,
            description: prod.description,
            fabric: prod.fabric,
            regularPrice: prod.regularPrice,
            offerPrice: prod.offerPrice,
            actualPurchaseCost: prod.actualPurchaseCost,
            availableStock: prod.availableStock,
            sku: prod.sku,
            isAvailable: prod.isAvailable,
            isFeatured: prod.isFeatured,
            isBestseller: prod.isBestseller,
            slideshowInterval: prod.slideshowInterval,
            tags: prod.tags,
            groupId: group.id,
            images: {
              create: prod.images.map((img, idx) => ({
                url: img.url,
                alt: `${prod.name} image ${idx + 1}`,
                isPrimary: img.isPrimary,
                displayOrder: idx,
              })),
            },
            variants: {
              create: prod.variants.map((v) => ({
                sku: v.sku,
                color: v.color,
                size: v.size,
                regularPrice: v.regularPrice,
                offerPrice: v.offerPrice,
                actualPurchaseCost: prod.actualPurchaseCost,
                stockQuantity: v.stockQuantity,
                isAvailable: true,
              })),
            },
          },
        });
        createdProductsCount++;
      } else {
        // If product exists, ensure it is linked to the right group and isAvailable
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            groupId: group.id,
            isAvailable: true,
            isBestseller: prod.isBestseller,
            slideshowInterval: prod.slideshowInterval,
          },
        });
      }
    }
  }

  return {
    groupsCount: createdGroupsCount,
    productsCount: createdProductsCount,
    message: `সফলভাবে ${createdGroupsCount}টি গ্রুপ ও পণ্যসমূহ রিস্টোর করা হয়েছে!`,
  };
}
