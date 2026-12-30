'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/app/providers/CartProvider';

export const Cart = () => {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="text-center py-10">
        <ShoppingBag className="w-10 h-10 text-ink-300 mx-auto mb-3" />
        <p className="text-ink-600 text-sm font-medium">Your cart is empty</p>
        <p className="text-ink-400 text-xs mt-1">Add products from the shop.</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            className="flex items-center gap-3 bg-surface border border-border rounded-lg p-3"
          >
            <div className="w-12 h-12 flex-shrink-0 rounded-md overflow-hidden bg-ink-100">
              <img
                src={item.image || '/images/placeholder.jpg'}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-900 truncate">{item.name}</p>
              <p className="text-xs text-ink-500">{item.size}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                aria-label="Decrease quantity"
                className="w-6 h-6 rounded-md border border-border hover:bg-ink-100 flex items-center justify-center text-ink-600 text-sm leading-none"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-medium tabular-nums">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                aria-label="Increase quantity"
                className="w-6 h-6 rounded-md border border-border hover:bg-ink-100 flex items-center justify-center text-ink-600 text-sm leading-none"
              >
                +
              </button>
            </div>

            <span className="text-sm font-semibold text-ink-900 w-20 text-right tabular-nums">
              ₦{(item.price * item.quantity).toLocaleString()}
            </span>

            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label={`Remove ${item.name}`}
              className="text-ink-400 hover:text-danger transition-colors p-1"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="border-t border-border pt-3 mt-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-ink-700">Total</span>
          <span className="text-lg font-semibold text-ink-900 tabular-nums">
            ₦{total.toLocaleString()}
          </span>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs text-ink-500 hover:text-danger transition-colors mt-1.5"
        >
          Clear cart
        </button>
      </div>
    </motion.div>
  );
};