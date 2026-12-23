"use client";

import type { CSSProperties, ReactNode } from "react";
import { CalendarDays, MessageCircle } from "lucide-react";
import { env } from "@/config/env";
import { FUNNEL_STRINGS, VISITOR_REGIONS } from "@/constants/index";
import { useVisitorRegion } from "@/hooks/use-visitor-region";
import { openBooking } from "@/lib/booking-store";

interface FunnelCtaProps {
  className?: string;
  style?: CSSProperties;
  iconClassName?: string;
  iconStyle?: CSSProperties;
  trailing?: ReactNode;
}

export function FunnelCta({ className, style, iconClassName = "h-4 w-4", iconStyle, trailing }: FunnelCtaProps) {
  const region = useVisitorRegion();
  const whatsappHref =
    region === VISITOR_REGIONS.NATIONAL && env.whatsappNumber
      ? `${FUNNEL_STRINGS.WHATSAPP_BASE_URL}${env.whatsappNumber}?text=${encodeURIComponent(FUNNEL_STRINGS.WHATSAPP_MESSAGE)}`
      : null;

  if (whatsappHref) {
    return (
      <a href={whatsappHref} target={FUNNEL_STRINGS.NEW_TAB_TARGET} rel={FUNNEL_STRINGS.NEW_TAB_REL} className={className} style={style}>
        <MessageCircle className={iconClassName} style={iconStyle} />
        <span>{FUNNEL_STRINGS.NATIONAL_CTA}</span>
        {trailing}
      </a>
    );
  }

  return (
    <button type="button" onClick={() => openBooking()} className={className} style={style}>
      <CalendarDays className={iconClassName} style={iconStyle} />
      <span>{FUNNEL_STRINGS.INTERNATIONAL_CTA}</span>
      {trailing}
    </button>
  );
}
