import dynamic from 'next/dynamic'
import SeoHeader from '@/components/seo/SeoHeader'
import Hero from '@/components/home/Hero'
import { GET_CLIENT_SIDE_CATEGORY_BY_SLUG } from '@/graphql'
import { serverQuery } from '@/lib/server-query'
import { isNotFoundError } from '@/utils/errors'
import { MenuData } from '@/helpers/MenuData'
import { indexableRobots } from '@/utils/env'

// Dynamic imports for better performance
const Category = dynamic(() => import('@/components/home/Category'), { ssr: true })
const FeaturedCollection = dynamic(() => import('@/components/home/FeaturedCollection'), { ssr: true })
const GiftGuide = dynamic(() => import('@/components/home/GiftGuide'), { ssr: true })
const SocialReels = dynamic(() => import('@/components/home/SocialReels'), { ssr: true })

export const revalidate = 300; // Revalidate every 5 minutes

// SF-4: the home page's own canonical (the layout sets none).
export const metadata = {
  alternates: { canonical: "/" },
};

export default async function Page() {
  const meta = {
    title: "Nahara – Luxury Fine Jewellery Crafted for Modern Elegance",
    description: "Discover handcrafted fine jewellery at Nahara featuring diamonds, gold, sterling silver, and contemporary designs made for modern women. Shop rings, earrings, bracelets, necklaces, and more.",
    keywords: [
      "Nahara jewellery",
      "fine jewellery India",
      "diamond jewellery online",
      "gold jewellery",
      "925 silver jewellery",
      "women's jewellery"
    ],
    primaryKeywords: ["Nahara jewellery", "fine jewellery India"],
    author: "Nahara",
    robots: indexableRobots(),
    og: {
      title: "Nahara – Luxury Fine Jewellery Crafted for Modern Elegance",
      description: "Handcrafted fine jewellery in gold, diamonds, and silver made for modern elegance.",
    },
    twitter: {
      card: "summary_large_image",
      title: "Nahara – Luxury Fine Jewellery Crafted for Modern Elegance",
      description: "Explore premium handcrafted jewellery at Nahara.",
    }
  };

  let newEleganceProducts = [];
  let giftGuideProducts = [];

  try {
    const newEleganceSlug = "new-elegance";
    const giftGuideSlug = "gift-guide";
    // A collection that doesn't exist leaves its section empty; any other
    // failure (API down, a deploy restarting the gateway) throws, so the
    // ISR regeneration fails and the last good page keeps being served
    // instead of a home page with empty sections cached for 5 minutes.
    const fetchCategory = async (slug) => {
      try {
        const res = await serverQuery(GET_CLIENT_SIDE_CATEGORY_BY_SLUG, { slug });
        return res?.getClientSideCategory?.products || [];
      } catch (err) {
        if (isNotFoundError(err)) return [];
        throw err;
      }
    };

    const [newEleganceRes, giftGuideRes] = await Promise.all([
      fetchCategory(newEleganceSlug),
      fetchCategory(giftGuideSlug)
    ]);

    newEleganceProducts = newEleganceRes;
    giftGuideProducts = giftGuideRes;
  } catch (error) {
    console.error("Error fetching homepage category data:", error.message);
    throw error;
  }

  return (
    <>
      <SeoHeader meta={meta} />
      <Hero categories={MenuData} />
      <Category data={MenuData} />
      <FeaturedCollection data={newEleganceProducts} />
      <GiftGuide data={giftGuideProducts} />
      <SocialReels />
    </>
  );
}
