import Link from "next/link";

export default function ProductCard({ product }) {
  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
      {/* Image area */}
      <div className="relative bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-700 dark:to-gray-800 aspect-square flex items-center justify-center">
        <span className="text-[7rem] group-hover:scale-110 transition-transform duration-300">
          {product.image}
        </span>

        {/* Organic badge */}
        {product.organic && (
          <span className="absolute top-3 left-3 px-2 py-1 bg-green-600 text-white text-xs font-semibold rounded-full shadow-sm">
            🌱 Organic
          </span>
        )}

        {/* Stock badge */}
        {product.quantity < 20 && (
          <span className="absolute top-3 right-3 px-2 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full shadow-sm">
            Only {product.quantity} left
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-1">
          {product.category}
        </p>
        <h3 className="font-bold text-gray-900 dark:text-white mb-1 line-clamp-1">
          {product.name}
        </h3>

        {/* Farmer + rating */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span className="truncate">🧑‍🌾 {product.farmer}</span>
          <span className="flex items-center gap-1 flex-shrink-0">
            ⭐ {product.rating}
          </span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              Rs. {product.price}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              per {product.unit}
            </p>
          </div>
          <Link
            href={`/marketplace/${product.id}`}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}