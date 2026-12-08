"use client";
// File: components/AddToCartButton.js
// Purpose: Add-to-cart button/quantity selector.
// What this code does: Reusable UI component used by pages/layouts for AddToCartButton functionality.
// components/AddToCartButton.js

import { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { requireAuth } from "@/lib/require-auth";

const WEIGHT_UNITS = ["kg", "g"];

function roundQty(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function formatQty(value) {
  const n = roundQty(value);
  return Number.isInteger(n) ? String(n) : String(n);
}

function getStep(unit) {
  if (unit === "g") return 100;
  if (unit === "kg") return 0.5;
  return 1;
}

function toBaseQty(qty, fromUnit, baseUnit) {
  const n = Number(qty);
  if (!Number.isFinite(n)) return 0;
  if (fromUnit === baseUnit) return n;
  if (fromUnit === "g" && baseUnit === "kg") return n / 1000;
  if (fromUnit === "kg" && baseUnit === "g") return n * 1000;
  return n;
}

function fromBaseQty(qty, baseUnit, toUnit) {
  const n = Number(qty);
  if (!Number.isFinite(n)) return 0;
  if (baseUnit === toUnit) return n;
  if (baseUnit === "kg" && toUnit === "g") return n * 1000;
  if (baseUnit === "g" && toUnit === "kg") return n / 1000;
  return n;
}

export default function AddToCartButton({ product, className = "", disabled = false, onPricingChange }) {
  const { addToCart } = useCart();
  const { user, profile } = useAuth();
  const [added, setAdded] = useState(false);

  const baseUnit = product?.unit || "kg";
  const canConvertWeight = WEIGHT_UNITS.includes(baseUnit);
  const [buyUnit, setBuyUnit] = useState(baseUnit);

  const step = useMemo(() => getStep(buyUnit), [buyUnit]);
  const rawStock = product?.stock;
  const stockBase = rawStock == null || rawStock === "" ? null : Number(rawStock);
  const maxBase = Number.isFinite(stockBase) && stockBase > 0 ? stockBase : Infinity;
  const maxBuy = fromBaseQty(maxBase, baseUnit, buyUnit);
  const [qty, setQty] = useState(step);

  const clampQty = (value) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return step;
    return roundQty(Math.min(n, maxBuy));
  };

  const changeQty = (delta) => {
    setQty((prev) => clampQty(roundQty((Number(prev) || step) + delta)));
  };

  const handleUnitChange = (nextUnit) => {
    const currentBase = toBaseQty(qty, buyUnit, baseUnit);
    setBuyUnit(nextUnit);
    const nextQty = fromBaseQty(currentBase, baseUnit, nextUnit);
    const nextStep = getStep(nextUnit);
    const nextMax = fromBaseQty(maxBase, baseUnit, nextUnit);
    const clamped = Math.min(Math.max(roundQty(nextQty) || nextStep, nextStep), nextMax);
    setQty(roundQty(clamped));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    if (!requireAuth(user)) return; // opens login modal

    const qtyInBase = roundQty(toBaseQty(clampQty(qty), buyUnit, baseUnit));
    addToCart({ ...product, stock: Number.isFinite(stockBase) ? stockBase : product?.stock }, qtyInBase);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const displayQty = clampQty(qty);
  const qtyInBase = toBaseQty(displayQty, buyUnit, baseUnit);
  const total = (Number(product.price) || 0) * (Number.isFinite(qtyInBase) ? qtyInBase : 0);
  const outOfStock = disabled || (Number.isFinite(stockBase) && stockBase <= 0);
  const onPricingChangeRef = useRef(onPricingChange);

  useEffect(() => {
    onPricingChangeRef.current = onPricingChange;
  }, [onPricingChange]);

  useEffect(() => {
    onPricingChangeRef.current?.({
      total,
      displayQty,
      buyUnit,
      baseUnit,
    });
  }, [total, displayQty, buyUnit, baseUnit]);

  if (profile?.role === "farmer") return null;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-line bg-paper">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              changeQty(-step);
            }}
            disabled={outOfStock}
            className="h-9 w-9 rounded-l-lg text-ink disabled:opacity-40"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <input
            type="number"
            min={step}
            max={Number.isFinite(maxBuy) ? maxBuy : undefined}
            step={step}
            value={qty}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setQty(e.target.value)}
            onBlur={() => setQty((prev) => clampQty(prev))}
            disabled={outOfStock}
            className="h-10 w-16 border-x border-line bg-transparent text-center text-base font-semibold text-ink outline-none disabled:opacity-40"
            aria-label={`Quantity in ${buyUnit}`}
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              changeQty(step);
            }}
            disabled={outOfStock}
            className="h-9 w-9 rounded-r-lg text-ink disabled:opacity-40"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        {canConvertWeight ? (
          <select
            value={buyUnit}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleUnitChange(e.target.value)}
            disabled={outOfStock}
            className="h-10 rounded-lg border border-line bg-paper px-3 text-base font-bold text-ink disabled:opacity-40"
            aria-label="Purchase unit"
          >
            <option value="kg">kg</option>
            <option value="g">g</option>
          </select>
        ) : (
          <span className="text-base font-bold text-ink">{baseUnit}</span>
        )}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock}
        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-bold transition-colors ${
          outOfStock
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : added
            ? "bg-leaf-strong text-on-leaf"
            : "bg-leaf text-on-leaf hover:bg-leaf-strong"
        }`}
      >
        {outOfStock ? "Out of stock" : added ? "Added" : `Add ${formatQty(displayQty)} ${buyUnit}`}
      </button>
    </div>
  );
}