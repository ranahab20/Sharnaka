import {
  LuBox,
  LuCalendar,
  LuClipboard,
  LuLayers,
  LuLayoutGrid,
  LuMapPin,
  LuRecycle,
  LuShirt,
  LuShoppingCart,
  LuSmile,
  LuUser,
  LuUsers,
} from "react-icons/lu";

// Admin sidebar items, in display order. Paths match the routes in App.jsx.
// Labels and order follow the Figma sidebar (node 1018:1291). Trade-ins and
// delivery areas are not in Figma; they come last, styled the same.
export const ADMIN_NAV = [
  { to: "/admin", label: "نظرة عامة", icon: LuLayoutGrid, end: true },
  { to: "/admin/subscriptions", label: "الاشتراكات", icon: LuCalendar },
  { to: "/admin/boxes", label: "البوكسات", icon: LuBox },
  { to: "/admin/clothing", label: "القطع", icon: LuShirt },
  { to: "/admin/rentals", label: "الإيجارات", icon: LuClipboard },
  { to: "/admin/purchases", label: "الطلبات", icon: LuShoppingCart },
  { to: "/admin/customers", label: "العميلات", icon: LuUser },
  { to: "/admin/children", label: "ملفات الأطفال", icon: LuSmile },
  { to: "/admin/plans", label: "الباقات", icon: LuLayers },
  { to: "/admin/team", label: "الفريق", icon: LuUsers },
  { to: "/admin/trade-ins", label: "طلبات البيع", icon: LuRecycle },
  { to: "/admin/delivery-areas", label: "مناطق التوصيل", icon: LuMapPin },
];
