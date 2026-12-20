import { createFileRoute } from "@tanstack/react-router";
import { Robotics } from "@/components/robotics/Robotics";
import { useReveal } from "@/components/shared/lib";
// All words, images, prices and Stripe links on this page live in this file:
import robotics from "@content/robotics.json";

// Hidden page: reachable only by typing venavitals.com/robotics. "noindex"
// keeps search engines from listing it. At launch, set seo.hidden to false in
// content/robotics.json and link it from the menu (see the launch checklist).
export const Route = createFileRoute("/robotics")({
  head: () => ({
    meta: [
      { title: robotics.seo.title },
      { name: "description", content: robotics.seo.description },
      ...(robotics.seo.hidden ? [{ name: "robots", content: "noindex, nofollow" }] : []),
      { property: "og:title", content: robotics.seo.shareTitle },
      { property: "og:description", content: robotics.seo.shareDescription },
      { property: "og:url", content: robotics.seo.url },
    ],
    links: [{ rel: "canonical", href: robotics.seo.url }],
  }),
  component: Page,
});

function Page() {
  useReveal();
  return <Robotics />;
}
