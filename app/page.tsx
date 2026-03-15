import { createClient } from "@/lib/supabase/client";
import { InspirationCapsule } from "@/components/InspirationCapsule";

const FALLBACK_QUOTE = "人间值得，未来可期。";

export default async function Home() {
  let quote = FALLBACK_QUOTE;
  const supabase = createClient();
  if (supabase) {
    const { data } = await supabase.rpc("get_random_quote");
    if (data?.[0]?.content) quote = data[0].content;
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:py-16">
      <h1 className="mb-8 text-center text-2xl font-bold text-amber-900 sm:text-3xl">
        每日灵感胶囊
      </h1>
      <InspirationCapsule initialQuote={quote} />
    </main>
  );
}
