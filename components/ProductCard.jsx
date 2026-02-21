"use client";

import { motion } from "framer-motion";
import { ShoppingCart, Heart, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import VideoPopup from "./VideoPopup";

export default function ProductCard({ product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated, openLogin } = useAuth();

  const [showVideo, setShowVideo] = useState(false);

  const inWishlist = isInWishlist(product.id);

  /* ===== DERIVED DATA FROM API ONLY ===== */
  const primaryImage =
    product.images?.find((img) => img.is_primary)?.image_url ||
    product.images?.[0]?.image_url;

  // Use min_variant_price from API
  const price = parseFloat(product.min_variant_price);
  
  // Get the first variant to check for discount
  const firstVariant = product.variant_combinations?.[0];
  const originalPrice = firstVariant?.extra_price ? parseFloat(firstVariant.extra_price) : null;
  const discount = firstVariant?.discount ? parseFloat(firstVariant.discount) : null;
  
  // Calculate discount percentage
  const discountPercent = discount && discount > 0 ? Math.round(discount) : null;

  const category = product.category?.name;

  // Get video URL if available
  const videoUrl = product.videos?.[0]?.video_url;

  /* ===== HANDLERS ===== */
  const handleAddToCart = (e) => {
    e.stopPropagation();
    
    if (!price || !primaryImage) {
      toast.error("Product information incomplete");
      return;
    }

    // Get first variant with stock
    const firstVariant = product.variant_combinations?.find(v => v.quantity > 0) || product.variant_combinations?.[0];
    
    if (!firstVariant) {
      toast.error("No variants available");
      return;
    }

    addToCart({
      id: product.id,
      variationId: firstVariant.id,
      name: product.name,
      price: parseFloat(firstVariant.amount || price),
      image: primaryImage,
      stock: firstVariant.quantity,
    });
    toast.success("Added to cart!");
  };

  const handleOpenProduct = () => {
    if (product.slug) {
      router.push(`/product/details?slug=${product.slug}`);
    }
  };

  const handleWishlist = (e) => {
    e.stopPropagation();

    if (!isAuthenticated) {
      openLogin();
      return;
    }

    toggleWishlist(product);
    toast.success(inWishlist ? "Removed from wishlist" : "Added to wishlist");
  };

  const handleVideoClick = (e) => {
    e.stopPropagation();
    setShowVideo(true);
  };

  // Don't render if essential data is missing
  if (!product.name || !primaryImage) {
    return null;
  }

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        className="relative bg-white rounded-lg border border-gray-200 overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300"
        onClick={handleOpenProduct}
      >
        {/* Discount Badge - Only show if discount exists */}
        {discountPercent && (
          <div className="absolute top-2 left-2 z-10 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
            -{discountPercent}%
          </div>
        )}

        {/* Wishlist Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleWishlist}
          className="absolute top-2 right-2 z-10 bg-white p-2 rounded-full shadow-md hover:shadow-lg transition-all"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              inWishlist
                ? "fill-red-500 text-red-500"
                : "text-gray-600 hover:text-red-500"
            }`}
          />
        </motion.button>

        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <motion.img
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Product Info */}
        <div className="p-3 space-y-2">
          {/* Category - Only show if exists */}
          {category && (
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
              {category}
            </p>
          )}

          {/* Product Name */}
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Price Section */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">
              ₹{price.toLocaleString('en-IN')}
            </span>
            {/* Original price - Only show if exists and is greater than current price */}
            {originalPrice && originalPrice > price && (
              <span className="text-sm text-gray-400 line-through">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            className="w-full bg-red-900 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-red-800 transition-colors flex items-center justify-center gap-2 mt-3"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </motion.button>
        </div>
      </motion.div>

      {/* Video Popup */}
      <VideoPopup
        videoUrl={videoUrl}
        isOpen={showVideo}
        onClose={() => setShowVideo(false)}
      />
    </>
  );
}
