export function stockLabel(quantity: number | null): string {
  if (quantity === null) return 'Stok bilgisi yok'
  if (quantity === 0) return 'Stokta yok'
  if (quantity > 10) return 'Stokta var'
  return (quantity <= 3 ? 'Tükeniyor! ' : '') + 'Son ' + quantity + ' ürün'
}
