/** مرتب‌سازی لیست آگهی‌ها (عمومی، ادمین، آگهی‌های من) */
export enum ListingSort {
  /** جدیدترین بر اساس `createdAt` (پیش‌فرض) */
  NEWEST = 'NEWEST',
  /** قدیمی‌ترین بر اساس `createdAt` */
  OLDEST = 'OLDEST',
  /** گران‌ترین: `priceAmount` نزولی؛ آگهی بدون مبلغ در انتها */
  PRICE_DESC = 'PRICE_DESC',
  /** ارزان‌ترین: `priceAmount` صعودی؛ آگهی بدون مبلغ در انتها */
  PRICE_ASC = 'PRICE_ASC',
}
