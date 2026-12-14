import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="bg-gray-950 text-white min-h-[85vh] flex items-center justify-center px-6">
      <div className="max-w-6xl mx-auto text-center">

        <span className="inline-block bg-blue-600/20 text-blue-400 px-4 py-2 rounded-full text-sm font-semibold mb-6">
          🚀 AI Business Partner
        </span>

        <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
          Your <span className="text-blue-500">AI Business Partner</span>
        </h1>

        <p className="mt-8 text-xl text-gray-300 max-w-3xl mx-auto leading-8">
          Start, build and grow your business with one AI assistant.
          Generate business plans, websites, marketing strategies,
          emails, content and much more—all in one place.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-5 mt-12">
          <Link to="/signup">
            <button className="bg-blue-600 hover:bg-blue-700 transition px-8 py-4 rounded-xl text-lg font-semibold w-60">
              Get Started Free
            </button>
          </Link>

          <Link to="/login">
            <button className="border border-gray-500 hover:border-white hover:bg-white hover:text-black transition px-8 py-4 rounded-xl text-lg font-semibold w-60">
              Login
            </button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-20">

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-3">
              💼 Business Planning
            </h3>
            <p className="text-gray-400">
              Validate ideas, create business plans and estimate budgets instantly.
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-3">
              📸 Snap &amp; Sell
            </h3>
            <p className="text-gray-400">
              One product photo becomes a full sales kit: listing, price idea,
              WhatsApp and Instagram posts, in Telugu, Hindi and more.
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-3">
              📈 Grow Your Business
            </h3>
            <p className="text-gray-400">
              Get marketing strategies, SEO content, sales ideas and growth plans.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}

export default Hero;