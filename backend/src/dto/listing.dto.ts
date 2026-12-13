export type ListingJoinRow = {
  id: number;
  title: string;
  specialistName: string;
  categoryId: string;
  categoryName: string;
  cityName: string;
  price: number | null;
  priceUnit: string | null;
  rating: string | null;      // numeric приходит строкой
  reviewsCount: number | null;
  source: string;
  description: string | null;
  updatedAt: Date;
};

export function toListingSummary(row: ListingJoinRow) {
  return {
    id: row.id,
    title: row.title,
    specialistName: row.specialistName,
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    city: row.cityName,
    price: row.price,
    priceUnit: row.priceUnit,
    rating: row.rating === null ? null : Number(row.rating),
    reviewsCount: row.reviewsCount,
    source: row.source,
  };
}

export function toListingDetail(row: ListingJoinRow) {
  return {
    ...toListingSummary(row),
    description: row.description,
    updatedAt: row.updatedAt.toISOString(),
  };
}