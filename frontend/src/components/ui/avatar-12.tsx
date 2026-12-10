"use client";

import { BadgeCheckIcon } from "lucide-react";
import Image from "next/image";
import { getAvatarInitial } from "@/lib/formatters";

type Avatar12Props = {
  name: string;
  verified: boolean;
  statusLabel: string;
  avatar?: string | null;
};

export default function Avatar12({ name, verified, statusLabel, avatar = null }: Avatar12Props) {
  return (
    <span className="relative inline-flex w-fit" data-verified={verified}>
      <span className="verified-avatar">
        {avatar
          ? <Image className="verified-avatar-image" src={avatar} alt={name} width={42} height={42} unoptimized />
          : <span aria-hidden="true">{getAvatarInitial(name)}</span>}
      </span>
      {verified && (
        <span className="verified-avatar-badge">
          <span className="sr-only">{statusLabel}</span>
          <BadgeCheckIcon className="verified-avatar-badge-icon" aria-hidden="true" />
        </span>
      )}
    </span>
  );
}
