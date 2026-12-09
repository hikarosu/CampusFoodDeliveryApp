export const vendors = [
  { id: 1, name: "Warung Pak Ali", rating: 4.8, time: "10–15 min", cuisine: "Malaysian", img: "1552912470-ee2e96439539" },
  { id: 2, name: "Café Seri UPM", rating: 4.6, time: "15–20 min", cuisine: "Local & Western", img: "1650490632010-e18cbb694dd1" },
  { id: 3, name: "Noodle House", rating: 4.5, time: "12–18 min", cuisine: "Chinese", img: "1705743244501-a88b02c524fb" },
  { id: 4, name: "D'Canteen Bistro", rating: 4.3, time: "20–25 min", cuisine: "Mixed", img: "1646725009552-0a29399b4ee9" },
];

export const menuItems = [
  { id: 1, name: "Nasi Lemak Special", price: 7.50, desc: "Coconut rice with sambal, egg & anchovies", category: "Rice", available: true, img: "1677921755291-c39158477b8e" },
  { id: 2, name: "Mee Goreng Mamak", price: 6.00, desc: "Spicy fried noodles with egg & tofu", category: "Noodles", available: true, img: "1680675494363-75bbf9838a09" },
  { id: 3, name: "Teh Tarik", price: 2.50, desc: "Classic pulled milk tea, hot & frothy", category: "Drinks", available: true, img: "1525803377221-4f6ccdaa5133" },
  { id: 4, name: "Roti Canai", price: 2.00, desc: "Crispy flatbread with dhal & curry", category: "Bread", available: true, img: "1768967032487-b6ef958a017e" },
  { id: 5, name: "Char Kway Teow", price: 8.00, desc: "Wok-fried flat noodles with prawns", category: "Noodles", available: false, img: "1705088295609-3ce7befbe8ee" },
  { id: 6, name: "Ayam Goreng Set", price: 5.50, desc: "Crispy fried chicken with steamed rice", category: "Rice", available: true, img: "1732185269471-b62b52ca46f9" },
];

export const orderHistory = [
  { id: "ORD-2024-891", vendor: "Warung Pak Ali", date: "Today, 12:30 PM", total: 16.00, status: "Delivered", items: ["Nasi Lemak Special", "Teh Tarik"] },
  { id: "ORD-2024-876", vendor: "Café Seri UPM", date: "Yesterday, 7:15 PM", total: 23.50, status: "Delivered", items: ["Burger Set", "Orange Juice"] },
  { id: "ORD-2024-854", vendor: "Noodle House", date: "28 Jun, 1:00 PM", total: 12.00, status: "Cancelled", items: ["Wonton Mee", "Iced Lemon Tea"] },
  { id: "ORD-2024-823", vendor: "D'Canteen Bistro", date: "25 Jun, 6:45 PM", total: 19.00, status: "Delivered", items: ["Chicken Chop", "Sirap Bandung"] },
];

export const notifications = [
  { id: 1, type: "order", title: "Order Confirmed!", body: "Warung Pak Ali has accepted your order #ORD-2024-891.", time: "2 min ago", read: false },
  { id: 2, type: "tracking", title: "Rider Assigned", body: "Haziq is on his way to pick up your order.", time: "8 min ago", read: false },
  { id: 3, type: "promo", title: "Special Offer!", body: "Get 20% off your next order from Café Seri UPM. Today only!", time: "1 hr ago", read: true },
  { id: 4, type: "order", title: "Order Delivered", body: "Your order from Noodle House has been delivered. Enjoy!", time: "Yesterday", read: true },
  { id: 5, type: "system", title: "Profile Updated", body: "Your delivery address has been updated successfully.", time: "2 days ago", read: true },
];

export const vendorOrders = [
  { id: "ORD-2024-893", student: "Ahmad Zafran", items: ["Nasi Lemak Special ×1", "Teh Tarik ×2"], total: 12.50, status: "new", time: "Just now", payment: "Touch N Go" },
  { id: "ORD-2024-890", student: "Nurul Aisyah", items: ["Mee Goreng Mamak ×2", "Teh O Ais ×1"], total: 14.50, status: "preparing", time: "5 min ago", payment: "FPX" },
  { id: "ORD-2024-887", student: "Faiz Hakimi", items: ["Ayam Goreng ×3", "Roti Canai ×2"], total: 20.50, status: "ready", time: "12 min ago", payment: "Cash" },
];

export const runnerQueue = [
  { id: "ORD-2024-893", vendor: "Warung Pak Ali", pickup: "DPP Anjung Murni Cafeteria", dropoff: "Kolej Kelima, Block C", distance: "0.8 km", fee: 3.00, eta: "8 min" },
  { id: "ORD-2024-892", vendor: "Café Seri UPM", pickup: "Faculty of Science Café", dropoff: "Pusat Kesihatan UPM", distance: "1.2 km", fee: 4.00, eta: "12 min" },
];

export const chatMessages = [
  { id: 1, from: "runner", text: "Assalamualaikum! I have picked up your order from Warung Pak Ali.", time: "12:38 PM" },
  { id: 2, from: "student", text: "Great! I am at Block C, Level 2, Kolej Kelima. Side gate is open.", time: "12:39 PM" },
  { id: 3, from: "runner", text: "Noted! Will be there in about 5 minutes, crossing the main road now.", time: "12:40 PM" },
  { id: 4, from: "student", text: "No worries, take your time. Thank you!", time: "12:40 PM" },
  { id: 5, from: "runner", text: "Almost there! 2 minutes away. 🛵", time: "12:44 PM" },
];

// Helper: build an Unsplash URL from a photo ID
export const imgUrl = (id: string, w = 400, h = 300) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;
