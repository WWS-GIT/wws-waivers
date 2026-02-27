import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-blue-600 mb-4">
            Wharfside Watersports
          </h1>
          <p className="text-xl text-gray-600">
            US Virgin Islands Boat Rental
          </p>
        </div>

        {/* Welcome Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 md:p-12 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Welcome to Your Boating Adventure!
          </h2>

          <p className="text-lg text-gray-700 mb-6">
            Before you take to the beautiful waters of the US Virgin Islands, we need to complete a few quick steps to ensure your safety and compliance with local regulations.
          </p>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 mb-8">
            <h3 className="font-bold text-lg text-blue-800 mb-3">
              What to Expect:
            </h3>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-600 font-bold mr-3">1.</span>
                <span><strong>Training Video</strong> - Watch a short safety and operation video (5-10 minutes)</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 font-bold mr-3">2.</span>
                <span><strong>Safety Quiz</strong> - Complete a brief quiz to test your knowledge (5 questions)</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 font-bold mr-3">3.</span>
                <span><strong>Digital Waiver</strong> - Sign the waiver for you and your guests</span>
              </li>
            </ul>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 mb-8">
            <h3 className="font-bold text-lg text-yellow-800 mb-2">
              Important Notes:
            </h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Total time: approximately 15-20 minutes</li>
              <li>• You must pass the quiz with 80% or higher</li>
              <li>• All guests must sign the waiver individually</li>
              <li>• This device works best on tablets and computers</li>
            </ul>
          </div>

          <div className="text-center">
            <Link
              href="/start"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl px-12 py-4 rounded-lg shadow-lg transition-colors duration-200"
            >
              Get Started
            </Link>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center text-gray-600 text-sm">
          <p>Questions? Contact us at the rental desk or call (340) 555-0100</p>
          <p className="mt-2">© 2024 Wharfside Watersports. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
