export default function StatsCard({
  title,
  value,
  icon: Icon,
  color,
  background,
  description,
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ backgroundColor: background }}
      >
        <Icon size={20} color={color} />
      </div>

      <p className="text-sm text-gray-500">{title}</p>

      <h2 className="text-3xl font-bold mt-1">{value}</h2>

      <p className="text-xs text-gray-400 mt-2">{description}</p>
    </div>
  );
}
