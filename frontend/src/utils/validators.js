export function validateProductForm({ prodId, name, price }, { isEdit = false, existingIds = [] } = {}) {
  const errors = {};

  if (!isEdit) {
    const rawId = String(prodId ?? '').trim();
    if (!rawId) {
      errors.prodId = 'Product ID is required.';
    } else if (!/^\d+$/.test(rawId)) {
      errors.prodId = 'Product ID must be a positive whole number.';
    } else {
      const numericId = Number(rawId);
      if (!Number.isSafeInteger(numericId) || numericId <= 0) {
        errors.prodId = 'Enter a valid positive integer ID.';
      } else if (existingIds.some((id) => Number(id) === numericId)) {
        errors.prodId = `Product ID #${numericId} already exists.`;
      }
    }
  }

  const trimmedName = String(name ?? '').trim();
  if (!trimmedName) {
    errors.name = 'Product name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Product name must be at least 2 characters.';
  } else if (trimmedName.length > 120) {
    errors.name = 'Product name must be 120 characters or fewer.';
  }

  const rawPrice = String(price ?? '').trim();
  if (!rawPrice) {
    errors.price = 'Price is required.';
  } else if (!/^\d+$/.test(rawPrice)) {
    errors.price = 'Price must be a positive whole number (backend stores int).';
  } else {
    const numericPrice = Number(rawPrice);
    if (!Number.isSafeInteger(numericPrice) || numericPrice <= 0) {
      errors.price = 'Price must be greater than zero.';
    } else if (numericPrice > 100000000) {
      errors.price = 'Price exceeds the maximum allowed limit.';
    }
  }

  return errors;
}

export function normalizeProductPayload({ prodId, name, price }) {
  return {
    prodId: Math.round(Number(prodId)),
    name: String(name).trim(),
    price: Math.round(Number(price)),
  };
}
