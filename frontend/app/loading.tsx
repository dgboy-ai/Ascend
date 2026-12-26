/* Navigation fallback (Next.js app/loading.tsx): shared skeleton splash
 * while a route segment suspends. Pages render richer per-page skeletons
 * once data fetching starts; this covers the gap before hydration. */
import { PageSplash } from "@/components/LoadingSkeleton";

export default function Loading() {
  return <PageSplash label="Loading" />;
}
