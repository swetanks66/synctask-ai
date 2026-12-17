import { Zap, CircleCheck, Sparkles } from "lucide-react";

export default function AuthLayout({ children }) {
  const features = [
    "Organize your priorities",
    "Break down complex tasks",
    "Build better focus habits",
  ];

  return (
    <div className="min-h-screen bg-[#F3F2F7] grid grid-cols-1 lg:grid-cols-2 p-4 gap-4">
      {/* Branding section */}

      <section className="hidden lg:flex flex-col justify-between bg-[#8054D5] text-white rounded-3xl p-12">
        <div className="flex items-center gap-3">
          <Zap size={32} fill="white" />

          <h1 className="text-2xl font-bold">SyncTask AI</h1>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-5 text-purple-100">
            <Sparkles size={18} />
            Your intelligent workspace
          </div>

          <h2 className="text-5xl font-bold leading-tight mb-6">
            Less chaos.
            <br />
            More momentum.
          </h2>

          <p className="text-purple-100 text-lg max-w-md">
            Turn your plans into progress with smarter task management and
            focused execution.
          </p>

          <div className="space-y-4 mt-8">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <CircleCheck size={20} />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          <div className="bg-white/15 rounded-2xl p-6 mt-10 max-w-md">
            <p className="text-purple-100 text-sm">Daily Momentum</p>

            <h3 className="text-4xl font-bold my-3">75%</h3>

            <div className="h-2 bg-white/25 rounded-full">
              <div className="h-full w-3/4 bg-white rounded-full" />
            </div>

            <p className="text-sm text-purple-100 mt-3">
              Small steps. Meaningful progress.
            </p>
          </div>
        </div>

        <p className="text-sm text-purple-200 mt-8">
          SyncTask AI — Make every task count.
        </p>
      </section>

      {/* Authentication form */}

      <section className="flex items-center justify-center bg-white rounded-3xl p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 text-[#8054D5] mb-8 lg:hidden">
            <Zap size={26} />
            <span className="text-xl font-bold">SyncTask AI</span>
          </div>

          {children}
        </div>
      </section>
    </div>
  );
}
