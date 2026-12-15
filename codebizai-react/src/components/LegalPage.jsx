import Navbar from "./Navbar";
import Footer from "./Footer";

import { BUSINESS } from "../business";


/** Shared layout for policy pages: readable text column on a light card. */
function LegalPage({ title, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      <Navbar />

      <main className="flex-1 px-4 md:px-6 py-10 md:py-14">
        <article className="max-w-3xl mx-auto bg-white text-gray-800 rounded-2xl shadow p-6 md:p-10 leading-7 space-y-5 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:pt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_a]:text-blue-600 [&_a]:underline">
          <header>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500 mt-2">Last updated: {BUSINESS.updated}</p>
          </header>
          {children}
        </article>
      </main>

      <Footer />
    </div>
  );
}

export default LegalPage;
