import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const products = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/products' }),
  schema: z.object({
    title: z.string(), seoTitle: z.string(), description: z.string(), slug: z.string(),
    h1: z.string(), intro: z.string(), asin: z.string().default(''), brand: z.string().default(''),
    category: z.string(), categorySlug: z.string(), subcategory: z.string().default(''),
    price: z.string().optional(), listPrice: z.string().optional(), discountPct: z.number().optional(),
    summary: z.string().default(''), dealPitch: z.string().default(''),
    useCases: z.array(z.string()).default([]), forWho: z.array(z.string()).default([]), notFor: z.array(z.string()).default([]),
    currency: z.string().default('EUR'), priceDate: z.string().optional(),
    rating: z.number().optional(), reviews: z.number().optional(),
    affiliateUrl: z.string().url(),
    images: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
    specs: z.record(z.string()).default({}),
    pros: z.array(z.string()), cons: z.array(z.string()),
    faq: z.array(z.object({ q: z.string(), a: z.string() })),
    buyingGuide: z.array(z.object({ title: z.string(), text: z.string() })),
    kind: z.enum(['product', 'tool']).default('product'), merchant: z.string().default(''), network: z.string().default('amazon'), source: z.string().default(''),
    features: z.array(z.string()).default([]),
    tool: z.object({ pricing: z.string().default(''), freeTrial: z.boolean().optional(), freePlan: z.boolean().optional(), platforms: z.array(z.string()).default([]) }).optional(),
    pin: z.object({ image: z.string(), width: z.number(), height: z.number(), title: z.string(), description: z.string(), board: z.string(), alt: z.string() }).optional(),
    social: z.string().optional(),
    gtin: z.string().optional(), mpn: z.string().optional(), returnDays: z.number().optional(),
    delivery: z.object({ label: z.string(), minDays: z.number(), maxDays: z.number(), free: z.boolean().optional(), cost: z.number().nullable().optional(), freeOver: z.number().nullable().optional(), fromPage: z.boolean().optional() }).optional(),
    offerStatus: z.enum(['active', 'ended', 'unknown']).default('active'),
    cta: z.string(), keywords: z.array(z.string()).default([]),
    publishedAt: z.string(), updatedAt: z.string(),
  }),
});

export const collections = { products };
