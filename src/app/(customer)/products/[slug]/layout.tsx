import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = getSiteUrl();

  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: {
        name: true,
        description: true,
        fabric: true,
        regularPrice: true,
        offerPrice: true,
        tags: true,
        brand: true,
        group: { select: { name: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
          take: 1,
          select: { url: true, alt: true },
        },
      },
    });

    if (!product) {
      return {
        title: "Product Not Found",
      };
    }

    const activePrice =
      product.offerPrice !== null &&
      product.offerPrice !== undefined &&
      product.offerPrice < product.regularPrice
        ? product.offerPrice
        : product.regularPrice;

    const shortDesc = product.description
      ? product.description.replace(/\s+/g, " ").trim().slice(0, 155)
      : `${product.name} — ৳${activePrice} BDT | ${product.brand || "ZARQAAN"} Luxury Apparel`;

    const primaryImage = product.images[0]?.url || "/images/logo.jpg";
    const imageUrl = primaryImage.startsWith("http")
      ? primaryImage
      : `${siteUrl}${primaryImage.startsWith("/") ? "" : "/"}${primaryImage}`;

    const keywordList = [
      product.name,
      product.group?.name || "",
      product.fabric || "",
      product.brand || "ZARQAAN",
      ...(product.tags ? product.tags.split(",").map((t) => t.trim()) : []),
    ].filter(Boolean);

    return {
      title: `${product.name} — ৳${activePrice}`,
      description: shortDesc,
      keywords: keywordList,
      alternates: {
        canonical: `${siteUrl}/products/${slug}`,
      },
      openGraph: {
        title: `${product.name} (৳${activePrice}) | ZARQAAN`,
        description: shortDesc,
        url: `${siteUrl}/products/${slug}`,
        type: "website",
        siteName: "ZARQAAN",
        images: [
          {
            url: imageUrl,
            alt: product.images[0]?.alt || product.name,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${product.name} — ৳${activePrice}`,
        description: shortDesc,
        images: [imageUrl],
      },
    };
  } catch {
    return {
      title: "ZARQAAN Collection",
    };
  }
}

export default async function ProductDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const siteUrl = getSiteUrl();

  let jsonLd: Record<string, unknown> | null = null;

  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: {
        name: true,
        description: true,
        sku: true,
        brand: true,
        regularPrice: true,
        offerPrice: true,
        availableStock: true,
        isAvailable: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
          select: { url: true },
        },
        reviews: {
          where: { isApproved: true, isHidden: false },
          select: { rating: true },
        },
      },
    });

    if (product) {
      const price =
        product.offerPrice !== null &&
        product.offerPrice !== undefined &&
        product.offerPrice < product.regularPrice
          ? product.offerPrice
          : product.regularPrice;

      const imageUrls = product.images.map((img) =>
        img.url.startsWith("http")
          ? img.url
          : `${siteUrl}${img.url.startsWith("/") ? "" : "/"}${img.url}`
      );

      const inStock = product.isAvailable && product.availableStock > 0;
      const reviewCount = product.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number(
              (
                product.reviews.reduce((sum, r) => sum + r.rating, 0) /
                reviewCount
              ).toFixed(1)
            )
          : null;

      jsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        sku: product.sku || slug,
        image: imageUrls.length > 0 ? imageUrls : [`${siteUrl}/images/logo.jpg`],
        brand: {
          "@type": "Brand",
          name: product.brand || "ZARQAAN",
        },
        offers: {
          "@type": "Offer",
          url: `${siteUrl}/products/${slug}`,
          priceCurrency: "BDT",
          price: String(price),
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        },
        ...(avgRating !== null && reviewCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: avgRating,
                reviewCount,
              },
            }
          : {}),
      };
    }
  } catch {
    jsonLd = null;
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}
