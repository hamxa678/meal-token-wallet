import { RestaurantData } from "@/components/RestaurantCard";
import { TransactionData } from "@/components/TransactionRow";

export interface CreditedRestaurant extends RestaurantData {
  creditBalance: number;
  tokenBalance: number;
  cardDepositedDate: string;
}

export const mockRestaurants: RestaurantData[] = [
  { id: "1", name: "Trattoria da Marco", cuisine: "Italian", rating: 4.7, distance: "350m", deliveryTime: "15 min", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop", priceRange: "€€" },
  { id: "2", name: "Kebab Palace", cuisine: "Turkish", rating: 4.3, distance: "500m", deliveryTime: "10 min", image: "https://images.unsplash.com/photo-1561651188-d207bbec4ec3?w=600&h=400&fit=crop", priceRange: "€" },
  { id: "3", name: "Sushi Mori", cuisine: "Japanese", rating: 4.8, distance: "1.2km", deliveryTime: "25 min", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&h=400&fit=crop", priceRange: "€€€" },
  { id: "4", name: "La Piada Romagnola", cuisine: "Italian", rating: 4.5, distance: "200m", deliveryTime: "8 min", image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600&h=400&fit=crop", priceRange: "€" },
  { id: "5", name: "Burger & Friends", cuisine: "American", rating: 4.2, distance: "800m", deliveryTime: "20 min", image: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=600&h=400&fit=crop", priceRange: "€€" },
  { id: "6", name: "Tandoori Nights", cuisine: "Indian", rating: 4.6, distance: "1km", deliveryTime: "22 min", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop", priceRange: "€€" },
];

/** Restaurants where the student has deposited their card and has credits */
export const myCreditedRestaurants: CreditedRestaurant[] = [
  { ...mockRestaurants[0], creditBalance: 22.50, tokenBalance: 5.00, cardDepositedDate: "Feb 12, 2026" },
  { ...mockRestaurants[1], creditBalance: 8.00, tokenBalance: 5.00, cardDepositedDate: "Mar 1, 2026" },
  { ...mockRestaurants[3], creditBalance: 15.00, tokenBalance: 0, cardDepositedDate: "Jan 20, 2026" },
];

export const mockMenuItems = [
  { id: "m1", name: "Margherita Pizza", price: 4.5, description: "Fresh mozzarella, tomato, basil", category: "Pizza" },
  { id: "m2", name: "Pasta Carbonara", price: 5.0, description: "Guanciale, egg, pecorino romano", category: "Pasta" },
  { id: "m3", name: "Bruschetta", price: 3.0, description: "Toasted bread, tomato, garlic, olive oil", category: "Starters" },
  { id: "m4", name: "Tiramisu", price: 3.5, description: "Classic Italian dessert", category: "Desserts" },
  { id: "m5", name: "Insalata Mista", price: 3.0, description: "Mixed greens, seasonal vegetables", category: "Salads" },
  { id: "m6", name: "Penne Arrabbiata", price: 4.0, description: "Spicy tomato sauce, garlic, chili", category: "Pasta" },
];

export const mockTransactions: TransactionData[] = [
  { id: "t1", type: "token_credit", description: "Lunch token redeemed", amount: "€5.00", date: "Today, 12:15", restaurant: "Trattoria da Marco" },
  { id: "t2", type: "order", description: "Margherita + Carbonara", amount: "€9.50", date: "Today, 13:02", restaurant: "Trattoria da Marco" },
  { id: "t3", type: "redemption_failed", description: "Token redemption failed", amount: "€5.00", date: "Yesterday, 18:30", restaurant: "Kebab Palace", failureMessage: "POS terminal offline — could not process token. Please try again later or contact support." },
  { id: "t4", type: "token_credit", description: "Dinner token redeemed", amount: "€5.00", date: "Yesterday, 18:45", restaurant: "Trattoria da Marco" },
  { id: "t5", type: "gift_sent", description: "Sent to Alessia R.", amount: "€3.00", date: "Yesterday, 14:20" },
  { id: "t6", type: "order", description: "Kebab wrap + drink", amount: "€4.50", date: "Mar 20, 12:45", restaurant: "Kebab Palace" },
  { id: "t7", type: "redemption_failed", description: "Token expired before redemption", amount: "€5.00", date: "Mar 20, 11:05", restaurant: "La Piada Romagnola", failureMessage: "Lunch token window closed before restaurant could process. Token value lost." },
  { id: "t8", type: "gift_received", description: "From Matteo B.", amount: "€5.00", date: "Mar 19, 16:10" },
  { id: "t9", type: "token_credit", description: "Lunch token redeemed", amount: "€5.00", date: "Mar 19, 12:00", restaurant: "Trattoria da Marco" },
  { id: "t10", type: "order", description: "Sushi set lunch", amount: "€8.00", date: "Mar 18, 13:20", restaurant: "Sushi Mori" },
];

/** Get transactions for a specific restaurant */
export function getTransactionsForRestaurant(restaurantName: string) {
  return mockTransactions.filter((tx) => tx.restaurant === restaurantName);
}
