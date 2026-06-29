"use client";

import React, { useState } from "react";
import {
  Shield,
  AlertTriangle,
  CheckSquare,
  Users,
  FileText,
  Search,
  GraduationCap,
  ClipboardCheck,
  Leaf,
  HeartPulse,
  HardHat,
  FileSignature,
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  Pill,
  Flame,
  FileBadge2,
  ScrollText,
  Scale,
  ShieldCheck,
  Landmark,
  Bell,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { cn } from "./ui/utils";

type ModuleType = 'risk' | 'incident' | 'capa' | 'personnel' | 'permit' | 'inspection' | 'training' | 'ppe' | 'env' | 'health' | 'contractor' | 'signing' | 'medsupplies' | 'pccc' | 'policy' | 'contract' | 'legal' | 'inspection_cert' | 'operation_alerts' | 'vault';

interface NavItem {
  id: ModuleType;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline" | "success";
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: "Chính sách & Pháp lý",
    items: [
      { id: 'policy', label: 'Chính sách & Tuân thủ', icon: FileBadge2 },
      { id: 'legal', label: 'Văn bản Pháp luật', icon: Scale },
      { id: 'inspection_cert', label: 'Hồ sơ Kiểm định', icon: ShieldCheck },
      { id: 'operation_alerts', label: 'Vận hành & Cảnh báo', icon: Bell },
      { id: 'contract', label: 'Hợp đồng HSSE', icon: ScrollText },
    ],
  },
  {
    title: "Quản lý Rủi ro",
    items: [
      { id: 'risk', label: 'Đánh giá Rủi ro', icon: Shield },
      { id: 'incident', label: 'Sự cố & Tai nạn', icon: AlertTriangle },
      { id: 'capa', label: 'Theo dõi CAPA', icon: CheckSquare },
    ],
  },
  {
    title: "Quản lý Vận hành",
    items: [
      { id: 'permit', label: 'Giấy phép Làm việc', icon: FileText },
      { id: 'inspection', label: 'Kiểm tra Hiện trường', icon: Search },
      { id: 'pccc', label: 'Phòng cháy chữa cháy', icon: Flame },
    ],
  },
  {
    title: "Quản lý Nhân sự",
    items: [
      { id: 'personnel', label: 'Nhân sự & Năng lực', icon: Users },
      { id: 'training', label: 'Đào tạo HSSE', icon: GraduationCap },
    ],
  },
  {
    title: "An toàn & Sức khỏe",
    items: [
      { id: 'ppe', label: 'Bảo hộ Lao động', icon: ClipboardCheck },
      { id: 'health', label: 'Sức khỏe Nghề nghiệp', icon: HeartPulse },
      { id: 'vault', label: 'Giám sát Kho quỹ', icon: Landmark },
      { id: 'medsupplies', label: 'Vật tư & Chi phí Y tế', icon: Pill },
      { id: 'contractor', label: 'Nhà thầu HSSE', icon: HardHat },
    ],
  },
  {
    title: "Môi trường & Pháp lý",
    items: [
      { id: 'env', label: 'Quan trắc Môi trường', icon: Leaf },
      { id: 'signing', label: 'Trình ký Điện tử', icon: FileSignature },
    ],
  },
];

interface HSSEAppSidebarProps {
  activeModule: ModuleType;
  onModuleChange: (module: ModuleType) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function HSSEAppSidebar({
  activeModule,
  onModuleChange,
  isCollapsed,
  onToggleCollapse,
}: HSSEAppSidebarProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(navGroups.map((g) => g.title))
  );

  const toggleGroup = (title: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }
      return next;
    });
  };

  const getModuleIcon = (moduleId: ModuleType) => {
    const group = navGroups.find((g) => g.items.some((item) => item.id === moduleId));
    const item = group?.items.find((item) => item.id === moduleId);
    const Icon = item?.icon || Shield;
    return <Icon className="h-5 w-5" />;
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-card border-r border-border transition-all duration-300 flex flex-col",
        isCollapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">HSSE</span>
          </div>
        )}
        {isCollapsed && (
          <Shield className="h-6 w-6 text-primary mx-auto" />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className={cn(isCollapsed && "mx-auto")}
        >
          {isCollapsed ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2">
        {/* Dashboard shortcut */}
        {!isCollapsed && (
          <div className="px-3 mb-2">
            <button
              onClick={() => onModuleChange('risk')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                "hover:bg-accent",
                activeModule === 'risk' && "bg-accent text-accent-foreground"
              )}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Tổng quan</span>
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        {navGroups.map((group) => {
          const isExpanded = expandedGroups.has(group.title);
          const hasActiveItem = group.items.some((item) => item.id === activeModule);

          return (
            <div key={group.title} className="mb-1">
              {/* Group Header */}
              <button
                onClick={() => !isCollapsed && toggleGroup(group.title)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                  isCollapsed && "justify-center px-2",
                  hasActiveItem
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                disabled={isCollapsed}
              >
                {!isCollapsed && (
                  <span>{group.title}</span>
                )}
                {!isCollapsed && (
                  isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )
                )}
                {isCollapsed && (
                  <span className="sr-only">{group.title}</span>
                )}
              </button>

              {/* Group Items */}
              {(isExpanded || isCollapsed) && (
                <div className={cn("space-y-0.5", isCollapsed && "px-1")}>
                  {group.items.map((item) => {
                    const isActive = activeModule === item.id;
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.id}
                        onClick={() => onModuleChange(item.id)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative group",
                          isCollapsed && "justify-center px-2",
                          isActive
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        )}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <Icon className={cn("h-5 w-5 shrink-0", isActive && "text-primary")} />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                        {!isCollapsed && item.badge && (
                          <Badge
                            variant={item.badgeVariant || "secondary"}
                            className="ml-auto text-xs"
                          >
                            {item.badge}
                          </Badge>
                        )}
                        {isCollapsed && item.badge && (
                          <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                            {typeof item.badge === 'number' && item.badge > 9 ? '9+' : item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-border">
          <div className="text-xs text-muted-foreground text-center">
            <p>Hệ thống Quản lý HSSE</p>
            <p className="mt-1">v1.0.0</p>
          </div>
        </div>
      )}
    </aside>
  );
}
