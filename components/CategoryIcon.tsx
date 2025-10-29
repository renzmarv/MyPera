import React from 'react';
import * as HeroIcons from "@heroicons/react/24/outline";

interface CategoryIconProps {
  iconName: string;
  className?: string;
}

export default function CategoryIcon({ iconName, className = "" }: CategoryIconProps) {
  // Map icon names to Heroicons component names
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    "cake": HeroIcons.CakeIcon,
    "shopping-bag": HeroIcons.ShoppingBagIcon,
    "film": HeroIcons.VideoCameraIcon,
    "airplane": HeroIcons.PaperAirplaneIcon,
    "home": HeroIcons.HomeIcon,
    "heart": HeroIcons.HeartIcon,
    "device-phone-mobile": HeroIcons.DevicePhoneMobileIcon,
    "banknotes": HeroIcons.BanknotesIcon,
    "briefcase": HeroIcons.BriefcaseIcon,
  };
  
  const IconComponent = iconMap[iconName] || HeroIcons.ArchiveBoxIcon;
  
  if (!IconComponent) {
    console.error(`Icon component not found for: ${iconName}`);
    return <div className={`h-6 w-6 ${className}`.trim()}>❓</div>;
  }
  
  return <IconComponent className={`h-6 w-6 ${className}`.trim()} />;
}
