// src/pages/faculty/profile/ProfileSection.tsx
import React from "react";
import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

interface ProfileSectionProps {
  value: string;
  title: string;
  children: React.ReactNode;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({
  value,
  title,
  children,
}) => {
  return (
    <AccordionItem
      value={value}
      className='border-0'
    >
      <AccordionTrigger className='flex w-full items-center justify-between py-3 text-left hover:no-underline'>
        <span className='text-base font-semibold text-foreground sm:text-lg'>
          {title}
        </span>
      </AccordionTrigger>
      <AccordionContent className='px-1 pb-4 text-foreground leading-relaxed text-base'>
        {children}
      </AccordionContent>
    </AccordionItem>
  );
};

export default ProfileSection;
