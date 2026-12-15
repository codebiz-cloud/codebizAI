import { Link } from "react-router-dom";

// A mock Instagram Story card that shows what the tool creates.
function StoryPreview() {
  return (
    <div className="relative mx-auto w-[230px] sm:w-[260px] aspect-[9/16] rounded-[2rem] p-[3px] brand-gradient shadow-2xl shadow-violet/30 rotate-2">
      <div className="h-full w-full rounded-[1.85rem] bg-[#15131f] overflow-hidden flex flex-col">
        <div className="flex gap-1 px-4 pt-4">
          <span className="h-1 flex-1 rounded-full bg-white/80" />
          <span className="h-1 flex-1 rounded-full bg-white/25" />
          <span className="h-1 flex-1 rounded-full bg-white/25" />
        </div>

        <p className="px-4 pt-3 text-[11px] font-semibold text-white/80">@thrift.with.sanju</p>

        <div className="mx-4 mt-3 flex-1 rounded-2xl bg-gradient-to-br from-[#2b2440] to-[#1a1726] flex items-center justify-center text-7xl">
          👟
        </div>

        <div className="px-4 py-4 space-y-2">
          <span className="inline-block rounded-full bg-neon px-2.5 py-0.5 text-[10px] font-bold text-ink">
            NEW DROP
          </span>
          <p className="font-display text-lg font-bold leading-tight text-white">
            Retro White Sneakers · Size 9
          </p>
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl font-bold text-neon">₹1,299</span>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-ink">
              DM to order 💬
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden px-4 md:px-6 pt-14 md:pt-20 pb-20">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[820px] rounded-full bg-violet/25 blur-[120px]" />

      <div className="relative max-w-6xl mx-auto grid md:grid-cols-2 gap-14 items-center">
        <div className="text-center md:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-neon" /> For students, creators &amp; small sellers
          </span>

          <h1 className="mt-6 text-[2.6rem] leading-[1.05] md:text-6xl font-bold tracking-tight">
            Snap it.
            <br />
            <span className="text-gradient">Post it. Sell it.</span>
          </h1>

          <p className="mt-6 text-lg text-muted max-w-xl mx-auto md:mx-0 leading-8">
            Take one photo of anything you sell. Get a ready-to-post Instagram Story,
            caption, hashtags and WhatsApp message in Telugu, Hindi, English and 5 more
            languages. No design skills needed.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
            <Link to="/signup" className="btn-primary text-center">
              Make my first post — free
            </Link>
            <Link to="/pricing" className="btn-ghost text-center">
              See pricing
            </Link>
          </div>

          <p className="mt-5 text-sm text-muted">3 free posts every day · No card needed</p>
        </div>

        <StoryPreview />
      </div>
    </section>
  );
}

export default Hero;
