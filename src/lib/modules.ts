import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  Warehouse,
  Settings,
  Activity,
} from "lucide-react";

export const dashboard = { name: "Dashboard", href: "/", icon: LayoutDashboard };
export const status = { name: "System status", href: "/status", icon: Activity };
export const modules = [
  {
    name: "Products",
    href: "/products",
    icon: Package,
    group: "Catalog",
    description: "จัดการรายการสินค้าและรายละเอียดสินค้า",
  },
  {
    name: "Categories",
    href: "/categories",
    icon: Tags,
    group: "Catalog",
    description: "จัดกลุ่มสินค้าให้ค้นหาได้ง่าย",
  },
  {
    name: "Orders",
    href: "/orders",
    icon: ClipboardList,
    group: "Operations",
    description: "ติดตามคำสั่งซื้อและสถานะการดำเนินงาน",
  },
  {
    name: "Inventory",
    href: "/inventory",
    icon: Warehouse,
    group: "Operations",
    description: "ตรวจสอบสต็อกสินค้าในคลัง",
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    group: "Workspace",
    description: "ตั้งค่าพื้นที่ทำงานของคุณ",
  },
] as const;
export const navigation = [dashboard, ...modules, status];
